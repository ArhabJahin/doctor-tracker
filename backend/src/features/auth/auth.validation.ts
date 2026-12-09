import { z } from "zod";

import { emailPattern, normalizeSearchKey, normalizeText } from "../../lib/normalization.js";

const email = z.string().transform(normalizeSearchKey).pipe(z.string().max(254).regex(emailPattern));
const password = z.string().min(1).refine((value) => Buffer.byteLength(value, "utf8") <= 72);

export const loginSchema = z.strictObject({ email, password });

export const adminEnvironment = z.object({
  ADMIN_NAME: z.string().transform(normalizeText).pipe(z.string().min(1).max(120)),
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD: password.refine((value) => Array.from(value).length >= 14),
});
