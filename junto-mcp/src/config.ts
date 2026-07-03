const apiUrl = process.env.JUNTO_API_URL ?? "http://localhost:3080";
const apiKey = process.env.JUNTO_API_KEY ?? "";
const port = parseInt(process.env.PORT ?? "3081", 10);

export const config = { apiUrl, apiKey, port };

export async function juntoFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  return fetch(`${apiUrl.replace(/\/$/, "")}${path}`, {
    ...options,
    headers,
  });
}
