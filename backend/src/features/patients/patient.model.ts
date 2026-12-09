import { model, Schema } from "mongoose";

import { normalizePhone, normalizeSearchKey, normalizeText, phonePattern } from "../../lib/normalization.js";

export const patientGenders = ["female", "male", "non-binary", "other", "undisclosed"] as const;

const patientSchema = new Schema(
  {
    name: { type: String, required: true, set: normalizeText, maxlength: 120 },
    age: {
      type: Number,
      required: true,
      min: 0,
      max: 130,
      validate: { validator: Number.isInteger, message: "Age must be a whole number" },
    },
    gender: {
      type: String,
      enum: patientGenders,
      required: true,
      set: normalizeSearchKey,
    },
    phone: { type: String, required: true, set: normalizePhone, match: phonePattern },
    condition: { type: String, required: true, set: normalizeText, maxlength: 160 },
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true, immutable: true },
    nameKey: { type: String, select: false },
    conditionKey: { type: String, select: false },
  },
  { collection: "patients", timestamps: true, strict: "throw" },
);

patientSchema.pre("validate", function () {
  if (this.isModified("name") && typeof this.name === "string") {
    this.nameKey = normalizeSearchKey(this.name);
  }
  if (this.isModified("condition") && typeof this.condition === "string") {
    this.conditionKey = normalizeSearchKey(this.condition);
  }
});

patientSchema.index({ createdAt: -1, _id: -1 });
patientSchema.index({ nameKey: 1 });
patientSchema.index({ phone: 1 });
patientSchema.index({ doctorId: 1, createdAt: -1, _id: -1 });
patientSchema.index({ conditionKey: 1, createdAt: -1, _id: -1 });
patientSchema.index({ gender: 1, createdAt: -1, _id: -1 });

export const Patient = model("Patient", patientSchema);
