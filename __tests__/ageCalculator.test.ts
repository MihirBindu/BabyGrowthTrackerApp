import { AgeCalculator } from "../utils/ageCalculator";

describe("AgeCalculator", () => {
  describe("calculateAgeInDays", () => {
    it("should calculate age in days correctly", () => {
      const birthDate = "2023-01-01";
      const measurementDate = "2023-01-15";
      const ageInDays = AgeCalculator.calculateAgeInDays(
        birthDate,
        measurementDate
      );
      expect(ageInDays).toBe(14);
    });

    it("should handle leap year correctly", () => {
      const birthDate = "2024-02-28";
      const measurementDate = "2024-03-01";
      const ageInDays = AgeCalculator.calculateAgeInDays(
        birthDate,
        measurementDate
      );
      expect(ageInDays).toBe(2);
    });

    it("should throw error for invalid date format", () => {
      const birthDate = "invalid-date";
      const measurementDate = "2023-01-15";
      expect(() => {
        AgeCalculator.calculateAgeInDays(birthDate, measurementDate);
      }).toThrow("Invalid date format");
    });

    it("should throw error if measurement date is before birth date", () => {
      const birthDate = "2023-01-15";
      const measurementDate = "2023-01-01";
      expect(() => {
        AgeCalculator.calculateAgeInDays(birthDate, measurementDate);
      }).toThrow("Measurement date cannot be before birth date");
    });
  });

  describe("calculateAge", () => {
    it("should calculate detailed age correctly", () => {
      const birthDate = "2023-01-01";
      const measurementDate = "2023-02-15";
      const age = AgeCalculator.calculateAge(birthDate, measurementDate);

      expect(age.days).toBe(45);
      expect(age.months).toBe(1);
      expect(age.years).toBe(0);
      expect(age.formatted).toBe("1m 14d");
    });

    it("should format age correctly for different scenarios", () => {
      // Less than a month
      const age1 = AgeCalculator.calculateAge("2023-01-01", "2023-01-15");
      expect(age1.formatted).toBe("14d");

      // Exactly one month
      const age2 = AgeCalculator.calculateAge("2023-01-01", "2023-02-01");
      expect(age2.formatted).toBe("1m 0d");

      // More than a year
      const age3 = AgeCalculator.calculateAge("2022-01-01", "2023-02-15");
      expect(age3.formatted).toBe("1y 1m 14d");
    });
  });

  describe("calculateAgeInMonths", () => {
    it("should calculate age in months as decimal", () => {
      const birthDate = "2023-01-01";
      const measurementDate = "2023-02-15";
      const ageInMonths = AgeCalculator.calculateAgeInMonths(
        birthDate,
        measurementDate
      );

      // Should be approximately 1.5 months
      expect(ageInMonths).toBeCloseTo(1.5, 1);
    });
  });

  describe("isValidDate", () => {
    it("should return true for valid past dates", () => {
      const pastDate = "2023-01-01";
      expect(AgeCalculator.isValidDate(pastDate)).toBe(true);
    });

    it("should return false for future dates", () => {
      const futureDate = "2030-01-01";
      expect(AgeCalculator.isValidDate(futureDate)).toBe(false);
    });

    it("should return false for invalid date format", () => {
      const invalidDate = "invalid-date";
      expect(AgeCalculator.isValidDate(invalidDate)).toBe(false);
    });
  });

  describe("getTodayISO", () => {
    it("should return today's date in ISO format", () => {
      const today = AgeCalculator.getTodayISO();
      expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe("formatDate", () => {
    it("should format date correctly", () => {
      const date = "2023-01-15";
      const formatted = AgeCalculator.formatDate(date);
      expect(formatted).toBe("Jan 15, 2023");
    });
  });

  describe("isSameDay", () => {
    it("should return true for same day", () => {
      const date1 = "2023-01-15";
      const date2 = "2023-01-15";
      expect(AgeCalculator.isSameDay(date1, date2)).toBe(true);
    });

    it("should return false for different days", () => {
      const date1 = "2023-01-15";
      const date2 = "2023-01-16";
      expect(AgeCalculator.isSameDay(date1, date2)).toBe(false);
    });
  });
});

