import { z } from "zod";

const emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u;

export const loginSchema = z.object({
  email: z.string().trim().max(254, "Enter a valid email address.")
    .refine((value) => emailPattern.test(value.normalize("NFKC")), "Enter a valid email address."),
  password: z.string().min(1, "Enter your password.")
    .refine((value) => new TextEncoder().encode(value).length <= 72, "Enter a valid password."),
});

export type LoginValues = z.infer<typeof loginSchema>;
