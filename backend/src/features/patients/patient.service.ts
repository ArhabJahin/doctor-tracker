import { trusted, type QueryFilter, type Types } from "mongoose";

import { creationDateFilter, listOffset, literalPrefix, newestFirst, pagination, phonePrefixes } from "../../lib/list-query.js";
import { normalizeSearchKey } from "../../lib/normalization.js";
import { ApiError } from "../../middleware/errors.js";
import { Doctor } from "../doctors/doctor.model.js";
import { requireDoctorName } from "../doctors/doctor.service.js";
import { Patient } from "./patient.model.js";
import type { PatientInput, PatientListQuery, PatientPatch } from "./patient.validation.js";

type PatientRecord = PatientInput & { _id: Types.ObjectId; doctorId: Types.ObjectId; createdAt: Date; updatedAt: Date };
type PatientFilter = QueryFilter<PatientRecord & { nameKey: string; conditionKey: string }>;

const projection = "_id name age gender phone condition doctorId createdAt updatedAt";

function toPatient({ _id, name, age, gender, phone, condition, doctorId, createdAt, updatedAt }: PatientRecord) {
  return { id: _id.toHexString(), name, age, gender, phone, condition, doctorId: doctorId.toHexString(), createdAt, updatedAt };
}

export async function addPatient(doctorId: Types.ObjectId, input: PatientInput) {
  await requireDoctorName(doctorId);
  return toPatient(await Patient.create({ ...input, doctorId }));
}

export async function getPatient(patientId: Types.ObjectId) {
  const patient = await Patient.findById(patientId).select(projection).lean();
  if (!patient) throw new ApiError(404, "Patient not found");
  return toPatient(patient);
}

export async function listPatients(query: PatientListQuery) {
  const filter: PatientFilter = {};
  const createdAt = creationDateFilter(query);
  const scopedDoctorName = query.doctorId ? await requireDoctorName(query.doctorId) : null;

  if (query.doctorId) filter.doctorId = query.doctorId;
  if (createdAt) filter.createdAt = createdAt;
  if (query.condition) filter.conditionKey = query.condition;
  if (query.gender) filter.gender = query.gender;
  if (query.q) {
    const prefix = literalPrefix(query.q);
    filter.$or = [{ nameKey: prefix }, { conditionKey: prefix }, ...phonePrefixes(query.q)];
  }

  const count = Patient.countDocuments(filter);
  if (Object.keys(filter).length === 0) count.hint("_id_");

  const [records, total] = await Promise.all([
    Patient.find(filter).select(projection).sort(newestFirst).skip(listOffset(query)).limit(query.limit).lean().exec(),
    count.exec(),
  ]);

  const ids = new Map(records.map(({ doctorId }) => [doctorId.toHexString(), doctorId]));
  const doctors = !query.doctorId && ids.size
    ? await Doctor.find({ _id: trusted({ $in: [...ids.values()] }) }).select("_id name").lean()
    : [];
  const names = new Map(doctors.map(({ _id, name }) => [_id.toHexString(), name]));

  return {
    data: records.map((record) => {
      const patient = toPatient(record);
      return { ...patient, doctorName: scopedDoctorName ?? names.get(patient.doctorId) ?? null };
    }),
    pagination: pagination(query, total),
  };
}

export async function updatePatient(patientId: Types.ObjectId, input: PatientPatch) {
  // Update the display fields and their search keys together in a single write.
  const changes = {
    ...input,
    ...(input.name !== undefined && { nameKey: normalizeSearchKey(input.name) }),
    ...(input.condition !== undefined && { conditionKey: normalizeSearchKey(input.condition) }),
  };

  const patient = await Patient.findByIdAndUpdate(
    patientId,
    { $set: changes },
    { returnDocument: "after", runValidators: true },
  ).select(projection).lean();

  if (!patient) throw new ApiError(404, "Patient not found");
  return toPatient(patient);
}

export async function deletePatient(patientId: Types.ObjectId, doctorId?: Types.ObjectId) {
  if (doctorId) await requireDoctorName(doctorId);

  const result = await Patient.deleteOne({ _id: patientId, ...(doctorId && { doctorId }) });
  if (result.deletedCount === 0) throw new ApiError(404, "Patient not found");
}
