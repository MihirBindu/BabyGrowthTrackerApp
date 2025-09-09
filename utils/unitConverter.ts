// Unit conversion utilities

export class UnitConverter {
  // Conversion constants
  private static readonly KG_TO_LB = 2.20462;
  private static readonly LB_TO_KG = 1 / 2.20462;
  private static readonly CM_TO_IN = 0.393701;
  private static readonly IN_TO_CM = 1 / 0.393701;

  /**
   * Convert weight from kg to lb
   * @param kg weight in kilograms
   * @returns weight in pounds
   */
  static kgToLb(kg: number): number {
    return kg * this.KG_TO_LB;
  }

  /**
   * Convert weight from lb to kg
   * @param lb weight in pounds
   * @returns weight in kilograms
   */
  static lbToKg(lb: number): number {
    return lb * this.LB_TO_KG;
  }

  /**
   * Convert height from cm to inches
   * @param cm height in centimeters
   * @returns height in inches
   */
  static cmToIn(cm: number): number {
    return cm * this.CM_TO_IN;
  }

  /**
   * Convert height from inches to cm
   * @param inches height in inches
   * @returns height in centimeters
   */
  static inToCm(inches: number): number {
    return inches * this.IN_TO_CM;
  }

  /**
   * Convert measurement to display units
   * @param value measurement value in SI units
   * @param type measurement type
   * @param unitSystem target unit system
   * @returns converted value
   */
  static convertToDisplay(
    value: number,
    type: "weight" | "height" | "head",
    unitSystem: "metric" | "imperial"
  ): number {
    if (unitSystem === "metric") {
      return value;
    }

    switch (type) {
      case "weight":
        return this.kgToLb(value);
      case "height":
      case "head":
        return this.cmToIn(value);
      default:
        return value;
    }
  }

  /**
   * Convert measurement from display units to SI units
   * @param value measurement value in display units
   * @param type measurement type
   * @param unitSystem source unit system
   * @returns converted value in SI units
   */
  static convertFromDisplay(
    value: number,
    type: "weight" | "height" | "head",
    unitSystem: "metric" | "imperial"
  ): number {
    if (unitSystem === "metric") {
      return value;
    }

    switch (type) {
      case "weight":
        return this.lbToKg(value);
      case "height":
      case "head":
        return this.inToCm(value);
      default:
        return value;
    }
  }

  /**
   * Get unit label for display
   * @param type measurement type
   * @param unitSystem unit system
   * @returns unit label
   */
  static getUnitLabel(
    type: "weight" | "height" | "head",
    unitSystem: "metric" | "imperial"
  ): string {
    switch (type) {
      case "weight":
        return unitSystem === "metric" ? "kg" : "lb";
      case "height":
      case "head":
        return unitSystem === "metric" ? "cm" : "in";
      default:
        return "";
    }
  }

  /**
   * Format measurement value for display
   * @param value measurement value
   * @param type measurement type
   * @param unitSystem unit system
   * @param decimals number of decimal places
   * @returns formatted string
   */
  static formatMeasurement(
    value: number,
    type: "weight" | "height" | "head",
    unitSystem: "metric" | "imperial",
    decimals: number = 1
  ): string {
    const convertedValue = this.convertToDisplay(value, type, unitSystem);
    const unit = this.getUnitLabel(type, unitSystem);
    if (isNaN(convertedValue)) {
      return `N/A ${unit}`;
    }
    return `${convertedValue.toFixed(decimals)} ${unit}`;
  }

  /**
   * Round measurement to appropriate precision
   * @param value measurement value
   * @param type measurement type
   * @param unitSystem unit system
   * @returns rounded value
   */
  static roundMeasurement(
    value: number,
    type: "weight" | "height" | "head",
    unitSystem: "metric" | "imperial"
  ): number {
    const convertedValue = this.convertToDisplay(value, type, unitSystem);

    // Round to appropriate precision based on unit system and type
    let precision = 1;

    if (unitSystem === "imperial") {
      if (type === "weight") {
        precision = 1; // pounds to 1 decimal place
      } else {
        precision = 2; // inches to 2 decimal places
      }
    } else {
      if (type === "weight") {
        precision = 2; // kg to 2 decimal places
      } else {
        precision = 1; // cm to 1 decimal place
      }
    }

    return (
      Math.round(convertedValue * Math.pow(10, precision)) /
      Math.pow(10, precision)
    );
  }

  /**
   * Validate measurement value
   * @param value measurement value
   * @param type measurement type
   * @param unitSystem unit system
   * @returns validation result
   */
  static validateMeasurement(
    value: number,
    type: "weight" | "height" | "head",
    unitSystem: "metric" | "imperial"
  ): { isValid: boolean; message?: string } {
    if (isNaN(value) || value <= 0) {
      return { isValid: false, message: "Value must be a positive number" };
    }

    const convertedValue = this.convertToDisplay(value, type, unitSystem);

    // Reasonable ranges for validation
    switch (type) {
      case "weight":
        if (unitSystem === "metric") {
          if (convertedValue < 0.5 || convertedValue > 50) {
            return {
              isValid: false,
              message: "Weight must be between 0.5 and 50 kg",
            };
          }
        } else {
          if (convertedValue < 1 || convertedValue > 110) {
            return {
              isValid: false,
              message: "Weight must be between 1 and 110 lb",
            };
          }
        }
        break;
      case "height":
        if (unitSystem === "metric") {
          if (convertedValue < 20 || convertedValue > 200) {
            return {
              isValid: false,
              message: "Height must be between 20 and 200 cm",
            };
          }
        } else {
          if (convertedValue < 8 || convertedValue > 79) {
            return {
              isValid: false,
              message: "Height must be between 8 and 79 inches",
            };
          }
        }
        break;
      case "head":
        if (unitSystem === "metric") {
          if (convertedValue < 20 || convertedValue > 80) {
            return {
              isValid: false,
              message: "Head circumference must be between 20 and 80 cm",
            };
          }
        } else {
          if (convertedValue < 8 || convertedValue > 31) {
            return {
              isValid: false,
              message: "Head circumference must be between 8 and 31 inches",
            };
          }
        }
        break;
    }

    return { isValid: true };
  }
}
