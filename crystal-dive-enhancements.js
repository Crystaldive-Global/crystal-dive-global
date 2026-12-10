/* Crystal Dive Global: industrial mineral catalog + configurable vision API integration.
   The client never claims AI identification unless a configured vision endpoint returns valid candidates. */
(function () {
  'use strict';
  const industrial = [
    ["Quartz","2.65","2.66",7,"Colourless, white, many colours","SiO2","Industrial Mineral","Glass, foundry sand, silicon feedstock, abrasives"],
    ["Orthoclase Feldspar","2.55","2.63",6,"White, pink","KAlSi3O8","Industrial Mineral","Ceramics, glass, glaze"],
    ["Plagioclase Feldspar","2.62","2.76",6,"White, grey","(Na,Ca)(Si,Al)4O8","Industrial Mineral","Ceramics, glass, aggregate"],
    ["Muscovite","2.76","2.88",2.5,"Colourless, silver, brown","KAl2(AlSi3O10)(OH)2","Industrial Mineral","Electrical insulation, fillers, coatings"],
    ["Biotite","2.7","3.3",2.5,"Brown, black, green","K(Mg,Fe)3AlSi3O10(F,OH)2","Rock-forming Mineral","Geology, aggregate; iron/magnesium source"],
    ["Talc","2.58","2.83",1,"White, pale green, grey","Mg3Si4O10(OH)2","Industrial Mineral","Ceramics, paper, paints, polymers; dust controls required"],
    ["Gypsum","2.30","2.37",2,"Colourless, white, grey","CaSO4·2H2O","Industrial Mineral","Plaster, drywall, cement retarder, soil amendment"],
    ["Calcite","2.71","2.72",3,"Colourless, white, many colours","CaCO3","Industrial Mineral","Cement, lime, aggregate, agricultural lime"],
    ["Dolomite","2.84","2.87",3.5,"White, grey, pink","CaMg(CO3)2","Industrial Mineral","Refractory, construction aggregate, magnesium source"],
    ["Fluorite","3.0","3.25",4,"Purple, green, blue, yellow, colourless","CaF2","Industrial Mineral","Fluorochemical feedstock, flux, optical uses"],
    ["Barite","4.3","4.6",3.5,"White, colourless, blue, brown","BaSO4","Industrial Mineral","Drilling mud weighting agent, fillers"],
    ["Halite","2.16","2.17",2.5,"Colourless, white, pink","NaCl","Industrial Mineral","Chemical feedstock, de-icing, food salt after processing"],
    ["Graphite","2.09","2.23",1.5,"Steel grey, black","C","Industrial Mineral","Refractories, batteries, lubricants, foundry"],
    ["Kaolinite","2.60","2.63",2,"White, cream","Al2Si2O5(OH)4","Industrial Mineral","Ceramics, paper coating, fillers"],
    ["Montmorillonite","2.0","2.7",1.5,"White, grey, cream","(Na,Ca)0.33(Al,Mg)2Si4O10(OH)2·nH2O","Industrial Mineral","Bentonite, drilling fluids, binders, absorbents"],
    ["Vermiculite","2.3","2.7",2,"Brown, bronze, gold","(Mg,Fe,Al)3(Al,Si)4O10(OH)2·4H2O","Industrial Mineral","Expanded insulation, horticulture, lightweight aggregate"],
    ["Perlite","2.2","2.4",5.5,"White, grey","Volcanic glass (variable)","Industrial Mineral","Expanded lightweight aggregate, filtration, horticulture"],
    ["Diatomite","1.9","2.3",5,"White, cream, grey","Biogenic silica (mostly SiO2)","Industrial Mineral","Filtration, absorbents, fillers; avoid inhaling dust"],
    ["Apatite","3.1","3.2",5,"Green, brown, blue","Ca5(PO4)3(F,Cl,OH)","Industrial Mineral","Phosphate fertilizer feedstock"],
    ["Sulfur","2.0","2.1",1.5,"Yellow","S","Industrial Mineral","Sulfuric acid, fertilizers, chemical industry"],
    ["Pyrite","4.9","5.2",6,"Brass yellow","FeS2","Ore / Associated Mineral","Sulfur-bearing ore; acid drainage risk when oxidized"],
    ["Chalcopyrite","4.1","4.3",3.5,"Brass yellow","CuFeS2","Ore Mineral","Copper ore"],
    ["Bornite","4.9","5.3",3,"Bronze, iridescent purple","Cu5FeS4","Ore Mineral","Copper ore"],
    ["Chalcocite","5.5","5.8",2.5,"Lead grey, black","Cu2S","Ore Mineral","Copper ore"],
    ["Malachite","3.6","4.05",3.5,"Green","Cu2CO3(OH)2","Ore / Collector Mineral","Copper ore, ornamental stone"],
    ["Azurite","3.7","3.9",3.5,"Azure blue","Cu3(CO3)2(OH)2","Ore / Collector Mineral","Copper ore, ornamental stone"],
    ["Hematite","5.0","5.3",6.5,"Red-brown, steel grey","Fe2O3","Ore Mineral","Major iron ore, pigment"],
    ["Magnetite","5.1","5.2",6,"Black","Fe3O4","Ore Mineral","Iron ore, heavy-media separation"],
    ["Goethite","3.3","4.3",5,"Yellow-brown, brown-black","FeO(OH)","Ore / Associated Mineral","Iron ore and pigment; variable natural material"],
    ["Bauxite","2.0","2.6",3,"White, cream, brown, red","Mixture of Al hydroxide minerals","Ore / Industrial Feedstock","Principal aluminium ore; not a single mineral species"],
    ["Chromite","4.5","4.8",5.5,"Black, brown-black","FeCr2O4","Ore Mineral","Chromium, stainless steel, refractory"],
    ["Ilmenite","4.5","5.0",5.5,"Black, brown-black","FeTiO3","Ore Mineral","Titanium dioxide pigment feedstock, titanium metal"],
    ["Rutile","4.2","4.3",6.5,"Red-brown, black","TiO2","Ore Mineral","Titanium feedstock; also a gemstone"],
    ["Cassiterite","6.8","7.1",6.5,"Brown, black, yellow","SnO2","Ore Mineral","Tin ore"],
    ["Wolframite","7.1","7.5",5,"Brown-black","(Fe,Mn)WO4","Ore Mineral","Tungsten ore"],
    ["Scheelite","5.9","6.1",4.5,"White, yellow, brown","CaWO4","Ore Mineral","Tungsten ore"],
    ["Galena","7.2","7.6",2.5,"Lead grey","PbS","Ore Mineral","Lead ore; lead is toxic"],
    ["Sphalerite","3.9","4.1",4,"Yellow, brown, black","ZnS","Ore Mineral","Zinc ore; associated metals vary"],
    ["Molybdenite","4.6","4.8",1.5,"Lead grey","MoS2","Ore Mineral","Molybdenum ore, lubricants"],
    ["Gibbsite","2.3","2.4",2.5,"White, grey, green","Al(OH)3","Ore / Industrial Feedstock","Aluminium ore mineral in bauxite"],
    ["Magnesite","3.0","3.2",4,"White, grey, cream","MgCO3","Industrial Mineral","Magnesia refractories, magnesium compounds"],
    ["Wollastonite","2.8","3.1",5,"White, grey","CaSiO3","Industrial Mineral","Ceramics, plastics, paints, friction products"],
    ["Olivine","3.2","4.4",6.5,"Olive green","(Mg,Fe)2SiO4","Industrial / Rock-forming Mineral","Foundry sand, refractory, geological use"],
    ["Garnet (industrial)","3.5","4.3",7,"Red, brown, green","Silicate group; composition varies","Industrial Mineral","Abrasive blasting, waterjet cutting, filtration"],
    ["Zircon","4.6","4.7",7.5,"Brown, colourless, red, green","ZrSiO4","Industrial / Gem Mineral","Ceramics, zirconium feedstock, gemstone"],
    ["Kyanite","3.5","3.7",5,"Blue, white, grey","Al2SiO5","Industrial Mineral","Refractory and high-temperature ceramics"],
    ["Andalusite","3.1","3.2",7.5,"Brown, green, pink","Al2SiO5","Industrial Mineral","Refractory products"],
    ["Sillimanite","3.2","3.3",7,"White, grey, brown","Al2SiO5","Industrial Mineral","Refractories, ceramics"],
    ["Spodumene","3.0","3.2",6.5,"White, grey, pink, green","LiAlSi2O6","Ore / Industrial Feedstock","Lithium feedstock; ore grade requires assay"],
    ["Lepidolite","2.8","3.3",3,"Lilac, pink, grey","K(Li,Al)3(Al,Si,Rb)4O10(F,OH)2","Ore / Industrial Feedstock","Lithium-bearing mica; composition varies"],
    ["Petalite","2.4","2.5",6.5,"White, grey, pink","LiAlSi4O10","Ore / Industrial Feedstock","Lithium feedstock"],
    ["Zinnwaldite","2.9","3.2",3.5,"Brown, bronze","Li-bearing mica group","Ore / Industrial Feedstock","Lithium-bearing mineral; confirm composition analytically"],
    ["Chrysotile","2.4","2.6",2.5,"White, green","Mg3Si2O5(OH)4","Hazardous Mineral","Asbestos fibre; serious inhalation hazard—do not handle or disturb"]
  ];
  const seen = new Set((MINERALS || []).map(m => String(m.name).trim().toLowerCase()));
  industrial.forEach(r => {
    const key = r[0].toLowerCase();
    if (!seen.has(key)) {
      MINERALS.push({name:r[0],sg_min:Number(r[1]),sg_max:Number(r[2]),hardness:Number(r[3]),color:r[4],formula:r[5],category:r[6],uses:r[7],sourceNote:"Typical handbook range; specimen composition and reference source can vary. Verify before professional or commercial decisions."});
      seen.add(key);
    }
  });

  // Bring the existing 500+ gemology reference records into the searchable library.
  // Missing SG/hardness are deliberately left unknown rather than fabricated.
  if (typeof ALL_GEMS !== "undefined" && Array.isArray(ALL_GEMS)) {
    const existingNames = new Set(MINERALS.map(m => String(m.name).trim().toLowerCase()));
    ALL_GEMS.forEach(g => {
      const key = String(g.name || "").trim().toLowerCase();
      if (!key || existingNames.has(key)) return;
      MINERALS.push({
        name:g.name, sg_min:null, sg_max:null, hardness:null, color:g.color || "Not recorded",
        formula:"Not recorded in legacy gemology dataset", category:"Gemstone",
        ri:g.ri, biref:g.biref, fluor:g.fluor, crystalSystem:g.system,
        sourceNote:"Imported from the app's existing gemology reference list. SG, hardness and formula are not supplied in that record and must be independently verified."
      });
      existingNames.add(key);
    });
  }

  function esc(v) { return String(v == null ? "Not recorded" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function refreshCategoryOptions() {
    const el = document.getElementById("catFilter");
    if (!el) return;
    const selected = el.value;
    const cats = Array.from(new Set(MINERALS.map(m => m.category || "Gemstone"))).sort();
    el.innerHTML = '<option value="">All Categories</option>' + cats.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join("");
    el.value = cats.includes(selected) ? selected : "";
  }
  const originalRender = window.renderLibrary;
  window.renderLibrary = function () {
    refreshCategoryOptions();
    const byId = id => document.getElementById(id);
    const q = (byId("search")?.value || "").trim().toLowerCase();
    const cat = byId("catFilter")?.value || "";
    const color = (byId("libColor")?.value || "").toLowerCase();
    const num = id => byId(id)?.value === "" || !byId(id) ? null : Number(byId(id).value);
    const hMin=num("hardMin"),hMax=num("hardMax"),sMin=num("sgMinFilter"),sMax=num("sgMaxFilter");
    const list = MINERALS.filter(m => {
      const hay = [m.name,m.color,m.formula,m.category,m.uses,m.sourceNote].join(" ").toLowerCase();
      return (!q || hay.includes(q)) && (!cat || (m.category || "Gemstone") === cat) &&
        (!color || String(m.color || "").toLowerCase().includes(color)) &&
        [hMin,hMax,sMin,sMax].every(v => v === null || (Number.isFinite(v) && v >= 0)) &&
        (hMin === null || (m.hardness != null && m.hardness >= hMin)) && (hMax === null || (m.hardness != null && m.hardness <= hMax)) &&
        (sMin === null || (m.sg_min != null && m.sg_max != null && m.sg_max >= sMin)) && (sMax === null || (m.sg_min != null && m.sg_max != null && m.sg_min <= sMax));
    });
    const listEl = byId("libList");
    if (!listEl) { if (originalRender) originalRender(); return; }
    listEl.innerHTML = list.length ? '<p class="mini">Showing ' + Math.min(list.length,150) + ' of ' + list.length + ' matching entries (' + MINERALS.length + ' total entries; mixed gem, mineral and ore records).</p>' +
      list.slice(0,150).map(m => {
        const i=MINERALS.indexOf(m);
        return '<div style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,.06)"><b>' + esc(m.name) + '</b> <span style="color:var(--gold)">SG ' + (m.sg_min == null || m.sg_max == null ? 'Not recorded' : esc(m.sg_min) + '–' + esc(m.sg_max)) + '</span><br><span class="mini">' + esc(m.category || "Gemstone") + ' • Hardness ' + esc(m.hardness == null ? 'Not recorded' : m.hardness) + ' • ' + esc(m.color) + ' • ' + esc(m.formula) + '</span>' +
          (m.uses ? '<p class="mini"><b>Uses:</b> ' + esc(m.uses) + '</p>' : '') +
          '<button class="btn ghost" style="margin-top:6px;padding:6px 10px" onclick="viewGemByIndex(' + i + ')">View profile</button></div>';
      }).join("") + (list.length>150?'<p class="mini">Showing first 150 matches. Narrow your search.</p>':'') : '<p class="mini">No matching mineral records. Try changing your search or filters.</p>';
    const count = document.getElementById("countLabel");
    if (count) count.textContent = MINERALS.length + " Mineral / Gem Reference Entries";
  };

  window.viewGemByIndex = function(index) {
    const m=MINERALS[index], el=document.getElementById("gemProfile");
    if (!m || !el) return;
    el.innerHTML='<div class="result" style="margin-top:14px"><h3>'+esc(m.name)+'</h3>'+
      '<p><b>Record type:</b> '+esc(m.category || "Gemstone")+'</p>'+
      '<p><b>Specific gravity:</b> '+(m.sg_min == null || m.sg_max == null ? 'Not recorded' : esc(m.sg_min)+'–'+esc(m.sg_max))+'</p>'+
      '<p><b>Hardness:</b> '+esc(m.hardness == null ? 'Not recorded' : m.hardness)+' Mohs</p>'+
      '<p><b>Colour:</b> '+esc(m.color)+'</p><p><b>Formula / composition:</b> '+esc(m.formula)+'</p>'+
      (m.ri != null ? '<p><b>Refractive index (reference):</b> '+esc(m.ri)+'</p>' : '')+
      (m.biref != null ? '<p><b>Birefringence (reference):</b> '+esc(m.biref)+'</p>' : '')+
      (m.fluor ? '<p><b>Fluorescence (reference):</b> '+esc(m.fluor)+'</p>' : '')+
      (m.crystalSystem ? '<p><b>Crystal system:</b> '+esc(m.crystalSystem)+'</p>' : '')+
      (m.uses ? '<p><b>Industrial / practical uses:</b> '+esc(m.uses)+'</p>' : '')+
      '<p class="mini"><b>Data quality:</b> '+esc(m.sourceNote || "Legacy reference entry; verify values against a recognized gemological or mineralogical source.")+'</p>'+
      (m.sg_min != null && m.sg_max != null ? '<button class="btn" onclick="setLibrarySGNote('+index+')">Compare with SG test →</button>' : '<p class="mini">SG comparison is unavailable because this entry has no verified SG range.</p>')+
      '<button class="btn ghost" onclick="document.getElementById(\'gemProfile\').innerHTML=\'\'">Close profile</button></div>';
    el.scrollIntoView({behavior:"smooth",block:"nearest"});
  };

  function installVisionControls() {
    const quality=document.getElementById("cameraQuality"), matches=document.getElementById("cameraMatches");
    if (!quality || !matches || document.getElementById("cdVisionEndpoint")) return;
    const panel=document.createElement("div");
    panel.className="result";
    panel.style.marginTop="12px";
    panel.innerHTML='<h4>AI Vision Analysis</h4><p class="mini">Connect a secure server-side vision model. Do not put API keys in this page. Without a configured endpoint, the app will not claim to perform AI recognition.</p>' +
      '<label for="cdVisionEndpoint">Vision API endpoint (HTTPS)</label><input id="cdVisionEndpoint" type="url" placeholder="https://your-secure-service.example/analyze">' +
      '<button class="btn" id="cdVisionRun" type="button">Analyze photo with AI</button><div id="cdVisionStatus" class="mini" aria-live="polite"></div>';
    quality.insertAdjacentElement("afterend",panel);
    const endpointField = document.getElementById("cdVisionEndpoint");
    if (endpointField && typeof location !== "undefined" && location.protocol === "https:") endpointField.value = location.hostname.endsWith("github.io") ? "https://crystal-dive-global.vercel.app/api/mineral-vision" : location.origin + "/api/mineral-vision";
    document.getElementById("cdVisionRun").addEventListener("click", runVision);
  }
  async function runVision() {
    const input=document.getElementById("cameraFile"), file=input && input.files && input.files[0];
    const endpoint=(document.getElementById("cdVisionEndpoint")?.value || "").trim();
    const status=document.getElementById("cdVisionStatus"), btn=document.getElementById("cdVisionRun");
    if (!file) { status.textContent="Choose or capture a specimen photo first."; return; }
    if (!endpoint) { status.textContent="AI is not connected yet. Configure a deployed vision API endpoint; colour matching remains a separate guided feature."; return; }
    let url;
    try { url=new URL(endpoint); } catch(e) { status.textContent="Enter a valid HTTPS API URL."; return; }
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") { status.textContent="For safety, the vision API must use HTTPS."; return; }
    if (file.size > 12*1024*1024) { status.textContent="Image exceeds the 12 MB limit. Choose a smaller photo."; return; }
    const data=new FormData(); data.append("image",file,file.name); data.append("task","mineral-identification"); data.append("catalog","gemological-and-industrial-minerals");
    btn.disabled=true; status.textContent="Sending image to the configured vision service…";
    try {
      const response=await fetch(url.href,{method:"POST",body:data,headers:{Accept:"application/json"}});
      if (!response.ok) throw new Error("Vision service returned HTTP " + response.status);
      const payload=await response.json();
      if (!payload || !Array.isArray(payload.candidates) || !payload.candidates.length) throw new Error("Response format invalid: expected a non-empty candidates array.");
      const candidates=payload.candidates.slice(0,5).filter(c=>c && typeof c.name==="string");
      if (!candidates.length) throw new Error("No valid candidate names were returned.");
      status.textContent="AI response received. These are visual candidates, not confirmed identities.";
      matches.innerHTML='<h4>AI visual candidates</h4>' + candidates.map(c=>{
        const score=Number(c.confidence);
        const pct=Number.isFinite(score)?Math.round(Math.max(0,Math.min(1,score))*100):null;
        const m=MINERALS.find(x=>x.name.toLowerCase()===c.name.toLowerCase());
        return '<div style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08)"><b>'+esc(c.name)+'</b>'+(pct===null?'':' • '+pct+'% model score')+
          (c.explanation?'<p class="mini">'+esc(c.explanation)+'</p>':'')+
          (Array.isArray(c.visual_features)&&c.visual_features.length?'<p class="mini"><b>Visible cues:</b> '+esc(c.visual_features.join(", "))+'</p>':'')+
          (m?'<button class="btn ghost" onclick="openCameraMatch('+MINERALS.indexOf(m)+')">Open library profile</button>':'<p class="mini">No exact library entry found for this returned name.</p>')+'</div>';
      }).join("") + '<p class="mini">'+esc(payload.limitations || "Visual scores are model outputs, not calibrated probabilities. Confirm with SG, hardness, RI, cleavage, streak and laboratory analysis as appropriate.")+'</p>';
    } catch(err) {
      status.textContent="AI analysis unavailable: " + String(err && err.message || err) + ". Check endpoint, network, CORS and server logs.";
    } finally { btn.disabled=false; }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",installVisionControls);
  else installVisionControls();
  const originalReset=window.resetCameraScan;
  window.resetCameraScan=function() {
    if(originalReset) originalReset();
    const status=document.getElementById("cdVisionStatus");
    if(status) status.textContent="";
    const matches=document.getElementById("cameraMatches");
    if(matches) matches.innerHTML="";
  };
  window.CD_MINERAL_CATALOG_META={addedRecords:industrial.length,scope:"Starter industrial mineral and ore catalog",visionRequiresBackend:true};
  window.renderLibrary();
})();