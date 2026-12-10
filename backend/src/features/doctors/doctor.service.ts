import type { QueryFilter, Types } from "mongoose";

import { creationDateFilter, hasNextListPage, listOffset, literalPrefix, newestFirst, pagination, phonePrefixes } from "../../lib/list-query.js";
import { ApiError } from "../../middleware/errors.js";
import { Patient } from "../patients/patient.model.js";
import { Doctor } from "./doctor.model.js";
import type { DoctorInput, DoctorListQuery } from "./doctor.validation.js";

type DoctorRecord = DoctorInput & { _id: Types.ObjectId; createdAt: Date; updatedAt: Date };
type DoctorFilter = QueryFilter<DoctorRecord & { nameKey: string; specializationKey: string; hospitalKey: string }>;

const projection = "_id name specialization hospital phone email createdAt updatedAt";

function toDoctor({ _id, name, specialization, hospital, phone, email, createdAt, updatedAt }: DoctorRecord, patientCount: number) {
  return { id: _id.toHexString(), name, specialization, hospital, phone, email, createdAt, updatedAt, patientCount };
}

export async function createDoctor(input: DoctorInput) {
  return toDoctor(await Doctor.create(input), 0);
}

export async function getDoctor(id: Types.ObjectId) {
  const doctor = await Doctor.findById(id).select(projection).lean();
  if (!doctor) throw new ApiError(404, "Doctor not found");
  const patientCount = await Patient.countDocuments({ doctorId: id });
  return toDoctor(doctor, patientCount);
}

export async function requireDoctorName(id: Types.ObjectId) {
  const doctor = await Doctor.findById(id).select("name").lean();
  if (!doctor) throw new ApiError(404, "Doctor not found");
  return doctor.name;
}

function buildDoctorFilter(query: DoctorListQuery) {
  const filter: DoctorFilter = {};
  const createdAt = creationDateFilter(query);

  if (createdAt) filter.createdAt = createdAt;
  if (query.specialization) filter.specializationKey = query.specialization;
  if (query.hospital) filter.hospitalKey = query.hospital;
  if (query.q) {
    const prefix = literalPrefix(query.q);
    filter.$or = [
      { nameKey: prefix }, { specializationKey: prefix }, { hospitalKey: prefix }, { email: prefix },
      ...phonePrefixes(query.q),
    ];
  }

  return filter;
}

export async function listDoctorOptions(query: DoctorListQuery) {
  const { page, limit } = query;
  const records = await Doctor.find(buildDoctorFilter(query)).select("_id name hospital").sort(newestFirst)
    .skip(listOffset(query)).limit(limit + 1).lean().exec();

  return {
    data: records.slice(0, limit).map(({ _id, name, hospital }) => ({ id: _id.toHexString(), name, hospital })),
    pagination: { page, limit, hasNextPage: hasNextListPage(query, records.length > limit) },
  };
}

export async function listDoctors(query: DoctorListQuery) {
  const filter = buildDoctorFilter(query);
  const count = Doctor.countDocuments(filter);
  if (Object.keys(filter).length === 0) count.hint("_id_");

  const [records, total] = await Promise.all([
    Doctor.find(filter).select(projection).sort(newestFirst).skip(listOffset(query)).limit(query.limit).lean().exec(),
    count.exec(),
  ]);

  const counts = records.length ? await Patient.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { doctorId: { $in: records.map(({ _id }) => _id) } } },
    { $group: { _id: "$doctorId", count: { $sum: 1 } } },
  ]) : [];
  const byDoctor = new Map(counts.map(({ _id, count }) => [_id.toHexString(), count]));

  return {
    data: records.map((doctor) => toDoctor(doctor, byDoctor.get(doctor._id.toHexString()) ?? 0)),
    pagination: pagination(query, total),
  };
}
