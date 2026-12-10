import type { PipelineStage } from "mongoose";

import { newestFirst } from "../../lib/list-query.js";
import { shiftUtcDays, utcDateKey } from "../../lib/utc-date.js";
import { Doctor } from "../doctors/doctor.model.js";
import { Patient } from "../patients/patient.model.js";
import type { AnalyticsRange } from "./dashboard.validation.js";

const topDoctorLimit = 8;
const conditionLimit = 6;
const recentLimit = 6;

type DailyCount = { date: string; count: number };
type TopDoctor = { doctorId: string; name: string | null; count: number };
type ConditionCount = { condition: string; count: number; isRemainder?: true };
type ConditionFacet = { leading: ConditionCount[]; totals: { count: number }[] };
type RecentPatient = { id: string; name: string; doctorName: string | null; createdAt: Date };

function dailyPipeline(match: PipelineStage.Match): PipelineStage[] {
  return [
    match,
    { $group: { _id: { $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone: "UTC" } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: "$_id", count: 1 } },
  ];
}

function doctorNameLookup(localField: string): PipelineStage.Lookup {
  return { $lookup: {
    from: Doctor.collection.name,
    localField,
    foreignField: "_id",
    pipeline: [{ $project: { _id: 0, name: 1 } }],
    as: "doctor",
  } };
}

function topDoctorPipeline(match: PipelineStage.Match): PipelineStage[] {
  return [
    match,
    { $group: { _id: "$doctorId", count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: topDoctorLimit },
    doctorNameLookup("_id"),
    { $project: { _id: 0, doctorId: { $toString: "$_id" }, name: { $ifNull: [{ $first: "$doctor.name" }, null] }, count: 1 } },
  ];
}

function conditionPipeline(match: PipelineStage.Match): PipelineStage[] {
  return [
    match,
    { $group: { _id: { $ifNull: ["$conditionKey", "$condition"] }, condition: { $min: "$condition" }, count: { $sum: 1 } } },
    { $facet: {
      leading: [
        { $sort: { count: -1, _id: 1 } },
        { $limit: conditionLimit },
        { $project: { _id: 0, condition: { $ifNull: ["$condition", "Unspecified"] }, count: 1 } },
      ],
      totals: [{ $group: { _id: null, count: { $sum: "$count" } } }],
    } },
  ];
}

function recentPatientPipeline(match: PipelineStage.Match): PipelineStage[] {
  return [
    match,
    { $sort: newestFirst },
    { $limit: recentLimit },
    doctorNameLookup("doctorId"),
    { $project: { _id: 0, id: { $toString: "$_id" }, name: 1, doctorName: { $ifNull: [{ $first: "$doctor.name" }, null] }, createdAt: 1 } },
  ];
}

function total(rows: readonly { count: number }[]) {
  return rows.reduce((sum, row) => sum + row.count, 0);
}

export async function getDashboardAnalytics(range: AnalyticsRange) {
  const match = { $match: { createdAt: { $gte: range.start, $lt: range.endExclusive } } };

  const [totalDoctors, totalPatients, doctorDays, patientDays, topDoctors, conditionResults, recentPatients] = await Promise.all([
    Doctor.countDocuments({}).hint("_id_").exec(),
    Patient.countDocuments({}).hint("_id_").exec(),
    Doctor.aggregate<DailyCount>(dailyPipeline(match)).exec(),
    Patient.aggregate<DailyCount>(dailyPipeline(match)).exec(),
    Patient.aggregate<TopDoctor>(topDoctorPipeline(match)).exec(),
    Patient.aggregate<ConditionFacet>(conditionPipeline(match)).exec(),
    Patient.aggregate<RecentPatient>(recentPatientPipeline(match)).exec(),
  ]);

  const doctorCounts = new Map(doctorDays.map(({ date, count }) => [date, count]));
  const patientCounts = new Map(patientDays.map(({ date, count }) => [date, count]));
  const trends = Array.from({ length: range.days }, (_, offset) => {
    const date = utcDateKey(shiftUtcDays(range.start, offset));
    return { date, doctors: doctorCounts.get(date) ?? 0, patients: patientCounts.get(date) ?? 0 };
  });

  const conditions = conditionResults[0]?.leading ?? [];
  const remaining = (conditionResults[0]?.totals[0]?.count ?? 0) - total(conditions);
  if (remaining > 0) conditions.push({ condition: "All other conditions", count: remaining, isRemainder: true });

  return {
    allTime: { totalDoctors, totalPatients, averagePatientsPerDoctor: totalDoctors === 0 ? 0 : totalPatients / totalDoctors },
    period: { dateFrom: range.dateFrom, dateTo: range.dateTo, timezone: "UTC", newDoctors: total(doctorDays), newPatients: total(patientDays) },
    trends,
    topDoctors: { limit: topDoctorLimit, rows: topDoctors },
    conditions,
    recentPatients,
  };
}
