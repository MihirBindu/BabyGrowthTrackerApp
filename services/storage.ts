import AsyncStorage from "@react-native-async-storage/async-storage";
import { GrowthMeasurement, BabyProfile } from "../types";

const STORAGE_KEYS = {
  MEASUREMENTS: "growth/v1/measurements",
  BABY_PROFILE: "growth/v1/babyProfile",
  SCHEMA_VERSION: "growth/v1/schemaVersion",
} as const;

const CURRENT_SCHEMA_VERSION = 1;

export class StorageService {
  private static instance: StorageService;

  public static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  private async getSchemaVersion(): Promise<number> {
    try {
      const version = await AsyncStorage.getItem(STORAGE_KEYS.SCHEMA_VERSION);
      return version ? parseInt(version, 10) : 0;
    } catch (error) {
      console.error("Error getting schema version:", error);
      return 0;
    }
  }

  private async setSchemaVersion(version: number): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.SCHEMA_VERSION,
        version.toString()
      );
    } catch (error) {
      console.error("Error setting schema version:", error);
      throw error;
    }
  }

  private async migrateData(): Promise<void> {
    const currentVersion = await this.getSchemaVersion();

    if (currentVersion < CURRENT_SCHEMA_VERSION) {
      // Future migration logic can be added here
      console.log(
        `Migrating from version ${currentVersion} to ${CURRENT_SCHEMA_VERSION}`
      );
      await this.setSchemaVersion(CURRENT_SCHEMA_VERSION);
    }
  }

  async saveMeasurements(measurements: GrowthMeasurement[]): Promise<void> {
    try {
      await this.migrateData();
      const jsonString = JSON.stringify(measurements);
      await AsyncStorage.setItem(STORAGE_KEYS.MEASUREMENTS, jsonString);
    } catch (error) {
      console.error("Error saving measurements:", error);
      throw new Error("Failed to save measurements");
    }
  }

  async loadMeasurements(): Promise<GrowthMeasurement[]> {
    try {
      await this.migrateData();
      const jsonString = await AsyncStorage.getItem(STORAGE_KEYS.MEASUREMENTS);

      if (!jsonString) {
        return [];
      }

      const measurements = JSON.parse(jsonString) as GrowthMeasurement[];

      // Validate the data structure
      if (!Array.isArray(measurements)) {
        throw new Error("Invalid measurements data format");
      }

      return measurements;
    } catch (error) {
      console.error("Error loading measurements:", error);

      // If data is corrupted, return empty array and show recovery option
      if (error instanceof SyntaxError) {
        console.warn(
          "Corrupted measurements data detected, returning empty array"
        );
        return [];
      }

      throw new Error("Failed to load measurements");
    }
  }

  async saveBabyProfile(profile: BabyProfile): Promise<void> {
    try {
      await this.migrateData();
      const jsonString = JSON.stringify(profile);
      await AsyncStorage.setItem(STORAGE_KEYS.BABY_PROFILE, jsonString);
    } catch (error) {
      console.error("Error saving baby profile:", error);
      throw new Error("Failed to save baby profile");
    }
  }

  async loadBabyProfile(): Promise<BabyProfile | null> {
    try {
      await this.migrateData();
      const jsonString = await AsyncStorage.getItem(STORAGE_KEYS.BABY_PROFILE);

      if (!jsonString) {
        return null;
      }

      const profile = JSON.parse(jsonString) as BabyProfile;

      // Validate the data structure
      if (
        !profile.id ||
        !profile.name ||
        !profile.birthDate ||
        !profile.gender
      ) {
        throw new Error("Invalid baby profile data format");
      }

      return profile;
    } catch (error) {
      console.error("Error loading baby profile:", error);

      if (error instanceof SyntaxError) {
        console.warn("Corrupted baby profile data detected, returning null");
        return null;
      }

      throw new Error("Failed to load baby profile");
    }
  }

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.MEASUREMENTS,
        STORAGE_KEYS.BABY_PROFILE,
        STORAGE_KEYS.SCHEMA_VERSION,
      ]);
    } catch (error) {
      console.error("Error clearing all data:", error);
      throw new Error("Failed to clear data");
    }
  }

  async addMeasurement(measurement: GrowthMeasurement): Promise<void> {
    const measurements = await this.loadMeasurements();
    measurements.push(measurement);
    await this.saveMeasurements(measurements);
  }

  async updateMeasurement(
    id: string,
    updatedMeasurement: GrowthMeasurement
  ): Promise<void> {
    const measurements = await this.loadMeasurements();
    const index = measurements.findIndex((m) => m.id === id);

    if (index === -1) {
      throw new Error("Measurement not found");
    }

    measurements[index] = updatedMeasurement;
    await this.saveMeasurements(measurements);
  }

  async deleteMeasurement(id: string): Promise<void> {
    const measurements = await this.loadMeasurements();
    const filteredMeasurements = measurements.filter((m) => m.id !== id);
    await this.saveMeasurements(filteredMeasurements);
  }
}

export const storageService = StorageService.getInstance();

