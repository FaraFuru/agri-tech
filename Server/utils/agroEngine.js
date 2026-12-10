/**
 * Precision Agro-Advisory Engine
 * Computes authoritative Soil Health Score (0-100), NPK Fertilizer Prescription (kg/acre),
 * Weather-Aware Smart Irrigation Schedule, and Crop ROI Projection.
 */

export function evaluateSoilAndCrop({
  ph = 6.5,
  moisture = 50,
  nitrogen = 60,
  phosphorus = 35,
  potassium = 45,
  organicCarbon = 0.75,
  areaSize = 1,
  cropGuide = null,
  weather = null,
}) {
  const targetPh = cropGuide?.optimalPh || { min: 6.0, max: 7.2 };
  const targetMoisture = cropGuide?.optimalMoisture || { min: 45, max: 70 };
  const targetNpk = cropGuide?.npkTarget || { n: 90, p: 45, k: 50 };

  // 1. Score components (each 0-25, total 0-100)
  let phScore = 25;
  if (ph < targetPh.min) {
    phScore = Math.max(4, Math.round(25 - (targetPh.min - ph) * 10));
  } else if (ph > targetPh.max) {
    phScore = Math.max(4, Math.round(25 - (ph - targetPh.max) * 10));
  }

  let moistureScore = 25;
  if (moisture < targetMoisture.min) {
    moistureScore = Math.max(5, Math.round(25 - (targetMoisture.min - moisture) * 0.6));
  } else if (moisture > targetMoisture.max) {
    moistureScore = Math.max(6, Math.round(25 - (moisture - targetMoisture.max) * 0.55));
  }

  const nRatio = Math.min(1, nitrogen / Math.max(1, targetNpk.n));
  const pRatio = Math.min(1, phosphorus / Math.max(1, targetNpk.p));
  const kRatio = Math.min(1, potassium / Math.max(1, targetNpk.k));
  const npkScore = Math.round(((nRatio + pRatio + kRatio) / 3) * 35);

  const ocScore = Math.min(15, Math.round((organicCarbon / 0.85) * 15));

  const soilHealthScore = Math.max(0, Math.min(100, phScore + moistureScore + npkScore + ocScore));

  let grade = 'Deficient';
  if (soilHealthScore >= 85) grade = 'Optimal';
  else if (soilHealthScore >= 70) grade = 'Good';
  else if (soilHealthScore >= 50) grade = 'Moderate';

  // 2. Fertilizer Prescription (kg/acre converted from N/P/K deficits)
  const fertilizerPlan = [];

  const nDeficit = Math.max(0, targetNpk.n - nitrogen);
  if (nDeficit > 5) {
    // Urea is 46% N; 1 ha = 2.471 acres -> factor ~ 0.88 kg Urea per acre per kg/ha deficit
    const ureaKgPerAcre = Math.round((nDeficit / 0.46) / 2.471);
    fertilizerPlan.push({
      nutrient: 'Nitrogen (N)',
      status: nDeficit > 35 ? 'Low' : 'Slightly Low',
      dosageKgPerAcre: Math.max(8, ureaKgPerAcre),
      productSuggestion: 'Neem-Coated Urea (46% N)',
      timing: 'Split into 2 doses: basal + 30 days after sowing',
    });
  } else {
    fertilizerPlan.push({
      nutrient: 'Nitrogen (N)',
      status: 'Optimal',
      dosageKgPerAcre: 0,
      productSuggestion: 'Maintain with compost top-dressing',
      timing: 'Monitor at vegetative stage',
    });
  }

  const pDeficit = Math.max(0, targetNpk.p - phosphorus);
  if (pDeficit > 4) {
    // DAP has 46% P2O5
    const dapKgPerAcre = Math.round((pDeficit / 0.46) / 2.471);
    fertilizerPlan.push({
      nutrient: 'Phosphorus (P)',
      status: pDeficit > 18 ? 'Low' : 'Slightly Low',
      dosageKgPerAcre: Math.max(6, dapKgPerAcre),
      productSuggestion: 'DAP (Di-Ammonium Phosphate 18-46-0)',
      timing: 'Apply full dose as basal application before sowing',
    });
  } else {
    fertilizerPlan.push({
      nutrient: 'Phosphorus (P)',
      status: 'Optimal',
      dosageKgPerAcre: 0,
      productSuggestion: 'Phosphorus reserve sufficient',
      timing: 'Re-test next season',
    });
  }

  const kDeficit = Math.max(0, targetNpk.k - potassium);
  if (kDeficit > 5) {
    // MOP has 60% K2O
    const mopKgPerAcre = Math.round((kDeficit / 0.6) / 2.471);
    fertilizerPlan.push({
      nutrient: 'Potassium (K)',
      status: kDeficit > 20 ? 'Low' : 'Slightly Low',
      dosageKgPerAcre: Math.max(5, mopKgPerAcre),
      productSuggestion: 'MOP (Muriate of Potash 60% K2O)',
      timing: 'Apply 50% basal and 50% at flowering initiation',
    });
  } else {
    fertilizerPlan.push({
      nutrient: 'Potassium (K)',
      status: 'Optimal',
      dosageKgPerAcre: 0,
      productSuggestion: 'Potassium reserve sufficient',
      timing: 'Re-test before flowering',
    });
  }

  if (ph < targetPh.min - 0.2) {
    fertilizerPlan.push({
      nutrient: 'Soil pH Amendment',
      status: 'Acidic',
      dosageKgPerAcre: Math.round((targetPh.min - ph) * 180),
      productSuggestion: 'Agricultural Lime (CaCO3)',
      timing: 'Incorporate into topsoil 2 weeks prior to sowing',
    });
  } else if (ph > targetPh.max + 0.2) {
    fertilizerPlan.push({
      nutrient: 'Soil pH Amendment',
      status: 'Alkaline',
      dosageKgPerAcre: Math.round((ph - targetPh.max) * 150),
      productSuggestion: 'Agricultural Gypsum (CaSO4)',
      timing: 'Apply with organic compost and flush lightly',
    });
  }

  // 3. Weather-Aware Smart Irrigation Schedule
  const rainMm = Number(weather?.precipitationMm || 0);
  const tempC = Number(weather?.temperature || 29);
  const humidity = Number(weather?.humidity || 55);

  let schedule = 'Moderate Drip Cycle — Every 3 Days';
  let litersPerAcre = 12000;
  let nextIrrigationHours = 48;
  let weatherAdjustedNote = 'Standard evapotranspiration profile; irrigate early morning (06:00–08:00) to minimize evaporation.';

  if (rainMm >= 8) {
    schedule = 'Hold Irrigation — Rainwater Sufficient';
    litersPerAcre = 0;
    nextIrrigationHours = 96;
    weatherAdjustedNote = `Forecast precipitation (${rainMm.toFixed(1)} mm) meets crop water demand. Defer irrigation to save up to 45% water and prevent root rot.`;
  } else if (moisture < targetMoisture.min - 8 || (tempC >= 35 && humidity < 45)) {
    schedule = 'Priority Micro-Irrigation — Daily Split Cycle';
    litersPerAcre = 18500;
    nextIrrigationHours = 6;
    weatherAdjustedNote = `High water stress detected (Soil moisture ${moisture}%, Temp ${tempC}°C). Run two short drip pulses (dawn + dusk) to stabilize root zone.`;
  } else if (moisture > targetMoisture.max) {
    schedule = 'Pause & Drain — Excess Moisture Detected';
    litersPerAcre = 0;
    nextIrrigationHours = 72;
    weatherAdjustedNote = `Soil moisture (${moisture}%) exceeds crop threshold (${targetMoisture.max}%). Ensure field drainage channels are clear.`;
  } else if (moisture < targetMoisture.min) {
    schedule = 'Scheduled Drip Irrigation — Every 48 Hours';
    litersPerAcre = 15000;
    nextIrrigationHours = 18;
    weatherAdjustedNote = `Soil moisture slightly below target (${targetMoisture.min}%). Apply calibrated drip irrigation for 90 minutes.`;
  }

  // 4. Water savings & ROI projection
  const marketPricePerQuintal = cropGuide?.marketPricePerQuintal || 2400;
  const baseYieldQuintalsPerAcre = 18 * (0.65 + (soilHealthScore / 100) * 0.45);
  const estimatedRevenue = Math.round(baseYieldQuintalsPerAcre * marketPricePerQuintal * Math.max(0.5, areaSize));
  const estimatedInputCost = Math.round(
    (fertilizerPlan.reduce((sum, item) => sum + item.dosageKgPerAcre * 18, 0) + 4500) * Math.max(0.5, areaSize)
  );

  return {
    soilHealthScore,
    grade,
    fertilizerPlan,
    irrigationPlan: {
      schedule,
      litersPerAcre,
      nextIrrigationHours,
      weatherAdjustedNote,
      estimatedWaterSavingsPct: rainMm >= 8 ? 45 : 32,
    },
    roiProjection: {
      estimatedYieldQuintals: Number((baseYieldQuintalsPerAcre * Math.max(0.5, areaSize)).toFixed(1)),
      marketPricePerQuintal,
      estimatedRevenue,
      estimatedInputCost,
      projectedNetProfit: estimatedRevenue - estimatedInputCost,
    },
  };
}

