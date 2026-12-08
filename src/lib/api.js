const PHASE_ONE_URL =
  "https://us-central1-api-skinstric-ai.cloudfunctions.net/skinstricPhaseOne";
const PHASE_TWO_URL =
  "https://us-central1-api-skinstric-ai.cloudfunctions.net/skinstricPhaseTwo";

async function postJson(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return res.json();
}

// Phase 1: send { name, location } and return the API's JSON response.
export function submitPhaseOne({ name, location }) {
  return postJson(PHASE_ONE_URL, { name, location });
}

// Phase 2 & 3: send a Base64 image (no "data:image/...;base64," prefix).
// Returns the `data` object: { race: {...}, age: {...}, gender: {...} }
export async function submitPhaseTwo(base64) {
  const json = await postJson(PHASE_TWO_URL, { image: base64 });
  if (!json?.data) {
    throw new Error(json?.message || "Unexpected response from the analysis API");
  }
  return json.data;
}

// ---- localStorage helpers (try/catch so private browsing can't crash the app) ----

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore storage errors (e.g. quota or private mode) */
  }
}

export function saveUser(data) {
  write("skinstricUser", { ...(read("skinstricUser") || {}), ...data });
}

export function loadUser() {
  return read("skinstricUser") || {};
}

// The raw AI predictions from the Phase 2 API
export function saveAnalysis(data) {
  write("skinstricAnalysis", data);
}

export function loadAnalysis() {
  return read("skinstricAnalysis");
}

// The user's confirmed answers, e.g. { race: "south asian", age: "20-29", gender: "female" }
export function saveConfirmed(data) {
  write("skinstricConfirmed", data);
}

export function loadConfirmed() {
  return read("skinstricConfirmed");
}