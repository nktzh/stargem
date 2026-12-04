import type { StargemApi } from "@shared/types";

declare global {
  interface Window {
    stargem: StargemApi;
  }
}

export const api: StargemApi = window.stargem;

export function errorText(e: unknown): string {
  if (e && typeof e === "object" && "message" in e) {
    return String((e as Error).message).replace(/^Error invoking remote method '[^']+': /, "");
  }
  return String(e);
}

export function errorCode(e: unknown): string | undefined {
  return e && typeof e === "object" && "code" in e ? String((e as { code: string }).code) : undefined;
}
