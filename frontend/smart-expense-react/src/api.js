const API_BASE = (process.env.REACT_APP_API_BASE_URL?.trim() || "http://localhost:5000").replace(
  /\/$/,
  ""
);

async function requestJson(path, { method = "GET", body, headers } = {}) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller != null ? setTimeout(() => controller.abort(), 15000) : null;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      signal: controller?.signal,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : null),
        ...(headers || null)
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (e) {
    const err = new Error(
      e?.name === "AbortError"
        ? "Request timed out. Check your connection and try again."
        : "Network error. Please try again."
    );
    err.cause = e;
    throw err;
  } finally {
    if (timeoutId != null) clearTimeout(timeoutId);
  }

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await res.json().catch(() => null) : await res.text().catch(() => "");

  if (!res.ok) {
    const message =
      payload && typeof payload === "object"
        ? payload.message || payload.error || payload.msg || res.statusText
        : res.statusText;
    const err = new Error(message || "Request failed");
    err.status = res.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

export const api = {
  get: (path) => requestJson(path),
  post: (path, body) => requestJson(path, { method: "POST", body }),
  del: (path) => requestJson(path, { method: "DELETE" })
};
