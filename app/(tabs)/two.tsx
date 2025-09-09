import React, { useState } from "react";
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  View as RNView,
  Text as RNText,
  StatusBar,
} from "react-native";
import { Text, View } from "@/components/Themed";
import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { useGrowth } from "../../contexts/GrowthContext";
import { UnitConverter } from "../../utils/unitConverter";
import { AgeCalculator } from "../../utils/ageCalculator";
import { GrowthMeasurement } from "../../types";

export default function TabTwoScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { measurements, babyProfile, isLoading, error, deleteMeasurement } =
    useGrowth();

  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");

  const handleDeleteMeasurement = (measurement: GrowthMeasurement) => {
    Alert.alert(
      "Delete Measurement",
      `Are you sure you want to delete the measurement from ${AgeCalculator.formatDate(
        measurement.date
      )}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMeasurement(measurement.id);
            } catch (error) {
              console.error("Error deleting measurement:", error);
              Alert.alert("Error", "Failed to delete measurement");
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar
          barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        />
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.text }]}>
            Loading...
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar
          barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.error }]}>
            Error: {error}
          </Text>
        </View>
      </View>
    );
  }

  if (!babyProfile) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar
          barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        />
        <View style={styles.noDataContainer}>
          <Text style={[styles.noProfileText, { color: colors.text }]}>
            Please set up baby profile first
          </Text>
        </View>
      </View>
    );
  }

  if (measurements.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar
          barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        />
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.text }]}>
            No measurements yet
          </Text>
          <Text style={[styles.noDataSubtext, { color: colors.neutral }]}>
            Add your first measurement to see the history here
          </Text>
        </View>
      </View>
    );
  }

  // Sort measurements by date (newest first)
  const sortedMeasurements = [...measurements].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[styles.header, { backgroundColor: colors.cardBackground }]}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            Measurement History
          </Text>
          <View style={styles.unitSelector}>
            <TouchableOpacity
              style={[
                styles.unitButton,
                {
                  backgroundColor: colors.surfaceBackground,
                  borderColor: colors.borderColor,
                },
                unitSystem === "metric" && {
                  backgroundColor: colors.secondary,
                },
              ]}
              onPress={() => setUnitSystem("metric")}
            >
              <Text
                style={[
                  styles.unitButtonText,
                  { color: colors.text },
                  unitSystem === "metric" && { color: colors.white },
                ]}
              >
                Metric
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.unitButton,
                {
                  backgroundColor: colors.surfaceBackground,
                  borderColor: colors.borderColor,
                },
                unitSystem === "imperial" && {
                  backgroundColor: colors.secondary,
                },
              ]}
              onPress={() => setUnitSystem("imperial")}
            >
              <Text
                style={[
                  styles.unitButtonText,
                  { color: colors.text },
                  unitSystem === "imperial" && { color: colors.white },
                ]}
              >
                Imperial
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {sortedMeasurements.map((measurement) => {
          const age = AgeCalculator.calculateAge(
            babyProfile.birthDate,
            measurement.date
          );

          return (
            <View
              key={measurement.id}
              style={[
                styles.measurementCard,
                { backgroundColor: colors.cardBackground },
              ]}
            >
              <View style={styles.measurementHeader}>
                <Text style={[styles.measurementDate, { color: colors.text }]}>
                  {AgeCalculator.formatDate(measurement.date)}
                </Text>
                <Text
                  style={[styles.measurementAge, { color: colors.neutral }]}
                >
                  Age: {age.formatted}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.deleteButton,
                    { backgroundColor: colors.error },
                  ]}
                  onPress={() => handleDeleteMeasurement(measurement)}
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>

              <RNView style={styles.measurementDetails}>
                <RNView style={styles.measurementRow}>
                  <RNText
                    style={[styles.measurementLabel, { color: colors.text }]}
                  >
                    Weight:
                  </RNText>
                  <RNText
                    style={[styles.measurementValue, { color: colors.text }]}
                  >
                    {UnitConverter.formatMeasurement(
                      measurement.weightKg,
                      "weight",
                      unitSystem
                    )}
                    {measurement.weightPercentile && (
                      <RNText
                        style={[
                          styles.percentileText,
                          { color: colors.primary },
                        ]}
                      >
                        {" "}
                        (
                        {isNaN(measurement.weightPercentile)
                          ? "N/A"
                          : measurement.weightPercentile.toFixed(1)}
                        th percentile)
                      </RNText>
                    )}
                  </RNText>
                </RNView>

                <RNView style={styles.measurementRow}>
                  <RNText
                    style={[styles.measurementLabel, { color: colors.text }]}
                  >
                    Height:
                  </RNText>
                  <RNText
                    style={[styles.measurementValue, { color: colors.text }]}
                  >
                    {UnitConverter.formatMeasurement(
                      measurement.heightCm,
                      "height",
                      unitSystem
                    )}
                    {measurement.heightPercentile && (
                      <RNText
                        style={[
                          styles.percentileText,
                          { color: colors.primary },
                        ]}
                      >
                        {" "}
                        (
                        {isNaN(measurement.heightPercentile)
                          ? "N/A"
                          : measurement.heightPercentile.toFixed(1)}
                        th percentile)
                      </RNText>
                    )}
                  </RNText>
                </RNView>

                <RNView style={styles.measurementRow}>
                  <RNText
                    style={[styles.measurementLabel, { color: colors.text }]}
                  >
                    Head:
                  </RNText>
                  <RNText
                    style={[styles.measurementValue, { color: colors.text }]}
                  >
                    {UnitConverter.formatMeasurement(
                      measurement.headCm,
                      "head",
                      unitSystem
                    )}
                    {measurement.headPercentile && (
                      <RNText
                        style={[
                          styles.percentileText,
                          { color: colors.primary },
                        ]}
                      >
                        {" "}
                        (
                        {isNaN(measurement.headPercentile)
                          ? "N/A"
                          : measurement.headPercentile.toFixed(1)}
                        th percentile)
                      </RNText>
                    )}
                  </RNText>
                </RNView>
              </RNView>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 20,
  },
  unitSelector: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  unitButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  unitButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  loadingText: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 50,
  },
  errorText: {
    fontSize: 16,
    color: "#ff4444",
    textAlign: "center",
    marginTop: 50,
    padding: 16,
  },
  noProfileText: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 50,
    color: "#666",
  },
  noDataText: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 50,
    color: "#666",
  },
  noDataSubtext: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    color: "#999",
    paddingHorizontal: 32,
  },
  measurementCard: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  measurementHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  measurementDate: {
    fontSize: 18,
    fontWeight: "700",
  },
  measurementAge: {
    fontSize: 14,
    opacity: 0.7,
  },
  deleteButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  deleteButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },
  measurementDetails: {
    gap: 12,
  },
  measurementRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  measurementLabel: {
    fontSize: 15,
    fontWeight: "600",
    opacity: 0.8,
  },
  measurementValue: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "right",
    flex: 1,
  },
  percentileText: {
    fontSize: 13,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 18,
    textAlign: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
  },
  noDataContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  noDataText: {
    fontSize: 20,
    textAlign: "center",
    fontWeight: "600",
    marginBottom: 8,
  },
  noDataSubtext: {
    fontSize: 16,
    textAlign: "center",
    opacity: 0.7,
  },
  noProfileText: {
    fontSize: 18,
    textAlign: "center",
    opacity: 0.7,
  },
});
