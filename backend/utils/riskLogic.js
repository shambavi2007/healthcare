// AI Risk Prediction Logic
// If 3+ abnormal readings within 7 days → mark as HIGH RISK

export const ABNORMAL_THRESHOLDS = {
  bloodPressure: { systolic: 140, diastolic: 90 },
  bloodSugar: 180,
  heartRate: { min: 60, max: 110 },
  oxygenLevel: 94,
  temperature: { min: 36, max: 38 }
};

export function checkAbnormal(healthLog) {
  const flags = [];
  let isAbnormal = false;

  if (healthLog.bloodPressure?.systolic >= ABNORMAL_THRESHOLDS.bloodPressure.systolic ||
      healthLog.bloodPressure?.diastolic >= ABNORMAL_THRESHOLDS.bloodPressure.diastolic) {
    flags.push({ field: 'bloodPressure', value: healthLog.bloodPressure, threshold: '>140/90' });
    isAbnormal = true;
  }

  if (healthLog.bloodSugar >= ABNORMAL_THRESHOLDS.bloodSugar) {
    flags.push({ field: 'bloodSugar', value: healthLog.bloodSugar, threshold: '>180' });
    isAbnormal = true;
  }

  if (healthLog.heartRate > ABNORMAL_THRESHOLDS.heartRate.max || 
      (healthLog.heartRate && healthLog.heartRate < ABNORMAL_THRESHOLDS.heartRate.min)) {
    flags.push({ field: 'heartRate', value: healthLog.heartRate, threshold: '>110 or <60' });
    isAbnormal = true;
  }

  if (healthLog.oxygenLevel && healthLog.oxygenLevel < ABNORMAL_THRESHOLDS.oxygenLevel) {
    flags.push({ field: 'oxygenLevel', value: healthLog.oxygenLevel, threshold: '<94' });
    isAbnormal = true;
  }

  if (healthLog.temperature && 
      (healthLog.temperature < ABNORMAL_THRESHOLDS.temperature.min || 
       healthLog.temperature > ABNORMAL_THRESHOLDS.temperature.max)) {
    flags.push({ field: 'temperature', value: healthLog.temperature, threshold: '<36 or >38' });
    isAbnormal = true;
  }

  return { isAbnormal, abnormalFlags: flags };
}

export function calculateRiskScore(abnormalCount, days) {
  if (abnormalCount >= 3 && days <= 7) return { score: 85, level: 'high' };
  if (abnormalCount >= 2) return { score: 60, level: 'medium' };
  if (abnormalCount >= 1) return { score: 35, level: 'low' };
  return { score: 10, level: 'low' };
}
