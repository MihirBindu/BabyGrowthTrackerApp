import { UnitConverter } from "../utils/unitConverter";

describe("UnitConverter", () => {
  describe("Weight conversions", () => {
    it("should convert kg to lb correctly", () => {
      const kg = 5.0;
      const lb = UnitConverter.kgToLb(kg);
      expect(lb).toBeCloseTo(11.023, 2);
    });

    it("should convert lb to kg correctly", () => {
      const lb = 11.023;
      const kg = UnitConverter.lbToKg(lb);
      expect(kg).toBeCloseTo(5.0, 2);
    });

    it("should handle round trip conversion", () => {
      const originalKg = 3.5;
      const lb = UnitConverter.kgToLb(originalKg);
      const backToKg = UnitConverter.lbToKg(lb);
      expect(backToKg).toBeCloseTo(originalKg, 2);
    });
  });

  describe("Height conversions", () => {
    it("should convert cm to inches correctly", () => {
      const cm = 50.0;
      const inches = UnitConverter.cmToIn(cm);
      expect(inches).toBeCloseTo(19.685, 2);
    });

    it("should convert inches to cm correctly", () => {
      const inches = 19.685;
      const cm = UnitConverter.inToCm(inches);
      expect(cm).toBeCloseTo(50.0, 2);
    });

    it("should handle round trip conversion", () => {
      const originalCm = 75.0;
      const inches = UnitConverter.cmToIn(originalCm);
      const backToCm = UnitConverter.inToCm(inches);
      expect(backToCm).toBeCloseTo(originalCm, 2);
    });
  });

  describe("convertToDisplay", () => {
    it("should return same value for metric system", () => {
      const value = 5.0;
      const converted = UnitConverter.convertToDisplay(
        value,
        "weight",
        "metric"
      );
      expect(converted).toBe(value);
    });

    it("should convert weight to imperial", () => {
      const kg = 5.0;
      const lb = UnitConverter.convertToDisplay(kg, "weight", "imperial");
      expect(lb).toBeCloseTo(11.023, 2);
    });

    it("should convert height to imperial", () => {
      const cm = 50.0;
      const inches = UnitConverter.convertToDisplay(cm, "height", "imperial");
      expect(inches).toBeCloseTo(19.685, 2);
    });
  });

  describe("convertFromDisplay", () => {
    it("should return same value for metric system", () => {
      const value = 5.0;
      const converted = UnitConverter.convertFromDisplay(
        value,
        "weight",
        "metric"
      );
      expect(converted).toBe(value);
    });

    it("should convert weight from imperial", () => {
      const lb = 11.023;
      const kg = UnitConverter.convertFromDisplay(lb, "weight", "imperial");
      expect(kg).toBeCloseTo(5.0, 2);
    });

    it("should convert height from imperial", () => {
      const inches = 19.685;
      const cm = UnitConverter.convertFromDisplay(inches, "height", "imperial");
      expect(cm).toBeCloseTo(50.0, 2);
    });
  });

  describe("getUnitLabel", () => {
    it("should return correct metric labels", () => {
      expect(UnitConverter.getUnitLabel("weight", "metric")).toBe("kg");
      expect(UnitConverter.getUnitLabel("height", "metric")).toBe("cm");
      expect(UnitConverter.getUnitLabel("head", "metric")).toBe("cm");
    });

    it("should return correct imperial labels", () => {
      expect(UnitConverter.getUnitLabel("weight", "imperial")).toBe("lb");
      expect(UnitConverter.getUnitLabel("height", "imperial")).toBe("in");
      expect(UnitConverter.getUnitLabel("head", "imperial")).toBe("in");
    });
  });

  describe("formatMeasurement", () => {
    it("should format metric measurements correctly", () => {
      const formatted = UnitConverter.formatMeasurement(
        5.5,
        "weight",
        "metric",
        1
      );
      expect(formatted).toBe("5.5 kg");
    });

    it("should format imperial measurements correctly", () => {
      const formatted = UnitConverter.formatMeasurement(
        5.5,
        "weight",
        "imperial",
        1
      );
      expect(formatted).toBe("12.1 lb");
    });

    it("should respect decimal places", () => {
      const formatted = UnitConverter.formatMeasurement(
        5.555,
        "weight",
        "metric",
        2
      );
      expect(formatted).toBe("5.55 kg");
    });
  });

  describe("roundMeasurement", () => {
    it("should round weight in kg to 2 decimal places", () => {
      const rounded = UnitConverter.roundMeasurement(5.555, "weight", "metric");
      expect(rounded).toBe(5.56);
    });

    it("should round weight in lb to 1 decimal place", () => {
      const rounded = UnitConverter.roundMeasurement(5.5, "weight", "imperial");
      expect(rounded).toBe(12.1);
    });

    it("should round height in cm to 1 decimal place", () => {
      const rounded = UnitConverter.roundMeasurement(75.55, "height", "metric");
      expect(rounded).toBe(75.6);
    });

    it("should round height in inches to 2 decimal places", () => {
      const rounded = UnitConverter.roundMeasurement(
        75.5,
        "height",
        "imperial"
      );
      expect(rounded).toBe(29.72);
    });
  });

  describe("validateMeasurement", () => {
    it("should validate normal weight values", () => {
      const result = UnitConverter.validateMeasurement(5.0, "weight", "metric");
      expect(result.isValid).toBe(true);
    });

    it("should reject negative values", () => {
      const result = UnitConverter.validateMeasurement(
        -1.0,
        "weight",
        "metric"
      );
      expect(result.isValid).toBe(false);
      expect(result.message).toContain("positive number");
    });

    it("should reject zero values", () => {
      const result = UnitConverter.validateMeasurement(0, "weight", "metric");
      expect(result.isValid).toBe(false);
    });

    it("should reject values outside reasonable range", () => {
      const result = UnitConverter.validateMeasurement(
        100.0,
        "weight",
        "metric"
      );
      expect(result.isValid).toBe(false);
      expect(result.message).toContain("between 0.5 and 50 kg");
    });

    it("should validate imperial weight values", () => {
      const result = UnitConverter.validateMeasurement(
        10.0,
        "weight",
        "imperial"
      );
      expect(result.isValid).toBe(true);
    });

    it("should reject imperial weight outside range", () => {
      const result = UnitConverter.validateMeasurement(
        200.0,
        "weight",
        "imperial"
      );
      expect(result.isValid).toBe(false);
      expect(result.message).toContain("between 1 and 110 lb");
    });
  });
});
