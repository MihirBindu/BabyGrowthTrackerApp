import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Switch,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { UnitConverter } from "../utils/unitConverter";
import { AgeCalculator } from "../utils/ageCalculator";
import { GrowthMeasurement } from "../types";

interface MeasurementFormProps {
  onSubmit: (
    data: Omit<
      GrowthMeasurement,
      | "id"
      | "ageInDays"
      | "weightPercentile"
      | "heightPercentile"
      | "headPercentile"
    >
  ) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<GrowthMeasurement>;
  babyProfile: { birthDate: string; gender: "male" | "female" } | null;
}

interface FormData {
  date: string;
  weight: string;
  height: string;
  head: string;
  unitSystem: "metric" | "imperial";
}

const createValidationSchema = (unitSystem: "metric" | "imperial") => {
  const weightRange = unitSystem === "metric" ? [0.5, 50] : [1, 110];
  const heightRange = unitSystem === "metric" ? [20, 200] : [8, 79];
  const headRange = unitSystem === "metric" ? [20, 80] : [8, 31];

  return yup.object().shape({
    date: yup
      .string()
      .required("Date is required")
      .test("valid-date", "Invalid date format", (value) => {
        if (!value) return false;
        const date = new Date(value);
        return !isNaN(date.getTime());
      })
      .test("not-future", "Date cannot be in the future", (value) => {
        if (!value) return false;
        return AgeCalculator.isValidDate(value);
      }),
    weight: yup
      .string()
      .required("Weight is required")
      .test("valid-number", "Must be a valid number", (value) => {
        if (!value) return false;
        const num = parseFloat(value);
        return !isNaN(num) && num > 0;
      })
      .test(
        "valid-range",
        `Weight must be between ${weightRange[0]} and ${weightRange[1]} ${
          unitSystem === "metric" ? "kg" : "lb"
        }`,
        (value) => {
          if (!value) return false;
          const num = parseFloat(value);
          return num >= weightRange[0] && num <= weightRange[1];
        }
      ),
    height: yup
      .string()
      .required("Height is required")
      .test("valid-number", "Must be a valid number", (value) => {
        if (!value) return false;
        const num = parseFloat(value);
        return !isNaN(num) && num > 0;
      })
      .test(
        "valid-range",
        `Height must be between ${heightRange[0]} and ${heightRange[1]} ${
          unitSystem === "metric" ? "cm" : "in"
        }`,
        (value) => {
          if (!value) return false;
          const num = parseFloat(value);
          return num >= heightRange[0] && num <= heightRange[1];
        }
      ),
    head: yup
      .string()
      .required("Head circumference is required")
      .test("valid-number", "Must be a valid number", (value) => {
        if (!value) return false;
        const num = parseFloat(value);
        return !isNaN(num) && num > 0;
      })
      .test(
        "valid-range",
        `Head circumference must be between ${headRange[0]} and ${
          headRange[1]
        } ${unitSystem === "metric" ? "cm" : "in"}`,
        (value) => {
          if (!value) return false;
          const num = parseFloat(value);
          return num >= headRange[0] && num <= headRange[1];
        }
      ),
  });
};

