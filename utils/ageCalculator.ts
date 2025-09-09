import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

export interface AgeResult {
  days: number;
  months: number;
  years: number;
  formatted: string;
}

export class AgeCalculator {
  /**fix this
   * Calculate age in days between birth date and measurement date
   * @param birthDate ISO date string
   * @param measurementDate ISO date string
   * @returns age in days
   */
  static calculateAgeInDays(
    birthDate: string,
    measurementDate: string
  ): number {
    const birth = dayjs.utc(birthDate);
    const measurement = dayjs.utc(measurementDate);

    if (!birth.isValid() || !measurement.isValid()) {
      throw new Error("Invalid date format");
    }

    if (measurement.isBefore(birth)) {
      throw new Error("Measurement date cannot be before birth date");
    }

    return measurement.diff(birth, "day");
  }

  /**
   * Calculate detailed age information
   * @param birthDate ISO date string
   * @param measurementDate ISO date string
   * @returns detailed age information
   */
  static calculateAge(birthDate: string, measurementDate: string): AgeResult {
    const birth = dayjs.utc(birthDate);
    const measurement = dayjs.utc(measurementDate);

    if (!birth.isValid() || !measurement.isValid()) {
      throw new Error("Invalid date format");
    }

    if (measurement.isBefore(birth)) {
      throw new Error("Measurement date cannot be before birth date");
    }

    const days = measurement.diff(birth, "day");
    const months = measurement.diff(birth, "month");
    const years = measurement.diff(birth, "year");

    // Calculate remaining months after years
    const remainingMonths = months % 12;

    // Calculate remaining days after months
    const birthPlusMonths = birth.add(months, "month");
    const remainingDays = measurement.diff(birthPlusMonths, "day");

    let formatted = "";
    if (years > 0) {
      formatted = `${years}y ${remainingMonths}m ${remainingDays}d`;
    } else if (months > 0) {
      formatted = `${months}m ${remainingDays}d`;
    } else {
      formatted = `${days}d`;
    }

    return {
      days,
      months,
      years,
      formatted,
    };
  }

  /**
   * Get age in months (decimal) for percentile calculations
   * @param birthDate ISO date string
   * @param measurementDate ISO date string
   * @returns age in months as decimal
   */
  static calculateAgeInMonths(
    birthDate: string,
    measurementDate: string
  ): number {
    const birth = dayjs.utc(birthDate);
    const measurement = dayjs.utc(measurementDate);

    if (!birth.isValid() || !measurement.isValid()) {
      throw new Error("Invalid date format");
    }

    if (measurement.isBefore(birth)) {
      throw new Error("Measurement date cannot be before birth date");
    }

    return measurement.diff(birth, "month", true);
  }

  /**
   * Validate that a date is not in the future
   * @param date ISO date string
   * @returns true if date is valid and not in future
   */
  static isValidDate(date: string): boolean {
    const parsedDate = dayjs.utc(date);
    const now = dayjs.utc();

    return parsedDate.isValid() && !parsedDate.isAfter(now, "day");
  }

  /**
   * Get today's date in ISO format (UTC)
   * @returns today's date as ISO string
   */
  static getTodayISO(): string {
    return dayjs.utc().format("YYYY-MM-DD");
  }

  /**
   * Format date for display
   * @param date ISO date string
   * @returns formatted date string
   */
  static formatDate(date: string): string {
    try {
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return "Invalid Date";
      }

      // Use simple string formatting to avoid Intl issues
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];

      const month = months[parsedDate.getUTCMonth()];
      const day = parsedDate.getUTCDate();
      const year = parsedDate.getUTCFullYear();

      return `${month} ${day}, ${year}`;
    } catch (error) {
      console.warn("Date formatting error:", error);
      return "Invalid Date";
    }
  }

  /**
   * Check if two dates are the same day
   * @param date1 ISO date string
   * @param date2 ISO date string
   * @returns true if same day
   */
  static isSameDay(date1: string, date2: string): boolean {
    const d1 = dayjs.utc(date1);
    const d2 = dayjs.utc(date2);
    return d1.isSame(d2, "day");
  }
}
