import { API_URL } from "@/shared/config/env";

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (options.signal?.aborted) abort();
  options.signal?.addEventListener("abort", abort);
  const timeout = setTimeout(abort, 15000);
  try {
    const response = await fetch(API_URL + path, {
      ...options, signal: controller.signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", ...options.headers },
    });
    const data = response.status === 204 ? undefined : await response.json().catch(() => null);
    if (!response.ok) throw new ApiError(data?.message || "Não foi possível concluir a solicitação.", response.status);
    if (data === null) throw new ApiError("O servidor retornou uma resposta inválida.", response.status);
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Não foi possível conectar à API. Verifique o servidor e a conexão de rede.");
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener("abort", abort);
  }
}
