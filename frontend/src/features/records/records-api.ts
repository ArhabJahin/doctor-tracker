import { z } from "zod";

import { readApi, requestApi } from "@/lib/api-client";

import type { DoctorInput, PatientInput } from "./record-validation";

const contactRecord = z.object({ id: z.string(), name: z.string(), phone: z.string(), createdAt: z.iso.datetime() });
const doctorRecord = contactRecord.extend({
  specialization: z.string(), hospital: z.string(), email: z.string(), patientCount: z.number().int().nonnegative(),
});
const patientRecord = contactRecord.extend({ age: z.number(), gender: z.string(), condition: z.string(), doctorId: z.string() });
const patientListRecord = patientRecord.extend({ doctorName: z.string().nullable() });
const doctorOption = doctorRecord.pick({ id: true, name: true, hospital: true });

export type DoctorRecord = z.infer<typeof doctorRecord>;
export type PatientRecord = z.infer<typeof patientListRecord>;
const paginationSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  hasNextPage: z.boolean(),
});

export type Listing<T> = { data: T[]; pagination: z.infer<typeof paginationSchema> };

function getListing<T extends z.ZodType>(path: `/api/v1/${string}`, query: URLSearchParams, schema: T, signal?: AbortSignal): Promise<Listing<z.output<T>>> {
  return readApi(`${path}?${query}`, z.object({ data: z.array(schema), pagination: paginationSchema }), { signal });
}

function doctorPath(doctorId: string): `/api/v1/doctors/${string}` {
  return `/api/v1/doctors/${encodeURIComponent(doctorId)}`;
}

export function getDoctors(query: URLSearchParams, signal?: AbortSignal) {
  return getListing("/api/v1/doctors", query, doctorRecord, signal);
}

export function getDoctorOptions(query: URLSearchParams, signal: AbortSignal) {
  const params = new URLSearchParams(query);
  params.set("view", "options");
  return readApi(`/api/v1/doctors?${params}`, z.object({
    data: z.array(doctorOption),
    pagination: paginationSchema.omit({ total: true }),
  }), { signal });
}

export async function getDoctor(doctorId: string, signal?: AbortSignal) {
  return (await readApi(doctorPath(doctorId), z.object({ data: doctorRecord }), { signal })).data;
}

export function getPatients(query: URLSearchParams, signal?: AbortSignal) {
  return getListing("/api/v1/patients", query, patientListRecord, signal);
}

export function getDoctorPatients(doctorId: string, query: URLSearchParams, signal?: AbortSignal) {
  return getListing(`${doctorPath(doctorId)}/patients`, query, patientListRecord, signal);
}

export function createDoctor(body: DoctorInput) {
  return readApi("/api/v1/doctors", z.object({ data: doctorRecord }), { method: "POST", body });
}

export function addPatient(doctorId: string, body: PatientInput) {
  return readApi(`${doctorPath(doctorId)}/patients`, z.object({ data: patientRecord }), { method: "POST", body });
}

export function editPatient(patientId: string, body: PatientInput) {
  return readApi(`/api/v1/patients/${encodeURIComponent(patientId)}`, z.object({ data: patientRecord }), { method: "PATCH", body });
}

export async function removePatient(patientId: string, doctorId?: string) {
  const id = encodeURIComponent(patientId);
  await requestApi(doctorId ? `${doctorPath(doctorId)}/patients/${id}` : `/api/v1/patients/${id}`, { method: "DELETE" });
}
