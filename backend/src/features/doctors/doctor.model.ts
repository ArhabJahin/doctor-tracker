import { model, Schema } from "mongoose";

import {
  emailPattern,
  normalizePhone,
  normalizeSearchKey,
  normalizeText,
  phonePattern,
} from "../../lib/normalization.js";

const doctorSchema = new Schema(
  {
    name: { type: String, required: true, set: normalizeText, maxlength: 120 },
    specialization: { type: String, required: true, set: normalizeText, maxlength: 120 },
    hospital: { type: String, required: true, set: normalizeText, maxlength: 160 },
    phone: { type: String, required: true, set: normalizePhone, match: phonePattern },
    email: {
      type: String,
      required: true,
      set: normalizeSearchKey,
      maxlength: 254,
      match: emailPattern,
    },
    nameKey: { type: String, select: false },
    specializationKey: { type: String, select: false },
    hospitalKey: { type: String, select: false },
  },
  { collection: "doctors", timestamps: true, strict: "throw" },
);

doctorSchema.pre("validate", function () {
  if (this.isModified("name") && typeof this.name === "string") {
    this.nameKey = normalizeSearchKey(this.name);
  }
  if (this.isModified("specialization") && typeof this.specialization === "string") {
    this.specializationKey = normalizeSearchKey(this.specialization);
  }
  if (this.isModified("hospital") && typeof this.hospital === "string") {
    this.hospitalKey = normalizeSearchKey(this.hospital);
  }
});

doctorSchema.index({ createdAt: -1, _id: -1 });
doctorSchema.index({ nameKey: 1 });
doctorSchema.index({ email: 1 });
doctorSchema.index({ phone: 1 });
doctorSchema.index({ specializationKey: 1, createdAt: -1, _id: -1 });
doctorSchema.index({ hospitalKey: 1, createdAt: -1, _id: -1 });

export const Doctor = model("Doctor", doctorSchema);
