"use client";

import { useQuery, type QueryClient } from "@tanstack/react-query";

export const recordKeys = {
  doctors: ["records", "doctors", "list"] as const,
  doctorOptions: ["records", "doctors", "options"] as const,
  doctor: (id: string) => ["records", "doctors", id, "detail"] as const,
  doctorPatients: (id: string) => ["records", "doctors", id, "patients"] as const,
  patients: ["records", "patients", "list"] as const,
  dashboard: ["dashboard"] as const,
};

export function useRecordList<T>(prefix: readonly string[], query: URLSearchParams, load: (query: URLSearchParams, signal: AbortSignal) => Promise<T>) {
  const filter = new URLSearchParams(query);
  const page = filter.get("page") ?? "1";
  filter.delete("page");
  if (!filter.has("limit")) filter.set("limit", "10");
  filter.sort();

  const scope = [...prefix, "createdAt:desc,_id:desc", filter.toString()];
  return useQuery({
    queryKey: [...scope, page],
    queryFn: ({ signal }) => load(query, signal),
    placeholderData: (previous, previousQuery) => scope.every((part, index) => previousQuery?.queryKey[index] === part) ? previous : undefined,
  });
}

export function refreshDoctors(client: QueryClient) {
  void refreshQueries(client, [recordKeys.doctors, recordKeys.doctorOptions, recordKeys.dashboard]);
}

export function refreshPatients(client: QueryClient, doctorId: string, countChanged = true) {
  const lists = [recordKeys.patients, recordKeys.doctorPatients(doctorId), recordKeys.dashboard];
  void refreshQueries(client, countChanged ? [...lists, recordKeys.doctors, recordKeys.doctor(doctorId)] : lists);
}

async function refreshQueries(client: QueryClient, keys: readonly (readonly string[])[]) {
  await Promise.all(keys.map((queryKey) => client.cancelQueries({ queryKey })));
  await Promise.all(keys.map((queryKey) => client.invalidateQueries({ queryKey })));
}
