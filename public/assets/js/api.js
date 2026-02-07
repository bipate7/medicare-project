export function getToken() {
  return localStorage.getItem("medicare_token");
}

export function setToken(token) {
  localStorage.setItem("medicare_token", token);
}

export function clearToken() {
  localStorage.removeItem("medicare_token");
}

export async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");

  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(path, { ...options, headers });
  const contentType = res.headers.get("content-type") || "";

  if (res.status === 204) return { ok: true, data: null };

  const data = contentType.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) {
    const message = typeof data === "object" && data && "error" in data ? data.error : "Request failed";
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return { ok: true, data };
}

