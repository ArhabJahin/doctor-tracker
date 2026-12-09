import { z } from "zod";

import { listQuery } from "../../lib/list-query.js";
import { normalizeSearchKey } from "../../lib/normalization.js";
import { objectId, phoneField, textField } from "../../lib/request-validation.js";
import { patientGenders } from "./patient.model.js";

const gender = textField(20).transform(normalizeSearchKey).pipe(z.enum(patientGenders));

export const patientBody = z.strictObject({
  name: textField(120),
  age: z.number().int().min(0).max(130),
  gender,
  phone: phoneField,
  condition: textField(160),
});

export const patientPatch = patientBody.partial().refine((value) => Object.keys(value).length > 0);

export const nestedPatientListQuery = listQuery.safeExtend({
  condition: textField(160).transform(normalizeSearchKey).optional(),
  gender: gender.optional(),
});

export const patientListQuery = nestedPatientListQuery.safeExtend({ doctorId: objectId.optional() });

export type PatientInput = z.infer<typeof patientBody>;
export type PatientPatch = z.infer<typeof patientPatch>;
export type PatientListQuery = z.infer<typeof patientListQuery>;
