import { genders } from "./record-validation";

export type FilterField = {
  name: string;
  label: string;
} & ({ type: "text"; maxLength: number } | { type: "date" | "doctor" } | { type: "select"; options: readonly { value: string; label: string }[] });

const dateFilters: readonly FilterField[] = [
  { name: "dateFrom", label: "Created from", type: "date" },
  { name: "dateTo", label: "Created through", type: "date" },
];

export const doctorFilters: readonly FilterField[] = [
  { name: "specialization", label: "Specialization", type: "text", maxLength: 120 },
  { name: "hospital", label: "Hospital", type: "text", maxLength: 160 },
  ...dateFilters,
];

export const patientFilters: readonly FilterField[] = [
  { name: "condition", label: "Condition", type: "text", maxLength: 160 },
  { name: "doctorId", label: "Assigned doctor", type: "doctor" },
  { name: "gender", label: "Gender", type: "select", options: genders.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) })) },
  ...dateFilters,
];

export function getDirectoryQuery(params: URLSearchParams, filters: readonly FilterField[]) {
  const query = new URLSearchParams();
  for (const key of ["q", "page", "limit", ...filters.map(({ name }) => name)]) {
    const value = params.get(key)?.trim();
    if (value) query.set(key, value);
  }
  return query;
}
