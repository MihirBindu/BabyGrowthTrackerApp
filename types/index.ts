export interface GrowthMeasurement {
  id: string;
  date: string; // ISO date string (UTC 00:00)
  ageInDays: number; // derived from birthDate -> date
  weightKg: number; // stored in SI units
  heightCm: number; // stored in SI units
  headCm: number; // stored in SI units
  weightPercentile?: number; // 0–100
  heightPercentile?: number;
  headPercentile?: number;
}

export interface BabyProfile {
  id: string;
  name: string;
  birthDate: string; // ISO date string
  gender: "male" | "female";
}

export interface WHOReferenceData {
  ageInDays: number;
  l: number; // Lambda (Box-Cox transformation parameter)
  m: number; // Median
  s: number; // Coefficient of variation
}

export interface PercentileCurve {
  ageInDays: number;
  p3: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
  p97: number;
}

export interface ChartDataPoint {
  x: number; // age in days
  y: number; // measurement value
  date: string;
  ageInDays: number;
  percentile?: number;
}

export interface UnitConversion {
  weight: {
    kg: number;
    lb: number;
  };
  height: {
    cm: number;
    in: number;
  };
}

export type MeasurementType = "weight" | "height" | "head";
export type UnitSystem = "metric" | "imperial";

