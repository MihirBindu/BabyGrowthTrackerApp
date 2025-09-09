import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { GrowthMeasurement, BabyProfile, ChartDataPoint } from "../types";
import { PercentileCalculator } from "../services/percentileCalculator";
import { UnitConverter } from "../utils/unitConverter";
import { AgeCalculator } from "../utils/ageCalculator";
import { useColorScheme } from "./useColorScheme";
import Colors from "../constants/Colors";

interface GrowthChartProps {
  measurements: GrowthMeasurement[];
  babyProfile: BabyProfile | null;
  measurementType: "weight" | "height" | "head";
  unitSystem: "metric" | "imperial";
  onDataPointPress?: (dataPoint: ChartDataPoint) => void;
}

const screenWidth = Dimensions.get("window").width;
const chartWidth = screenWidth - 40;

export function GrowthChart({
  measurements,
  babyProfile,
  measurementType,
  unitSystem,
  onDataPointPress,
}: GrowthChartProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [chartError, setChartError] = useState<string | null>(null);
  const chartData = useMemo(() => {
    try {
      if (!babyProfile || measurements.length === 0) {
        return null;
      }

      // Filter measurements for the selected type
      const filteredMeasurements = measurements.filter((m) => {
        switch (measurementType) {
          case "weight":
            return m.weightKg > 0;
          case "height":
            return m.heightCm > 0;
          case "head":
            return m.headCm > 0;
          default:
            return false;
        }
      });

      if (filteredMeasurements.length === 0) {
        return null;
      }

      // Sort by age
      const sortedMeasurements = [...filteredMeasurements].sort(
        (a, b) => a.ageInDays - b.ageInDays
      );

      // Create data points
      const dataPoints: ChartDataPoint[] = sortedMeasurements
        .map((m) => {
          let value: number;
          let percentile: number | undefined;

          switch (measurementType) {
            case "weight":
              value = UnitConverter.convertToDisplay(
                m.weightKg,
                "weight",
                unitSystem
              );
              percentile = m.weightPercentile;
              break;
            case "height":
              value = UnitConverter.convertToDisplay(
                m.heightCm,
                "height",
                unitSystem
              );
              percentile = m.heightPercentile;
              break;
            case "head":
              value = UnitConverter.convertToDisplay(
                m.headCm,
                "head",
                unitSystem
              );
              percentile = m.headPercentile;
              break;
            default:
              value = 0;
          }

          return {
            x: m.ageInDays,
            y: value,
            date: m.date,
            ageInDays: m.ageInDays,
            percentile,
          };
        })
        .filter((point) => !isNaN(point.y) && point.y > 0);

      // Generate percentile curves
      const minAge = Math.min(...dataPoints.map((d) => d.x));
      const maxAge = Math.max(...dataPoints.map((d) => d.x));
      const ageRange = [];

      // Create age range with appropriate intervals
      const interval = Math.max(30, Math.floor((maxAge - minAge) / 20)); // At least 30 days between points
      for (let age = minAge; age <= maxAge; age += interval) {
        ageRange.push(age);
      }
      if (ageRange[ageRange.length - 1] !== maxAge) {
        ageRange.push(maxAge);
      }

      const percentileCurves = PercentileCalculator.generatePercentileCurves(
        babyProfile.gender,
        measurementType,
        ageRange
      );

      // Convert percentile curves to chart format
      const percentileData = {
        p3: percentileCurves
          .map((c) => ({
            x: c.ageInDays,
            y: UnitConverter.convertToDisplay(
              c.p3,
              measurementType,
              unitSystem
            ),
          }))
          .filter((point) => !isNaN(point.y)),
        p10: percentileCurves
          .map((c) => ({
            x: c.ageInDays,
            y: UnitConverter.convertToDisplay(
              c.p10,
              measurementType,
              unitSystem
            ),
          }))
          .filter((point) => !isNaN(point.y)),
        p25: percentileCurves
          .map((c) => ({
            x: c.ageInDays,
            y: UnitConverter.convertToDisplay(
              c.p25,
              measurementType,
              unitSystem
            ),
          }))
          .filter((point) => !isNaN(point.y)),
        p50: percentileCurves
          .map((c) => ({
            x: c.ageInDays,
            y: UnitConverter.convertToDisplay(
              c.p50,
              measurementType,
              unitSystem
            ),
          }))
          .filter((point) => !isNaN(point.y)),
        p75: percentileCurves
          .map((c) => ({
            x: c.ageInDays,
            y: UnitConverter.convertToDisplay(
              c.p75,
              measurementType,
              unitSystem
            ),
          }))
          .filter((point) => !isNaN(point.y)),
        p90: percentileCurves
          .map((c) => ({
            x: c.ageInDays,
            y: UnitConverter.convertToDisplay(
              c.p90,
              measurementType,
              unitSystem
            ),
          }))
          .filter((point) => !isNaN(point.y)),
        p97: percentileCurves
          .map((c) => ({
            x: c.ageInDays,
            y: UnitConverter.convertToDisplay(
              c.p97,
              measurementType,
              unitSystem
            ),
          }))
          .filter((point) => !isNaN(point.y)),
      };

      return {
        dataPoints,
        percentileData,
        minAge,
        maxAge,
      };
    } catch (error) {
      console.error("Chart data generation error:", error);
      setChartError(error instanceof Error ? error.message : "Unknown error");
      return null;
    }
  }, [measurements, babyProfile, measurementType, unitSystem]);

  if (!chartData || !babyProfile) {
    return (
      <View style={styles.container}>
        <Text style={styles.noDataText}>
          {!babyProfile
            ? "Please set up baby profile first"
            : "No measurements available"}
        </Text>
      </View>
    );
  }

  const { dataPoints, percentileData } = chartData;

  // Prepare data for LineChart
  const chartConfig = {
    backgroundColor: colors.cardBackground,
    backgroundGradientFrom: colors.cardBackground,
    backgroundGradientTo: colors.cardBackground,
    decimalPlaces: 1,
    color: (opacity = 1) =>
      colors.text +
      Math.floor(opacity * 255)
        .toString(16)
        .padStart(2, "0"),
    labelColor: (opacity = 1) =>
      colors.neutral +
      Math.floor(opacity * 255)
        .toString(16)
        .padStart(2, "0"),
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "5",
      strokeWidth: "3",
      stroke: colors.accent,
    },
  };

  // Create datasets for the chart
  const datasets = [
    {
      data: percentileData.p3.map((p) => p.y),
      color: (opacity = 1) =>
        colors.neutral +
        Math.floor(opacity * 0.3 * 255)
          .toString(16)
          .padStart(2, "0"),
      strokeWidth: 1,
      withDots: false,
    },
    {
      data: percentileData.p10.map((p) => p.y),
      color: (opacity = 1) =>
        colors.neutral +
        Math.floor(opacity * 0.4 * 255)
          .toString(16)
          .padStart(2, "0"),
      strokeWidth: 1,
      withDots: false,
    },
    {
      data: percentileData.p25.map((p) => p.y),
      color: (opacity = 1) =>
        colors.neutral +
        Math.floor(opacity * 0.5 * 255)
          .toString(16)
          .padStart(2, "0"),
      strokeWidth: 1,
      withDots: false,
    },
    {
      data: percentileData.p50.map((p) => p.y),
      color: (opacity = 1) =>
        colors.primary +
        Math.floor(opacity * 255)
          .toString(16)
          .padStart(2, "0"),
      strokeWidth: 2,
      withDots: false,
    },
    {
      data: percentileData.p75.map((p) => p.y),
      color: (opacity = 1) =>
        colors.neutral +
        Math.floor(opacity * 0.5 * 255)
          .toString(16)
          .padStart(2, "0"),
      strokeWidth: 1,
      withDots: false,
    },
    {
      data: percentileData.p90.map((p) => p.y),
      color: (opacity = 1) =>
        colors.neutral +
        Math.floor(opacity * 0.4 * 255)
          .toString(16)
          .padStart(2, "0"),
      strokeWidth: 1,
      withDots: false,
    },
    {
      data: percentileData.p97.map((p) => p.y),
      color: (opacity = 1) =>
        colors.neutral +
        Math.floor(opacity * 0.3 * 255)
          .toString(16)
          .padStart(2, "0"),
      strokeWidth: 1,
      withDots: false,
    },
    {
      data: dataPoints.map((p) => p.y),
      color: (opacity = 1) =>
        colors.accent +
        Math.floor(opacity * 255)
          .toString(16)
          .padStart(2, "0"),
      strokeWidth: 3,
      withDots: true,
    },
  ];

  const data = {
    labels: percentileData.p50.map((_, index) => {
      const ageInDays = percentileData.p50[index].x;
      const age = AgeCalculator.calculateAge(
        babyProfile.birthDate,
        dataPoints.find((d) => d.x === ageInDays)?.date || babyProfile.birthDate
      );
      return age.months > 0 ? `${age.months}m` : `${age.days}d`;
    }),
    datasets,
  };

  const unitLabel = UnitConverter.getUnitLabel(measurementType, unitSystem);
  const title = `${
    measurementType.charAt(0).toUpperCase() + measurementType.slice(1)
  } (${unitLabel})`;

  return (
    <View
      style={[styles.container, { backgroundColor: colors.cardBackground }]}
    >
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: colors.neutral }]}>
        WHO Growth Standards
      </Text>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendLine, { backgroundColor: colors.primary }]}
          />
          <Text style={[styles.legendText, { color: colors.text }]}>
            50th percentile
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendLine, { backgroundColor: colors.accent }]}
          />
          <Text style={[styles.legendText, { color: colors.text }]}>
            Your baby
          </Text>
        </View>
      </View>

      {chartError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Chart Error: {chartError}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => setChartError(null)}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <LineChart
          data={data}
          width={chartWidth}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          onDataPointClick={(data) => {
            if (onDataPointPress && data.index < dataPoints.length) {
              onDataPointPress(dataPoints[data.index]);
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 20,
    margin: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    opacity: 0.7,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
    gap: 24,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendLine: {
    width: 24,
    height: 3,
    marginRight: 8,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 14,
    fontWeight: "600",
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  noDataText: {
    textAlign: "center",
    fontSize: 18,
    marginVertical: 40,
    opacity: 0.7,
  },
  errorContainer: {
    padding: 24,
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});
