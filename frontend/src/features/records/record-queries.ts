"use client";

import { useQuery, type QueryClient } from "@tanstack/react-query";

import type { Listing } from "./records-api";

export const recordKeys = {
  doctors: ["records", "doctors", "list"] as const,
  doctor: (id: string) => ["records", "doctors", id, "detail"] as const,
  doctorPatients: (id: string) => ["records", "doctors", id, "patients"] as const,
  patients: ["records", "patients", "list"] as const,
  dashboard: ["dashboard", "record-totals"] as const,
};

export function useRecordList<T>(prefix: readonly string[], query: URLSearchParams, load: (query: URLSearchParams, signal: AbortSignal) => Promise<Listing<T>>) {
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
  void refreshQueries(client, [recordKeys.doctors, recordKeys.dashboard]);
}

export function refreshPatients(client: QueryClient, doctorId: string) {
  void refreshQueries(client, [recordKeys.doctors, recordKeys.dashboard, recordKeys.doctor(doctorId), recordKeys.doctorPatients(doctorId), recordKeys.patients]);
}

async function refreshQueries(client: QueryClient, keys: readonly (readonly string[])[]) {
  await Promise.all(keys.map((queryKey) => client.cancelQueries({ queryKey })));
  await Promise.all(keys.map((queryKey) => client.invalidateQueries({ queryKey })));
}
