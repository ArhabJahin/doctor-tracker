import { createHash } from "node:crypto";
import { trusted, Types } from "mongoose";

import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { readDatabaseEnv } from "../config/env.js";
import { Doctor } from "../features/doctors/doctor.model.js";
import { Patient } from "../features/patients/patient.model.js";
import { shiftUtcDays, utcDateKey, utcMidnight } from "../lib/utc-date.js";

const doctorNames = [
  "Leena Aster", "Noah Everly", "Sofia Lark", "Amir Vale", "Ava Linwood",
  "Mia Calder", "Theo Hartwell", "Ravi Mercer", "Emma Delmar", "Layla Benton",
  "Priya Westlake", "Owen Bellamy", "Nadia Ashford", "Isabel Quinn", "Ethan Reed",
  "Maya Hollis", "Leo Marlow", "Sara Linden", "Hana Greer", "Jonah Kline",
];
const hospitals = [
  "Alderbrook Medical Center", "Brightwater General Hospital", "Cedarline Community Hospital",
  "Harborwell Medical Center", "Willowgate Regional Hospital",
];
const specialties = [
  { name: "Cardiology", conditions: ["Hypertension", "Atrial fibrillation"] },
  { name: "Family Medicine", conditions: ["Hypertension", "Seasonal allergies", "Type 2 diabetes"] },
  { name: "Pulmonology", conditions: ["Asthma", "Chronic bronchitis"] },
  { name: "Neurology", conditions: ["Migraine", "Peripheral neuropathy"] },
  { name: "Dermatology", conditions: ["Eczema", "Psoriasis"] },
  { name: "Endocrinology", conditions: ["Type 2 diabetes", "Hypothyroidism"] },
  { name: "Orthopedics", conditions: ["Osteoarthritis", "Shoulder tendinitis"] },
  { name: "Gastroenterology", conditions: ["Acid reflux", "Irritable bowel syndrome"] },
];
const givenNames = [
  "Avery", "Lina", "Jordan", "Samira", "Micah", "Elena", "Milo", "Mina", "Ari", "Nora",
  "Ellis", "Isha", "Keira", "Rohan", "Dara", "Zane", "Talia", "Omar", "Rhea", "Aidan",
];
const families = ["Oakley", "Seabrook", "Rowan", "Linden", "Fairmont"];
const genders = ["female", "male", "non-binary", "undisclosed", "other"] as const;
const dayWeights = [0, 1, 2, 4, 5, 6, 7, 8, 10, 12, 13, 15, 18, 20, 22, 24, 26];

function fixtureId(collection: "doctor" | "patient", index: number) {
  const bytes = createHash("sha256").update(`doctor-tracker-demo-v1:${collection}:${index}`).digest().subarray(0, 12);
  return new Types.ObjectId(bytes);
}

function cycle<T>(rows: readonly T[], index: number) {
  const row = rows[index % rows.length];
  if (row === undefined) throw new Error("Demo fixture data is incomplete.");
  return row;
}

function missing<T extends { _id: Types.ObjectId }>(rows: T[], existing: { _id: Types.ObjectId }[]) {
  const present = new Set(existing.map(({ _id }) => _id.toHexString()));
  return rows.filter(({ _id }) => !present.has(_id.toHexString()));
}

async function seedDemo() {
  if (process.env.NODE_ENV !== "development" || process.env.ENABLE_DEMO_SEED !== "true") {
    throw new Error("Demo seeding requires NODE_ENV=development and ENABLE_DEMO_SEED=true.");
  }

  const { MONGODB_URI } = readDatabaseEnv();
  if (!/^mongodb:\/\/(?:127\.0\.0\.1|localhost)(?::\d{1,5})?\/doctor_tracker_demo$/u.test(MONGODB_URI)) {
    throw new Error("Use the dedicated doctor_tracker_demo database on a local MongoDB instance.");
  }

  const today = utcMidnight(utcDateKey(new Date()));
  const doctors = doctorNames.map((name, index) => {
    const createdAt = shiftUtcDays(today, -(index * 2 % 29));
    return {
      _id: fixtureId("doctor", index),
      name: `Dr. ${name}`,
      specialization: cycle(specialties, index).name,
      hospital: cycle(hospitals, index),
      phone: `+120255501${String(index).padStart(2, "0")}`,
      email: `${name.toLowerCase().replaceAll(" ", ".")}@doctor-tracker.example`,
      createdAt,
      updatedAt: createdAt,
    };
  });
  const patients = Array.from({ length: 100 }, (_, index) => {
    const doctorIndex = index < doctors.length ? index : (index * 7 + Math.floor(index / 9)) % doctors.length;
    const doctor = cycle(doctors, doctorIndex);
    const { conditions } = cycle(specialties, doctorIndex);
    const targetDate = shiftUtcDays(today, -cycle(dayWeights, index * 13 + Math.floor(index / 6)));
    const registrationDay = targetDate < doctor.createdAt ? doctor.createdAt : targetDate;
    const createdAt = new Date(registrationDay.getTime() + index * 1000);
    return {
      _id: fixtureId("patient", index),
      name: `${cycle(givenNames, index)} ${cycle(families, Math.floor(index / givenNames.length))}`,
      age: 19 + (index * 13 % 66),
      gender: cycle(genders, index),
      phone: `+131255501${String(index).padStart(2, "0")}`,
      condition: cycle(conditions, Math.floor(index / doctors.length)),
      doctorId: doctor._id,
      createdAt,
      updatedAt: createdAt,
    };
  });

  await connectDatabase(MONGODB_URI);
  const [existingDoctors, existingPatients] = await Promise.all([
    Doctor.find({ _id: trusted({ $in: doctors.map(({ _id }) => _id) }) }).select("_id").lean(),
    Patient.find({ _id: trusted({ $in: patients.map(({ _id }) => _id) }) }).select("_id").lean(),
  ]);
  const newDoctors = missing(doctors, existingDoctors);
  const newPatients = missing(patients, existingPatients);
  if (newDoctors.length) await Doctor.insertMany(newDoctors);
  if (newPatients.length) await Patient.insertMany(newPatients);
  console.info(`Demo ready. Inserted ${newDoctors.length} doctor records and ${newPatients.length} patient records.`);
}

try {
  await seedDemo();
} catch (error) {
  const message = error instanceof Error && error.constructor === Error ? error.message : "Check the demo database and indexes";
  console.error(`Demo seeding failed. ${message}`);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
