import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
  useMemo,
} from "react";
import { GrowthMeasurement, BabyProfile } from "../types";
import { storageService } from "../services/storage";
import { PercentileCalculator } from "../services/percentileCalculator";
import { AgeCalculator } from "../utils/ageCalculator";

interface GrowthState {
  measurements: GrowthMeasurement[];
  babyProfile: BabyProfile | null;
  isLoading: boolean;
  error: string | null;
}

type GrowthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_MEASUREMENTS"; payload: GrowthMeasurement[] }
  | { type: "ADD_MEASUREMENT"; payload: GrowthMeasurement }
  | { type: "UPDATE_MEASUREMENT"; payload: GrowthMeasurement }
  | { type: "DELETE_MEASUREMENT"; payload: string }
  | { type: "SET_BABY_PROFILE"; payload: BabyProfile | null }
  | { type: "UPDATE_BABY_PROFILE"; payload: BabyProfile };

interface GrowthContextType extends GrowthState {
  addMeasurement: (
    measurement: Omit<
      GrowthMeasurement,
      | "id"
      | "ageInDays"
      | "weightPercentile"
      | "heightPercentile"
      | "headPercentile"
    >
  ) => Promise<void>;
  updateMeasurement: (
    id: string,
    measurement: Omit<
      GrowthMeasurement,
      | "id"
      | "ageInDays"
      | "weightPercentile"
      | "heightPercentile"
      | "headPercentile"
    >
  ) => Promise<void>;
  deleteMeasurement: (id: string) => Promise<void>;
  setBabyProfile: (profile: BabyProfile) => Promise<void>;
  updateBabyProfile: (profile: Partial<BabyProfile>) => Promise<void>;
  refreshMeasurements: () => Promise<void>;
  clearAllData: () => Promise<void>;
}

const GrowthContext = createContext<GrowthContextType | undefined>(undefined);

const initialState: GrowthState = {
  measurements: [],
  babyProfile: null,
  isLoading: true,
  error: null,
};

function growthReducer(state: GrowthState, action: GrowthAction): GrowthState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "SET_MEASUREMENTS":
      return { ...state, measurements: action.payload };
    case "ADD_MEASUREMENT":
      return {
        ...state,
        measurements: [...state.measurements, action.payload],
      };
    case "UPDATE_MEASUREMENT":
      return {
        ...state,
        measurements: state.measurements.map((m) =>
          m.id === action.payload.id ? action.payload : m
        ),
      };
    case "DELETE_MEASUREMENT":
      return {
        ...state,
        measurements: state.measurements.filter((m) => m.id !== action.payload),
      };
    case "SET_BABY_PROFILE":
      return { ...state, babyProfile: action.payload };
    case "UPDATE_BABY_PROFILE":
      return { ...state, babyProfile: action.payload };
    default:
      return state;
  }
}

interface GrowthProviderProps {
  children: ReactNode;
}

