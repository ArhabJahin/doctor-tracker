"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { getDirectoryQuery, type FilterField } from "./directory-query";

function urlFor(path: string, query: URLSearchParams) {
  return query.size ? `${path}?${query}` : path;
}

function updateLocation(path: string, changes: Record<string, string>, replace = false) {
  const query = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(changes)) {
    if (value) query.set(key, value);
    else query.delete(key);
  }

  const url = urlFor(path, query);
  if (url !== window.location.pathname + window.location.search) {
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }
}

export function useDirectory(path: string, filters: readonly FilterField[], privateSearch = false) {
  const params = useSearchParams();
  const [privateTerm, setPrivateTerm] = useState(() => privateSearch ? params.get("q") ?? "" : "");
  const query = getDirectoryQuery(params, filters);

  useEffect(() => {
    if (privateSearch && params.has("q")) updateLocation(path, { q: "" }, true);
  }, [params, path, privateSearch]);

  if (privateSearch) {
    query.delete("q");
    if (privateTerm) query.set("q", privateTerm);
  }

  const search = useCallback((value: string) => {
    if (privateSearch) setPrivateTerm(value);
    updateLocation(path, { q: privateSearch ? "" : value, page: "" }, true);
  }, [path, privateSearch]);

  function applyFilters(values: Record<string, string>) {
    updateLocation(path, { ...values, page: "" });
  }

  function clearFilters() {
    applyFilters(Object.fromEntries(filters.map(({ name }) => [name, ""])));
  }

  function clearSearchAndFilters() {
    setPrivateTerm("");
    applyFilters({ ...Object.fromEntries(filters.map(({ name }) => [name, ""])), q: "" });
  }

  function pageHref(page: number) {
    const next = new URLSearchParams(params);
    if (privateSearch) next.delete("q");
    if (page === 1) next.delete("page");
    else next.set("page", String(page));
    return urlFor(path, next);
  }

  const setPage = useCallback((page: number, replace = false) => {
    updateLocation(path, { page: page === 1 ? "" : String(page) }, replace);
  }, [path]);

  return { query, search, applyFilters, clearFilters, clearSearchAndFilters, pageHref, setPage };
}
