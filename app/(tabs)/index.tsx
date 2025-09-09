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
import { GrowthChart } from "../../components/GrowthChart";
import { MeasurementForm } from "../../components/MeasurementForm";
import { BabyProfileSetup } from "../../components/BabyProfileSetup";
import { UnitConverter } from "../../utils/unitConverter";
import { AgeCalculator } from "../../utils/ageCalculator";
import { GrowthMeasurement, ChartDataPoint } from "../../types";

function HomeScreenContent() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const {
    measurements,
    babyProfile,
    isLoading,
    error,
    addMeasurement,
    setBabyProfile,
  } = useGrowth();

  const [showMeasurementForm, setShowMeasurementForm] = useState(false);
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [selectedMeasurementType, setSelectedMeasurementType] = useState<
    "weight" | "height" | "head"
  >("weight");
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");

  const handleAddMeasurement = async (
    data: Omit<
      GrowthMeasurement,
      | "id"
      | "ageInDays"
      | "weightPercentile"
      | "heightPercentile"
      | "headPercentile"
    >
  ) => {
    try {
      await addMeasurement(data);
      setShowMeasurementForm(false);
    } catch (error) {
      console.error("Error adding measurement:", error);
    }
  };

  const handleSetBabyProfile = async (profile: any) => {
    try {
      await setBabyProfile(profile);
      setShowProfileSetup(false);
    } catch (error) {
      console.error("Error setting baby profile:", error);
    }
  };

  const handleDataPointPress = (dataPoint: ChartDataPoint) => {
    const age = AgeCalculator.calculateAge(
      babyProfile!.birthDate,
      dataPoint.date
    );
    const unitLabel = UnitConverter.getUnitLabel(
      selectedMeasurementType,
      unitSystem
    );

    Alert.alert(
      "Measurement Details",
      `Date: ${AgeCalculator.formatDate(dataPoint.date)}\n` +
        `Age: ${age.formatted}\n` +
        `Value: ${
          isNaN(dataPoint.y) ? "N/A" : dataPoint.y.toFixed(1)
        } ${unitLabel}\n` +
        `Percentile: ${
          dataPoint.percentile && !isNaN(dataPoint.percentile)
            ? dataPoint.percentile.toFixed(1)
            : "N/A"
        }th`,
      [{ text: "OK" }]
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
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={() => window.location.reload()}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!babyProfile) {
    if (showProfileSetup) {
      return (
        <BabyProfileSetup
          onSubmit={handleSetBabyProfile}
          onCancel={() => setShowProfileSetup(false)}
        />
      );
    }

    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar
          barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        />
        <View style={styles.welcomeContainer}>
          <View
            style={[
              styles.welcomeCard,
              { backgroundColor: colors.cardBackground },
            ]}
          >
            <Text style={[styles.welcomeTitle, { color: colors.text }]}>
              Welcome to Baby Growth Tracker
            </Text>
            <Text style={[styles.welcomeSubtitle, { color: colors.neutral }]}>
              Track your baby's growth against WHO growth standards with
              beautiful charts and insights
            </Text>
            <TouchableOpacity
              style={[
                styles.primaryButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={() => setShowProfileSetup(true)}
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  if (showMeasurementForm) {
    return (
      <MeasurementForm
        onSubmit={handleAddMeasurement}
        onCancel={() => setShowMeasurementForm(false)}
        babyProfile={babyProfile}
      />
    );
  }

  const latestMeasurement =
    measurements.length > 0 ? measurements[measurements.length - 1] : null;
  const age = latestMeasurement
    ? AgeCalculator.calculateAge(babyProfile.birthDate, latestMeasurement.date)
    : null;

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
            {babyProfile.name}'s Growth
          </Text>
          <Text style={[styles.subtitle, { color: colors.neutral }]}>
            {age ? `Age: ${age.formatted}` : "No measurements yet"}
          </Text>
        </View>

        <View
          style={[styles.controls, { backgroundColor: colors.cardBackground }]}
        >
          <View style={styles.measurementTypeSelector}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                {
                  backgroundColor: colors.surfaceBackground,
                  borderColor: colors.borderColor,
                },
                selectedMeasurementType === "weight" && {
                  backgroundColor: colors.primary,
                },
              ]}
              onPress={() => setSelectedMeasurementType("weight")}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  { color: colors.text },
                  selectedMeasurementType === "weight" && {
                    color: colors.white,
                  },
                ]}
              >
                Weight
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                {
                  backgroundColor: colors.surfaceBackground,
                  borderColor: colors.borderColor,
                },
                selectedMeasurementType === "height" && {
                  backgroundColor: colors.primary,
                },
              ]}
              onPress={() => setSelectedMeasurementType("height")}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  { color: colors.text },
                  selectedMeasurementType === "height" && {
                    color: colors.white,
                  },
                ]}
              >
                Height
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                {
                  backgroundColor: colors.surfaceBackground,
                  borderColor: colors.borderColor,
                },
                selectedMeasurementType === "head" && {
                  backgroundColor: colors.primary,
                },
              ]}
              onPress={() => setSelectedMeasurementType("head")}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  { color: colors.text },
                  selectedMeasurementType === "head" && { color: colors.white },
                ]}
              >
                Head
              </Text>
            </TouchableOpacity>
          </View>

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

        <GrowthChart
          measurements={measurements}
          babyProfile={babyProfile}
          measurementType={selectedMeasurementType}
          unitSystem={unitSystem}
          onDataPointPress={handleDataPointPress}
        />

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowMeasurementForm(true)}
          >
            <Text style={styles.primaryButtonText}>Add Measurement</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, { borderColor: colors.primary }]}
            onPress={() => setShowProfileSetup(true)}
          >
            <Text
              style={[styles.secondaryButtonText, { color: colors.primary }]}
            >
              Edit Profile
            </Text>
          </TouchableOpacity>
        </View>

        {measurements.length > 0 && (
          <View
            style={[styles.stats, { backgroundColor: colors.cardBackground }]}
          >
            <Text style={[styles.statsTitle, { color: colors.text }]}>
              Latest Measurement
            </Text>
            {latestMeasurement && (
              <RNView style={styles.statsContent}>
                <RNText style={[styles.statItem, { color: colors.text }]}>
                  Weight:{" "}
                  {UnitConverter.formatMeasurement(
                    latestMeasurement.weightKg,
                    "weight",
                    unitSystem
                  )}
                  {latestMeasurement.weightPercentile &&
                    !isNaN(latestMeasurement.weightPercentile) &&
                    ` (${latestMeasurement.weightPercentile.toFixed(
                      1
                    )}th percentile)`}
                </RNText>
                <RNText style={[styles.statItem, { color: colors.text }]}>
                  Height:{" "}
                  {UnitConverter.formatMeasurement(
                    latestMeasurement.heightCm,
                    "height",
                    unitSystem
                  )}
                  {latestMeasurement.heightPercentile &&
                    !isNaN(latestMeasurement.heightPercentile) &&
                    ` (${latestMeasurement.heightPercentile.toFixed(
                      1
                    )}th percentile)`}
                </RNText>
                <RNText style={[styles.statItem, { color: colors.text }]}>
                  Head:{" "}
                  {UnitConverter.formatMeasurement(
                    latestMeasurement.headCm,
                    "head",
                    unitSystem
                  )}
                  {latestMeasurement.headPercentile &&
                    !isNaN(latestMeasurement.headPercentile) &&
                    ` (${latestMeasurement.headPercentile.toFixed(
                      1
                    )}th percentile)`}
                </RNText>
              </RNView>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

export default function TabOneScreen() {
  return <HomeScreenContent />;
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    opacity: 0.7,
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  welcomeCard: {
    padding: 32,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
  },
  welcomeSubtitle: {
    fontSize: 18,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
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
    marginBottom: 24,
    padding: 16,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  retryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  controls: {
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  measurementTypeSelector: {
    flexDirection: "row",
    marginBottom: 20,
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  typeButtonText: {
    fontSize: 15,
    fontWeight: "600",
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
  actions: {
    padding: 20,
    gap: 16,
  },
  primaryButton: {
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
  },
  secondaryButton: {
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: "center",
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: "600",
  },
  stats: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
  },
  statsContent: {
    gap: 12,
  },
  statItem: {
    fontSize: 16,
    lineHeight: 22,
  },
});
