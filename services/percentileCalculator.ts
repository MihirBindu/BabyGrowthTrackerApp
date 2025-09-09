import { WHOReferenceData, PercentileCurve } from "../types";
import { getWHOData } from "../data/whoGrowthData";

export class PercentileCalculator {
  /**
   * Calculate percentile using WHO LMS method
   * @param measurementValue measurement in SI units (kg for weight, cm for height/head)
   * @param ageInDays age in days
   * @param gender 'male' or 'female'
   * @param measurementType 'weight', 'height', or 'head'
   * @returns percentile (0-100) or null if calculation fails
   */
  static calculatePercentile(
    measurementValue: number,
    ageInDays: number,
    gender: "male" | "female",
    measurementType: "weight" | "height" | "head"
  ): number | null {
    try {
      // For now, we only have weight-for-age data
      if (measurementType !== "weight") {
        console.warn(
          `Percentile calculation not implemented for ${measurementType}`
        );
        return null;
      }

      const whoData = getWHOData(gender);
      const lmsParams = this.interpolateLMS(whoData, ageInDays);

      if (!lmsParams) {
        return null;
      }

      const { l, m, s } = lmsParams;

      // Calculate Z-score using LMS method
      const zScore = this.calculateZScore(measurementValue, l, m, s);

      // Convert Z-score to percentile
      const percentile = this.zScoreToPercentile(zScore);

      return Math.max(0, Math.min(100, percentile));
    } catch (error) {
      console.error("Error calculating percentile:", error);
      return null;
    }
  }

  /**
   * Interpolate LMS parameters for a given age
   * @param whoData WHO reference data
   * @param ageInDays age in days
   * @returns interpolated LMS parameters or null
   */
  private static interpolateLMS(
    whoData: WHOReferenceData[],
    ageInDays: number
  ): { l: number; m: number; s: number } | null {
    if (ageInDays < 0) {
      return null;
    }

    // Find the two closest data points
    let lowerIndex = -1;
    let upperIndex = -1;

    for (let i = 0; i < whoData.length; i++) {
      if (whoData[i].ageInDays <= ageInDays) {
        lowerIndex = i;
      }
      if (whoData[i].ageInDays >= ageInDays && upperIndex === -1) {
        upperIndex = i;
        break;
      }
    }

    // Handle edge cases
    if (lowerIndex === -1) {
      // Age is before first data point
      return whoData[0];
    }

    if (upperIndex === -1) {
      // Age is after last data point
      return whoData[whoData.length - 1];
    }

    // If exact match, return that data point
    if (lowerIndex === upperIndex) {
      return whoData[lowerIndex];
    }

    // Linear interpolation between the two points
    const lower = whoData[lowerIndex];
    const upper = whoData[upperIndex];

    const ratio =
      (ageInDays - lower.ageInDays) / (upper.ageInDays - lower.ageInDays);

    return {
      l: lower.l + ratio * (upper.l - lower.l),
      m: lower.m + ratio * (upper.m - lower.m),
      s: lower.s + ratio * (upper.s - lower.s),
    };
  }

  /**
   * Calculate Z-score using LMS method
   * @param measurementValue measurement value
   * @param l Lambda parameter
   * @param m Median parameter
   * @param s Sigma parameter
   * @returns Z-score
   */
  private static calculateZScore(
    measurementValue: number,
    l: number,
    m: number,
    s: number
  ): number {
    if (l === 0) {
      // If lambda is 0, use log transformation
      return Math.log(measurementValue / m) / s;
    } else {
      // Box-Cox transformation
      const transformed = (Math.pow(measurementValue / m, l) - 1) / (l * s);
      return transformed;
    }
  }

  /**
   * Convert Z-score to percentile
   * @param zScore Z-score
   * @returns percentile (0-100)
   */
  private static zScoreToPercentile(zScore: number): number {
    // Approximation of cumulative normal distribution
    // Using the approximation: P(Z <= z) ≈ 0.5 * (1 + erf(z/√2))
    const erf = (x: number): number => {
      // Abramowitz and Stegun approximation
      const a1 = 0.254829592;
      const a2 = -0.284496736;
      const a3 = 1.421413741;
      const a4 = -1.453152027;
      const a5 = 1.061405429;
      const p = 0.3275911;

      const sign = x >= 0 ? 1 : -1;
      x = Math.abs(x);

      const t = 1.0 / (1.0 + p * x);
      const y =
        1.0 -
        ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

      return sign * y;
    };

    const percentile = 0.5 * (1 + erf(zScore / Math.sqrt(2)));
    return percentile * 100;
  }

