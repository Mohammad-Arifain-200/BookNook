import { dispatchLocalRequest, getSavedSessionToken } from './localStore';

let memoryToken: string | null = getSavedSessionToken();

export function getMemoryToken(): string | null {
  return memoryToken || getSavedSessionToken();
}

export function setMemoryToken(token: string | null): void {
  memoryToken = token;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  return dispatchLocalRequest<T>(path, options);
}

export function getDaysRemaining(returnDateIso: string): number {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(returnDateIso);
  const targetStart = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  return Math.round((targetStart - todayStart) / 86400000);
}
