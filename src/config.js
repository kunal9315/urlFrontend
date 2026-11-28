export const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:8800";

export async function parseJsonResponse(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      `Unexpected server response (HTTP ${res.status}). Make sure the latest backend server is running.`
    );
  }
}