export function MeasurementForm({
  onSubmit,
  onCancel,
  initialData,
  babyProfile,
}: MeasurementFormProps) {
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validationSchema = createValidationSchema(unitSystem);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<FormData>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      date: initialData?.date || AgeCalculator.getTodayISO(),
      weight: initialData
        ? UnitConverter.convertToDisplay(
            initialData.weightKg,
            "weight",
            unitSystem
          ).toString()
        : "",
      height: initialData
        ? UnitConverter.convertToDisplay(
            initialData.heightCm,
            "height",
            unitSystem
          ).toString()
        : "",
      head: initialData
        ? UnitConverter.convertToDisplay(
            initialData.headCm,
            "head",
            unitSystem
          ).toString()
        : "",
      unitSystem,
    },
  });

  const watchedValues = watch();

  const handleUnitSystemChange = (value: boolean) => {
    const newUnitSystem = value ? "imperial" : "metric";
    setUnitSystem(newUnitSystem);
    setValue("unitSystem", newUnitSystem);

    // Convert existing values
    if (watchedValues.weight) {
      const parsedWeight = parseFloat(watchedValues.weight);
      if (!isNaN(parsedWeight)) {
        const weightKg = UnitConverter.convertFromDisplay(
          parsedWeight,
          "weight",
          unitSystem
        );
        const newWeight = UnitConverter.convertToDisplay(
          weightKg,
          "weight",
          newUnitSystem
        );
        if (!isNaN(newWeight)) {
          setValue("weight", newWeight.toString());
        }
      }
    }

    if (watchedValues.height) {
      const parsedHeight = parseFloat(watchedValues.height);
      if (!isNaN(parsedHeight)) {
        const heightCm = UnitConverter.convertFromDisplay(
          parsedHeight,
          "height",
          unitSystem
        );
        const newHeight = UnitConverter.convertToDisplay(
          heightCm,
          "height",
          newUnitSystem
        );
        if (!isNaN(newHeight)) {
          setValue("height", newHeight.toString());
        }
      }
    }

    if (watchedValues.head) {
      const parsedHead = parseFloat(watchedValues.head);
      if (!isNaN(parsedHead)) {
        const headCm = UnitConverter.convertFromDisplay(
          parsedHead,
          "head",
          unitSystem
        );
        const newHead = UnitConverter.convertToDisplay(
          headCm,
          "head",
          newUnitSystem
        );
        if (!isNaN(newHead)) {
          setValue("head", newHead.toString());
        }
      }
    }
  };

  const onFormSubmit = async (data: FormData) => {
    if (!babyProfile) {
      Alert.alert("Error", "Baby profile is required to add measurements");
      return;
    }

    setIsSubmitting(true);

    try {
      // Convert display values to SI units
      const parsedWeight = parseFloat(data.weight);
      const parsedHeight = parseFloat(data.height);
      const parsedHead = parseFloat(data.head);

      if (isNaN(parsedWeight) || isNaN(parsedHeight) || isNaN(parsedHead)) {
        Alert.alert("Error", "Please enter valid numbers for all measurements");
        return;
      }

      const weightKg = UnitConverter.convertFromDisplay(
        parsedWeight,
        "weight",
        data.unitSystem
      );
      const heightCm = UnitConverter.convertFromDisplay(
        parsedHeight,
        "height",
        data.unitSystem
      );
      const headCm = UnitConverter.convertFromDisplay(
        parsedHead,
        "head",
        data.unitSystem
      );

      if (isNaN(weightKg) || isNaN(heightCm) || isNaN(headCm)) {
        Alert.alert("Error", "Invalid measurement values after conversion");
        return;
      }

      // Validate converted values
      const weightValidation = UnitConverter.validateMeasurement(
        weightKg,
        "weight",
        "metric"
      );
      const heightValidation = UnitConverter.validateMeasurement(
        heightCm,
        "height",
        "metric"
      );
      const headValidation = UnitConverter.validateMeasurement(
        headCm,
        "head",
        "metric"
      );

      if (
        !weightValidation.isValid ||
        !heightValidation.isValid ||
        !headValidation.isValid
      ) {
        Alert.alert(
          "Validation Error",
          "Please check your measurements and try again"
        );
        return;
      }

      await onSubmit({
        date: data.date,
        weightKg,
        heightCm,
        headCm,
      });

      Alert.alert("Success", "Measurement added successfully");
    } catch (error) {
      console.error("Error submitting form:", error);
      Alert.alert("Error", "Failed to add measurement. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getUnitLabel = (type: "weight" | "height" | "head") => {
    return UnitConverter.getUnitLabel(type, unitSystem);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {initialData ? "Edit Measurement" : "Add New Measurement"}
        </Text>
        <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.unitToggle}>
        <Text style={styles.unitLabel}>Metric</Text>
        <Switch
          value={unitSystem === "imperial"}
          onValueChange={handleUnitSystemChange}
          trackColor={{ false: "#767577", true: "#81b0ff" }}
          thumbColor={unitSystem === "imperial" ? "#f5dd4b" : "#f4f3f4"}
        />
        <Text style={styles.unitLabel}>Imperial</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date</Text>
          <Controller
            control={control}
            name="date"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.date && styles.inputError]}
                value={value}
                onChangeText={onChange}
                placeholder="YYYY-MM-DD"
                keyboardType="default"
              />
            )}
          />
          {errors.date && (
            <Text style={styles.errorText}>{errors.date.message}</Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Weight ({getUnitLabel("weight")})</Text>
          <Controller
            control={control}
            name="weight"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.weight && styles.inputError]}
                value={value}
                onChangeText={onChange}
                placeholder={`Enter weight in ${getUnitLabel("weight")}`}
                keyboardType="numeric"
              />
            )}
          />
          {errors.weight && (
            <Text style={styles.errorText}>{errors.weight.message}</Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Height/Length ({getUnitLabel("height")})
          </Text>
          <Controller
            control={control}
            name="height"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.height && styles.inputError]}
                value={value}
                onChangeText={onChange}
                placeholder={`Enter height in ${getUnitLabel("height")}`}
                keyboardType="numeric"
              />
            )}
          />
          {errors.height && (
            <Text style={styles.errorText}>{errors.height.message}</Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Head Circumference ({getUnitLabel("head")})
          </Text>
          <Controller
            control={control}
            name="head"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.head && styles.inputError]}
                value={value}
                onChangeText={onChange}
                placeholder={`Enter head circumference in ${getUnitLabel(
                  "head"
                )}`}
                keyboardType="numeric"
              />
            )}
          />
          {errors.head && (
            <Text style={styles.errorText}>{errors.head.message}</Text>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            isSubmitting && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit(onFormSubmit)}
          disabled={isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting
              ? "Adding..."
              : initialData
              ? "Update Measurement"
              : "Add Measurement"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  cancelButton: {
    padding: 8,
  },
  cancelButtonText: {
    color: "#007AFF",
    fontSize: 16,
  },
  unitToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "#ffffff",
    marginBottom: 16,
  },
  unitLabel: {
    fontSize: 16,
    marginHorizontal: 12,
  },
  form: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#ffffff",
  },
  inputError: {
    borderColor: "#ff4444",
  },
  errorText: {
    color: "#ff4444",
    fontSize: 14,
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 16,
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});
