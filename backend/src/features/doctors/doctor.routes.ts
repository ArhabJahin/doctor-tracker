import { Router } from "express";

import { rejectQuery } from "../../lib/request-validation.js";
import { addPatientRequest, deleteDoctorPatientRequest, listDoctorPatientsRequest } from "../patients/patient.controller.js";
import { createDoctorRequest, getDoctorRequest, listDoctorsRequest } from "./doctor.controller.js";

export const doctorRouter = Router();

doctorRouter.post("/", rejectQuery, createDoctorRequest);
doctorRouter.get("/", listDoctorsRequest);
doctorRouter.get("/:doctorId", rejectQuery, getDoctorRequest);
doctorRouter.get("/:doctorId/patients", listDoctorPatientsRequest);
doctorRouter.post("/:doctorId/patients", rejectQuery, addPatientRequest);
doctorRouter.delete("/:doctorId/patients/:patientId", rejectQuery, deleteDoctorPatientRequest);
