const MAX = 12 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
function reply(res, code, data) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}
function originAllowed(origin) {
  return String(process.env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean).includes(origin);
}
function bodyBuffer(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on("data", chunk => {
      size += chunk.length;
      if (size > MAX + 128 * 1024) { reject(new Error("Image exceeds the 12 MB limit.")); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
function imagePart(buffer, type) {
  const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(type);
  if (!m) throw new Error("Missing multipart boundary.");
  const boundary = "--" + (m[1] || m[2]).trim();
  const raw = buffer.toString("latin1");
  for (const part of raw.split(boundary)) {
    const split = part.indexOf("\r\n\r\n");
    if (split < 0) continue;
    const head = part.slice(0, split);
    if (!/content-disposition:\s*form-data;[^\r\n]*name="image"/i.test(head)) continue;
    const ct = /content-type:\s*([^\r\n]+)/i.exec(head);
    const mime = ct ? ct[1].trim().toLowerCase() : "";
    const data = Buffer.from(part.slice(split + 4).replace(/\r\n$/, "").replace(/--$/, ""), "latin1");
    return { mime, data };
  }
  throw new Error("No image field found.");
}
function signatureOk(data, mime) {
  if (mime === "image/jpeg") return data.length > 3 && data[0] === 255 && data[1] === 216 && data[2] === 255;
  if (mime === "image/png") return data.length > 8 && data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (mime === "image/webp") return data.length > 12 && data.toString("ascii",0,4) === "RIFF" && data.toString("ascii",8,12) === "WEBP";
  return false;
}
module.exports = async function handler(req, res) {
  const origin = typeof req.headers.origin === "string" ? req.headers.origin : "";
  if (req.method === "OPTIONS") {
    if (!originAllowed(origin)) return reply(res, 403, {error:"Origin not allowed."});
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.statusCode = 204; return res.end();
  }
  if (req.method !== "POST") { res.setHeader("Allow","POST, OPTIONS"); return reply(res,405,{error:"Method not allowed."}); }
  if (!originAllowed(origin)) return reply(res,403,{error:"Origin not allowed. Configure ALLOWED_ORIGINS."});
  res.setHeader("Access-Control-Allow-Origin",origin); res.setHeader("Vary","Origin");
  if (!process.env.OPENAI_API_KEY) return reply(res,503,{error:"Vision API is not configured."});
  try {
    const ct = String(req.headers["content-type"] || "");
    if (!/^multipart\/form-data\b/i.test(ct)) return reply(res,415,{error:"Expected multipart/form-data."});
    const raw = await bodyBuffer(req);
    const image = imagePart(raw,ct);
    if (!TYPES.includes(image.mime) || !signatureOk(image.data,image.mime)) return reply(res,415,{error:"Upload must be a valid JPEG, PNG or WebP image."});
    if (image.data.length > MAX) return reply(res,413,{error:"Image exceeds the 12 MB limit."});
    const prompt = "You are a cautious gemology and mineralogy visual assistant. Return JSON only with shape {candidates:[{name:string,confidence:number,explanation:string,visual_features:string[]}]}. At most five ranked candidates. Confidence is an uncalibrated visual compatibility score from 0 to 1, never a probability. Do not infer specific gravity, hardness, refractive index, composition, treatment, origin, value or authenticity from a photo. Mention ambiguity and look-alikes. For poor-quality or non-mineral images, return an empty candidates array.";
    const model = String(process.env.VISION_MODEL || "gpt-4.1-mini");
    const upstream = await fetch("https://api.openai.com/v1/responses",{
      method:"POST",
      headers:{"Authorization":"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},
      body:JSON.stringify({model,instructions:prompt,input:[{role:"user",content:[
        {type:"input_text",text:"Rank plausible gemological, mineralogical or industrial mineral candidates from this specimen photo. Explain visible evidence and limitations."},
        {type:"input_image",image_url:"data:"+image.mime+";base64,"+image.data.toString("base64"),detail:"high"}
      ]}],max_output_tokens:900})
    });
    if (!upstream.ok) {
      console.error("Vision provider status",upstream.status,(await upstream.text()).slice(0,300));
      return reply(res,upstream.status===429?429:502,{error:upstream.status===429?"Vision usage limit reached. Try later.":"Vision provider request failed; check server configuration."});
    }
    const result = await upstream.json();
    const text = (result.output || []).flatMap(x=>x.content || []).filter(x=>x.type==="output_text").map(x=>x.text || "").join("\n").trim();
    let parsed;
    try { parsed = JSON.parse(text); }
    catch (_) { return reply(res,502,{error:"Vision model returned an invalid structured response."}); }
    if (!parsed || !Array.isArray(parsed.candidates)) return reply(res,502,{error:"Vision model response did not contain candidates."});
    const candidates = parsed.candidates.slice(0,5).filter(x=>x && typeof x.name==="string" && x.name.trim()).map(x=>({
      name:x.name.trim().slice(0,100),
      confidence:Number.isFinite(Number(x.confidence))?Math.max(0,Math.min(1,Number(x.confidence))):null,
      explanation:typeof x.explanation==="string"?x.explanation.slice(0,700):"",
      visual_features:Array.isArray(x.visual_features)?x.visual_features.filter(v=>typeof v==="string").slice(0,8).map(v=>v.slice(0,100)):[]
    }));
    return reply(res,200,{candidates,limitations:"Visual scores are uncalibrated estimates, not probabilities. Confirm identity using appropriate physical tests and qualified analysis."});
  } catch (e) {
    console.error("Mineral vision request error",String(e && e.message || e));
    const tooLarge = String(e && e.message || e).includes("12 MB");
    return reply(res,tooLarge?413:400,{error:tooLarge?"Image exceeds the 12 MB limit.":"Could not process image request."});
  }
};
