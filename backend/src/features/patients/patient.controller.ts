import type { RequestHandler } from "express";

import { objectId, readInput } from "../../lib/request-validation.js";
import { addPatient, deletePatient, getPatient, listPatients, updatePatient } from "./patient.service.js";
import { nestedPatientListQuery, patientBody, patientListQuery, patientPatch } from "./patient.validation.js";

export const listPatientsRequest: RequestHandler = async (request, response) => {
  const query = readInput(patientListQuery, request.query, "Invalid query parameters");
  response.json(await listPatients(query));
};

export const listDoctorPatientsRequest: RequestHandler = async (request, response) => {
  const doctorId = readInput(objectId, request.params.doctorId, "Invalid doctor ID");
  const query = readInput(nestedPatientListQuery, request.query, "Invalid query parameters");
  response.json(await listPatients({ ...query, doctorId }));
};

export const addPatientRequest: RequestHandler = async (request, response) => {
  const doctorId = readInput(objectId, request.params.doctorId, "Invalid doctor ID");
  const input = readInput(patientBody, request.body, "Invalid request body");
  const patient = await addPatient(doctorId, input);
  response.location(`/api/v1/patients/${patient.id}`).status(201).json({ data: patient });
};

export const getPatientRequest: RequestHandler = async (request, response) => {
  const patientId = readInput(objectId, request.params.patientId, "Invalid patient ID");
  response.json({ data: await getPatient(patientId) });
};

export const updatePatientRequest: RequestHandler = async (request, response) => {
  const patientId = readInput(objectId, request.params.patientId, "Invalid patient ID");
  const input = readInput(patientPatch, request.body, "Invalid request body");
  response.json({ data: await updatePatient(patientId, input) });
};

export const deletePatientRequest: RequestHandler = async (request, response) => {
  const patientId = readInput(objectId, request.params.patientId, "Invalid patient ID");
  await deletePatient(patientId);
  response.status(204).end();
};

export const deleteDoctorPatientRequest: RequestHandler = async (request, response) => {
  const doctorId = readInput(objectId, request.params.doctorId, "Invalid doctor ID");
  const patientId = readInput(objectId, request.params.patientId, "Invalid patient ID");
  await deletePatient(patientId, doctorId);
  response.status(204).end();
};