  /**
   * Generate percentile curves for charting
   * @param gender 'male' or 'female'
   * @param measurementType 'weight', 'height', or 'head'
   * @param ageRange array of ages in days
   * @returns array of percentile curves
   */
  static generatePercentileCurves(
    gender: "male" | "female",
    measurementType: "weight" | "height" | "head",
    ageRange: number[]
  ): PercentileCurve[] {
    const curves: PercentileCurve[] = [];

    for (const ageInDays of ageRange) {
      const lmsParams = this.interpolateLMS(getWHOData(gender), ageInDays);

      if (!lmsParams) {
        continue;
      }

      const { l, m, s } = lmsParams;

      // Calculate percentiles for standard curves (3, 10, 25, 50, 75, 90, 97)
      const percentiles = [3, 10, 25, 50, 75, 90, 97];
      const values: { [key: string]: number } = {};

      for (const percentile of percentiles) {
        const zScore = this.percentileToZScore(percentile);
        const value = this.zScoreToMeasurement(zScore, l, m, s);
        values[`p${percentile}`] = value;
      }

      curves.push({
        ageInDays,
        p3: values.p3,
        p10: values.p10,
        p25: values.p25,
        p50: values.p50,
        p75: values.p75,
        p90: values.p90,
        p97: values.p97,
      });
    }

    return curves;
  }

  /**
   * Convert percentile to Z-score
   * @param percentile percentile (0-100)
   * @returns Z-score
   */
  private static percentileToZScore(percentile: number): number {
    // Inverse normal distribution approximation
    const p = percentile / 100;

    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    if (p === 0.5) return 0;

    // Beasley-Springer-Moro algorithm for inverse normal
    const a = [
      0, -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
      1.38357751867269e2, -3.066479806614716e1, 2.506628277459239,
    ];
    const b = [
      0, -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
      6.680131188771972e1, -1.328068155288572e1,
    ];
    const c = [
      0, -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838,
      -2.549732539343734, 4.374664141464968, 2.938163982698783,
    ];
    const d = [
      0, 7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996,
      3.754408661907416,
    ];

    const split1 = 0.425;
    const split2 = 5.0;
    const const1 = 0.180625;
    const const2 = 1.6;

    let q = p - 0.5;
    let r, x;

    if (Math.abs(q) <= split1) {
      r = const1 - q * q;

      // Calculate numerator step by step
      const term1 = a[7] * r + a[6];
      const term2 = term1 * r + a[5];
      const term3 = term2 * r + a[4];
      const term4 = term3 * r + a[3];
      const term5 = term4 * r + a[2];
      const term6 = term5 * r + a[1];
      const numerator = q * term6;

      // Calculate denominator step by step
      const dterm1 = b[6] * r + b[5];
      const dterm2 = dterm1 * r + b[4];
      const dterm3 = dterm2 * r + b[3];
      const dterm4 = dterm3 * r + b[2];
      const dterm5 = dterm4 * r + b[1];
      const denominator = dterm5 * r + 1;

      x = numerator / denominator;
    } else {
      r = q < 0 ? p : 1 - p;
      r = Math.sqrt(-Math.log(r));

      if (r <= split2) {
        r = r - const2;

        // Calculate numerator step by step
        const cterm1 = c[6] * r + c[5];
        const cterm2 = cterm1 * r + c[4];
        const cterm3 = cterm2 * r + c[3];
        const cterm4 = cterm3 * r + c[2];
        const cterm5 = cterm4 * r + c[1];
        const numerator1 = cterm5 * r + c[0];

        // Calculate denominator step by step
        const dterm1 = d[5] * r + d[4];
        const dterm2 = dterm1 * r + d[3];
        const dterm3 = dterm2 * r + d[2];
        const dterm4 = dterm3 * r + d[1];
        const denominator1 = dterm4 * r + 1;

        x = numerator1 / denominator1;
      } else {
        r = r - split2;

        // Calculate numerator step by step
        const cterm1 = c[6] * r + c[5];
        const cterm2 = cterm1 * r + c[4];
        const cterm3 = cterm2 * r + c[3];
        const cterm4 = cterm3 * r + c[2];
        const cterm5 = cterm4 * r + c[1];
        const numerator2 = cterm5 * r + c[0];

        // Calculate denominator step by step
        const dterm1 = d[5] * r + d[4];
        const dterm2 = dterm1 * r + d[3];
        const dterm3 = dterm2 * r + d[2];
        const dterm4 = dterm3 * r + d[1];
        const denominator2 = dterm4 * r + 1;

        x = numerator2 / denominator2;
      }

      if (q < 0) x = -x;
    }

    return x;
  }

  /**
   * Convert Z-score to measurement value using LMS parameters
   * @param zScore Z-score
   * @param l Lambda parameter
   * @param m Median parameter
   * @param s Sigma parameter
   * @returns measurement value
   */
  private static zScoreToMeasurement(
    zScore: number,
    l: number,
    m: number,
    s: number
  ): number {
    if (l === 0) {
      // If lambda is 0, use log transformation
      return m * Math.exp(s * zScore);
    } else {
      // Box-Cox transformation
      return m * Math.pow(1 + l * s * zScore, 1 / l);
    }
  }
}
