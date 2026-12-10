import { z } from "zod";

import { listQuery } from "../../lib/list-query.js";
import { emailPattern, normalizeSearchKey } from "../../lib/normalization.js";
import { phoneField, textField } from "../../lib/request-validation.js";

export const doctorBody = z.strictObject({
  name: textField(120),
  specialization: textField(120),
  hospital: textField(160),
  phone: phoneField,
  email: textField(254).transform(normalizeSearchKey).pipe(z.string().max(254).regex(emailPattern)),
});

export const doctorListQuery = listQuery.safeExtend({
  view: z.literal("options").optional(),
  specialization: textField(120).transform(normalizeSearchKey).optional(),
  hospital: textField(160).transform(normalizeSearchKey).optional(),
});

export type DoctorInput = z.infer<typeof doctorBody>;
export type DoctorListQuery = z.infer<typeof doctorListQuery>;
