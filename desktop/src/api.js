// Authenticated client for the ResolveX API (device token in the header).
const { getSettings, getToken, setToken } = require("./store");

class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request(path, { method = "GET", json, form, timeoutMs = 60_000 } = {}) {
  const token = getToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json !== undefined) headers["content-type"] = "application/json";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(`${getSettings().apiUrl}${path}`, {
      method,
      headers,
      body: json !== undefined ? JSON.stringify(json) : form,
      signal: controller.signal,
    });
  } catch (error) {
    throw new ApiError(0, error.name === "AbortError" ? "ResolveX took too long to respond." : "Can't reach ResolveX. Check your connection.", "offline");
  } finally {
    clearTimeout(timer);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && data.code === "device_revoked") setToken(null);
    throw new ApiError(response.status, data.error || `Request failed (${response.status}).`, data.code);
  }
  return data;
}

module.exports = { request, ApiError };
