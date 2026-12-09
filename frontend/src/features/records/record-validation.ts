import { z } from "zod";

function text(label: string, max: number) {
  return z.string().transform((value) => value.normalize("NFKC").trim().replace(/\s+/gu, " "))
    .pipe(z.string().min(1, `Enter ${label}.`).max(max, `Use at most ${max} characters.`));
}

const phone = z.string().transform((value) => value.normalize("NFKC").trim().replace(/[\s().-]/gu, ""))
  .pipe(z.string().regex(/^\+?[0-9]{7,20}$/u, "Enter a phone number with 7 to 20 digits."));

export const genders = ["female", "male", "non-binary", "other", "undisclosed"] as const;

export const doctorSchema = z.object({
  name: text("the doctor’s name", 120),
  specialization: text("a specialization", 120),
  hospital: text("a hospital", 160),
  phone,
  email: text("an email address", 254).pipe(z.string().regex(/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u, "Enter a valid email address.")),
});

export const patientSchema = z.object({
  name: text("the patient’s name", 120),
  age: z.number({ error: "Enter an age in whole years." }).int("Enter an age in whole years.")
    .min(0, "Age must be between 0 and 130.").max(130, "Age must be between 0 and 130."),
  gender: z.enum(genders, { error: "Select a gender." }),
  phone,
  condition: text("a condition", 160),
});

export type DoctorInput = z.infer<typeof doctorSchema>;
export type PatientInput = z.infer<typeof patientSchema>;