export function GrowthProvider({ children }: GrowthProviderProps) {
  const [state, dispatch] = useReducer(growthReducer, initialState);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      dispatch({ type: "SET_ERROR", payload: null });

      const [measurements, babyProfile] = await Promise.all([
        storageService.loadMeasurements(),
        storageService.loadBabyProfile(),
      ]);

      dispatch({ type: "SET_MEASUREMENTS", payload: measurements });
      dispatch({ type: "SET_BABY_PROFILE", payload: babyProfile });
    } catch (error) {
      console.error("Error loading initial data:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to load data" });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const calculatePercentiles = (
    measurement: Omit<
      GrowthMeasurement,
      | "id"
      | "ageInDays"
      | "weightPercentile"
      | "heightPercentile"
      | "headPercentile"
    >
  ): GrowthMeasurement => {
    if (!state.babyProfile) {
      throw new Error("Baby profile is required to calculate percentiles");
    }

    const ageInDays = AgeCalculator.calculateAgeInDays(
      state.babyProfile.birthDate,
      measurement.date
    );

    const weightPercentile = PercentileCalculator.calculatePercentile(
      measurement.weightKg,
      ageInDays,
      state.babyProfile.gender,
      "weight"
    );

    const heightPercentile = PercentileCalculator.calculatePercentile(
      measurement.heightCm,
      ageInDays,
      state.babyProfile.gender,
      "height"
    );

    const headPercentile = PercentileCalculator.calculatePercentile(
      measurement.headCm,
      ageInDays,
      state.babyProfile.gender,
      "head"
    );

    return {
      ...measurement,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      ageInDays,
      weightPercentile: weightPercentile || undefined,
      heightPercentile: heightPercentile || undefined,
      headPercentile: headPercentile || undefined,
    };
  };

  const addMeasurement = async (
    measurementData: Omit<
      GrowthMeasurement,
      | "id"
      | "ageInDays"
      | "weightPercentile"
      | "heightPercentile"
      | "headPercentile"
    >
  ) => {
    try {
      dispatch({ type: "SET_ERROR", payload: null });

      const measurement = calculatePercentiles(measurementData);

      await storageService.addMeasurement(measurement);
      dispatch({ type: "ADD_MEASUREMENT", payload: measurement });
    } catch (error) {
      console.error("Error adding measurement:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to add measurement" });
      throw error;
    }
  };

  const updateMeasurement = async (
    id: string,
    measurementData: Omit<
      GrowthMeasurement,
      | "id"
      | "ageInDays"
      | "weightPercentile"
      | "heightPercentile"
      | "headPercentile"
    >
  ) => {
    try {
      dispatch({ type: "SET_ERROR", payload: null });

      const measurement = calculatePercentiles(measurementData);
      const updatedMeasurement = { ...measurement, id };

      await storageService.updateMeasurement(id, updatedMeasurement);
      dispatch({ type: "UPDATE_MEASUREMENT", payload: updatedMeasurement });
    } catch (error) {
      console.error("Error updating measurement:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to update measurement" });
      throw error;
    }
  };

  const deleteMeasurement = async (id: string) => {
    try {
      dispatch({ type: "SET_ERROR", payload: null });

      await storageService.deleteMeasurement(id);
      dispatch({ type: "DELETE_MEASUREMENT", payload: id });
    } catch (error) {
      console.error("Error deleting measurement:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to delete measurement" });
      throw error;
    }
  };

  const setBabyProfile = async (profile: BabyProfile) => {
    try {
      dispatch({ type: "SET_ERROR", payload: null });

      await storageService.saveBabyProfile(profile);
      dispatch({ type: "SET_BABY_PROFILE", payload: profile });
    } catch (error) {
      console.error("Error setting baby profile:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to save baby profile" });
      throw error;
    }
  };

  const updateBabyProfile = async (profileUpdates: Partial<BabyProfile>) => {
    if (!state.babyProfile) {
      throw new Error("No baby profile to update");
    }

    const updatedProfile = { ...state.babyProfile, ...profileUpdates };
    await setBabyProfile(updatedProfile);
  };

  const refreshMeasurements = async () => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      dispatch({ type: "SET_ERROR", payload: null });

      const measurements = await storageService.loadMeasurements();
      dispatch({ type: "SET_MEASUREMENTS", payload: measurements });
    } catch (error) {
      console.error("Error refreshing measurements:", error);
      dispatch({
        type: "SET_ERROR",
        payload: "Failed to refresh measurements",
      });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const clearAllData = async () => {
    try {
      dispatch({ type: "SET_ERROR", payload: null });

      await storageService.clearAllData();
      dispatch({ type: "SET_MEASUREMENTS", payload: [] });
      dispatch({ type: "SET_BABY_PROFILE", payload: null });
    } catch (error) {
      console.error("Error clearing data:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to clear data" });
      throw error;
    }
  };

  const contextValue: GrowthContextType = useMemo(
    () => ({
      ...state,
      addMeasurement,
      updateMeasurement,
      deleteMeasurement,
      setBabyProfile,
      updateBabyProfile,
      refreshMeasurements,
      clearAllData,
    }),
    [
      state,
      addMeasurement,
      updateMeasurement,
      deleteMeasurement,
      setBabyProfile,
      updateBabyProfile,
      refreshMeasurements,
      clearAllData,
    ]
  );

  return (
    <GrowthContext.Provider value={contextValue}>
      {children}
    </GrowthContext.Provider>
  );
}

export function useGrowth() {
  const context = useContext(GrowthContext);
  if (context === undefined) {
    throw new Error("useGrowth must be used within a GrowthProvider");
  }
  return context;
}
