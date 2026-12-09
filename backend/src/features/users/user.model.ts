import { model, Schema } from "mongoose";

import { emailPattern, normalizeSearchKey, normalizeText } from "../../lib/normalization.js";

const userSchema = new Schema(
  {
    name: { type: String, required: true, set: normalizeText, maxlength: 120 },
    email: {
      type: String,
      required: true,
      set: normalizeSearchKey,
      maxlength: 254,
      match: emailPattern,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
      match: /^\$2[ab]\$\d{2}\$[./A-Za-z0-9]{53}$/u,
    },
    role: { type: String, enum: ["admin"] as const, required: true, default: "admin" },
  },
  {
    collection: "users",
    timestamps: true,
    strict: "throw",
    toJSON: {
      transform: (_document, record) => {
        Reflect.deleteProperty(record, "passwordHash");
        return record;
      },
    },
  },
);

userSchema.index({ email: 1 }, { unique: true });

export const User = model("User", userSchema);
