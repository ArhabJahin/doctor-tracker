import type { RequestHandler } from "express";

import { objectId, readInput } from "../../lib/request-validation.js";
import { createDoctor, getDoctor, listDoctorOptions, listDoctors } from "./doctor.service.js";
import { doctorBody, doctorListQuery } from "./doctor.validation.js";

export const createDoctorRequest: RequestHandler = async (request, response) => {
  const input = readInput(doctorBody, request.body, "Invalid request body");
  const doctor = await createDoctor(input);
  response.location(`/api/v1/doctors/${doctor.id}`).status(201).json({ data: doctor });
};

export const listDoctorsRequest: RequestHandler = async (request, response) => {
  const query = readInput(doctorListQuery, request.query, "Invalid query parameters");
  response.json(await (query.view === "options" ? listDoctorOptions(query) : listDoctors(query)));
};

export const getDoctorRequest: RequestHandler = async (request, response) => {
  const doctorId = readInput(objectId, request.params.doctorId, "Invalid doctor ID");
  response.json({ data: await getDoctor(doctorId) });
};
