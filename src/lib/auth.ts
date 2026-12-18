import { z } from "zod";
export function normalizeUsername(value: string) {
  return value.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
export const strongPasswordSchema = z.string().min(10).max(256).regex(/[A-Za-z]/).regex(/[0-9]/);
