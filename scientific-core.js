/* Crystal Dive Global scientific calculation core.
 * SG formula: (mass in air / (mass in air - corrected apparent mass in water)) × water density.
 * Weights must use the same units; water density is in g/cm³. Output is a screening calculation, not an identification.
 */
(function (root) {
  'use strict';
  const WATER_DENSITY_G_CM3 = Object.freeze([
    [0,0.99984],[5,0.99996],[10,0.99970],[15,0.99910],[20,0.99820],
    [25,0.99704],[30,0.99565],[35,0.99403],[40,0.99221]
  ]);
  function waterDensity(tempC) {
    if (!Number.isFinite(tempC) || tempC < 0 || tempC > 40) return null;
    for (let i=0;i<WATER_DENSITY_G_CM3.length-1;i++) {
      const a=WATER_DENSITY_G_CM3[i], b=WATER_DENSITY_G_CM3[i+1];
      if (tempC>=a[0] && tempC<=b[0]) {
        const fraction=(tempC-a[0])/(b[0]-a[0]);
        return a[1]+fraction*(b[1]-a[1]);
      }
    }
    return null;
  }
  function sgFromWeights(airMass, apparentWaterMass, threadMass, tempC) {
    if (![airMass,apparentWaterMass,threadMass,tempC].every(Number.isFinite)) return null;
    if (airMass<=0 || apparentWaterMass<0 || threadMass<0) return null;
    const density=waterDensity(tempC);
    if (density===null) return null;
    const correctedWaterMass=apparentWaterMass-threadMass;
    if (correctedWaterMass<0 || correctedWaterMass>=airMass) return null;
    const buoyantMass=airMass-correctedWaterMass;
    if (!(buoyantMass>0)) return null;
    const result=(airMass/buoyantMass)*density;
    return Number.isFinite(result) && result>0 ? result : null;
  }
  function jewelryComposition(totalAirMass, apparentWaterMass, threadMass, tempC, crystalWeight, crystalSG, weightUnit) {
    if (![totalAirMass,apparentWaterMass,threadMass,tempC,crystalWeight,crystalSG].every(Number.isFinite)) return null;
    if (totalAirMass<=0 || apparentWaterMass<0 || threadMass<0 || crystalWeight<0) return null;
    if (weightUnit!=='g' && weightUnit!=='ct') return null;
    const crystalMassG=weightUnit==='ct'?crystalWeight*0.2:crystalWeight;
    if (!Number.isFinite(crystalMassG) || crystalMassG>=totalAirMass) return null;
    if (crystalMassG>0 && crystalSG<=0) return null;
    if (crystalMassG===0 && crystalSG<0) return null;
    const density=waterDensity(tempC);
    if (density===null) return null;
    const correctedWaterMass=apparentWaterMass-threadMass;
    if (correctedWaterMass<0 || correctedWaterMass>=totalAirMass) return null;
    const totalDisplacementMass=totalAirMass-correctedWaterMass;
    const totalVolume=totalDisplacementMass/density;
    const crystalVolume=crystalMassG===0?0:crystalMassG/crystalSG;
    const metalMassG=totalAirMass-crystalMassG;
    const metalVolume=totalVolume-crystalVolume;
    if (![totalVolume,crystalVolume,metalMassG,metalVolume].every(Number.isFinite) || totalVolume<=0 || metalMassG<=0 || metalVolume<=0) return null;
    const totalSG=totalAirMass/totalDisplacementMass*density;
    const metalSG=metalMassG/metalVolume;
    if (![totalSG,metalSG].every(v=>Number.isFinite(v)&&v>0)) return null;
    return Object.freeze({totalSG,crystalMassG,metalMassG,totalVolume,crystalVolume,metalVolume,metalSG,waterDensityGcm3:density});
  }
  const api=Object.freeze({waterDensity,sgFromWeights,jewelryComposition});
  root.CDScientificCore=api;
  if (typeof module!=='undefined' && module.exports) module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
