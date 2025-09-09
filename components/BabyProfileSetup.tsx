import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { BabyProfile } from "../types";
import { AgeCalculator } from "../utils/ageCalculator";

interface BabyProfileSetupProps {
  onSubmit: (profile: BabyProfile) => Promise<void>;
  initialData?: Partial<BabyProfile>;
}

interface FormData {
  name: string;
  birthDate: string;
  gender: "male" | "female";
}

const validationSchema = yup.object().shape({
  name: yup
    .string()
    .required("Name is required")
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),
  birthDate: yup
    .string()
    .required("Birth date is required")
    .test("valid-date", "Invalid date format", (value) => {
      if (!value) return false;
      const date = new Date(value);
      return !isNaN(date.getTime());
    })
    .test("not-future", "Birth date cannot be in the future", (value) => {
      if (!value) return false;
      return AgeCalculator.isValidDate(value);
    })
    .test(
      "not-too-old",
      "Birth date cannot be more than 5 years ago",
      (value) => {
        if (!value) return false;
        const birthDate = new Date(value);
        const fiveYearsAgo = new Date();
        fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
        return birthDate >= fiveYearsAgo;
      }
    ),
  gender: yup
    .string()
    .oneOf(["male", "female"], "Please select a gender")
    .required("Gender is required"),
});

export function BabyProfileSetup({
  onSubmit,
  initialData,
}: BabyProfileSetupProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      name: initialData?.name || "",
      birthDate: initialData?.birthDate || "",
      gender: initialData?.gender || "male",
    },
  });

  const selectedGender = watch("gender");

  const onFormSubmit = async (data: FormData) => {
    setIsSubmitting(true);

    try {
      const profile: BabyProfile = {
        id:
          initialData?.id ||
          Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: data.name.trim(),
        birthDate: data.birthDate,
        gender: data.gender,
      };

      await onSubmit(profile);
      Alert.alert("Success", "Baby profile saved successfully");
    } catch (error) {
      console.error("Error submitting profile:", error);
      Alert.alert("Error", "Failed to save baby profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {initialData ? "Edit Baby Profile" : "Set Up Baby Profile"}
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Baby's Name</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                value={value}
                onChangeText={onChange}
                placeholder="Enter baby's name"
                autoCapitalize="words"
                autoCorrect={false}
              />
            )}
          />
          {errors.name && (
            <Text style={styles.errorText}>{errors.name.message}</Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Birth Date</Text>
          <Controller
            control={control}
            name="birthDate"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.birthDate && styles.inputError]}
                value={value}
                onChangeText={onChange}
                placeholder="YYYY-MM-DD"
                keyboardType="default"
              />
            )}
          />
          {errors.birthDate && (
            <Text style={styles.errorText}>{errors.birthDate.message}</Text>
          )}
          <Text style={styles.helpText}>
            Enter the birth date in YYYY-MM-DD format (e.g., 2023-01-15)
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Gender</Text>
          <View style={styles.genderButtons}>
            <TouchableOpacity
              style={[
                styles.genderButton,
                selectedGender === "male" && styles.genderButtonSelected,
              ]}
              onPress={() => setValue("gender", "male")}
            >
              <Text
                style={[
                  styles.genderButtonText,
                  selectedGender === "male" && styles.genderButtonTextSelected,
                ]}
              >
                Male
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.genderButton,
                selectedGender === "female" && styles.genderButtonSelected,
              ]}
              onPress={() => setValue("gender", "female")}
            >
              <Text
                style={[
                  styles.genderButtonText,
                  selectedGender === "female" &&
                    styles.genderButtonTextSelected,
                ]}
              >
                Female
              </Text>
            </TouchableOpacity>
          </View>
          {errors.gender && (
            <Text style={styles.errorText}>{errors.gender.message}</Text>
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
              ? "Saving..."
              : initialData
              ? "Update Profile"
              : "Save Profile"}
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
    padding: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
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
  helpText: {
    color: "#666",
    fontSize: 12,
    marginTop: 4,
  },
  genderButtons: {
    flexDirection: "row",
    gap: 12,
  },
  genderButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#ffffff",
    alignItems: "center",
  },
  genderButtonSelected: {
    borderColor: "#007AFF",
    backgroundColor: "#007AFF",
  },
  genderButtonText: {
    fontSize: 16,
    color: "#333",
  },
  genderButtonTextSelected: {
    color: "#ffffff",
    fontWeight: "600",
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

