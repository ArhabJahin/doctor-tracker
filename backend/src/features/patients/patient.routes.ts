import { Router } from "express";

import { rejectQuery } from "../../lib/request-validation.js";
import { deletePatientRequest, getPatientRequest, listPatientsRequest, updatePatientRequest } from "./patient.controller.js";

export const patientRouter = Router();

patientRouter.get("/", listPatientsRequest);
patientRouter.get("/:patientId", rejectQuery, getPatientRequest);
patientRouter.patch("/:patientId", rejectQuery, updatePatientRequest);
patientRouter.delete("/:patientId", rejectQuery, deletePatientRequest);
