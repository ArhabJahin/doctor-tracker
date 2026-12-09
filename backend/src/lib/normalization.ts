export function normalizeText(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/gu, " ");
}

export function normalizeSearchKey(value: string) {
  return normalizeText(value).toLowerCase();
}

export function normalizePhone(value: string) {
  return value.normalize("NFKC").trim().replace(/[\s().-]/gu, "");
}

export const phonePattern = /^\+?[0-9]{7,20}$/u;
export const emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u;
