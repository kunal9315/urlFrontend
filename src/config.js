export const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL || "http://localhost:8800"
).replace(/\/+$/, "");

export function getAuthHeaders(extra = {}) {
  const headers = { ...extra };
  try {
    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // localStorage unavailable
  }
  return headers;
}

export function saveSession(data) {
  try {
    localStorage.setItem("isLogin", "true");
    localStorage.setItem("user", JSON.stringify(data.user));
    if (data.token) {
      localStorage.setItem("token", data.token);
    }
  } catch {
    // localStorage unavailable
  }
}

export function clearSession() {
  try {
    localStorage.removeItem("isLogin");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  } catch {
    // localStorage unavailable
  }
}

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
