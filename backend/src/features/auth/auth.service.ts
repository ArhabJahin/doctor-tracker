import { randomBytes } from "node:crypto";
import { isObjectIdOrHexString, type Types } from "mongoose";

import { User } from "../users/user.model.js";
import { hashPassword, verifyPassword } from "./password.js";

const fallbackHash = hashPassword(randomBytes(32));

const adminFields = "_id name email role";

function adminView(user: { _id: Types.ObjectId; name: string; email: string; role: "admin" }) {
  return { id: user._id.toHexString(), name: user.name, email: user.email, role: user.role };
}

export type AdminUser = ReturnType<typeof adminView>;

export async function authenticateAdmin(email: string, password: string) {
  const user = await User.findOne({ email }).select(`${adminFields} +passwordHash`).lean();
  const matches = await verifyPassword(password, user?.passwordHash ?? await fallbackHash);

  if (!matches || !user || user.role !== "admin") return null;

  return adminView(user);
}

export async function findSessionAdmin(id: string) {
  if (!isObjectIdOrHexString(id)) return null;

  const user = await User.findById(id).select(adminFields).lean();
  return user?.role === "admin" ? adminView(user) : null;
}
