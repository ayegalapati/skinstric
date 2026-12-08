const PHASE_ONE_URL =
  "https://us-central1-api-skinstric-ai.cloudfunctions.net/skinstricPhaseOne";

// Phase 1: send { name, location } and return the API's JSON response.
export async function submitPhaseOne({ name, location }) {
  const res = await fetch(PHASE_ONE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, location }),
  });

  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return res.json();
}

// localStorage helpers (wrapped in try/catch so private browsing can't crash the app)
export function saveUser(data) {
  try {
    const current = JSON.parse(localStorage.getItem("skinstricUser") || "{}");
    localStorage.setItem("skinstricUser", JSON.stringify({ ...current, ...data }));
  } catch {
    /* ignore storage errors */
  }
}

export function loadUser() {
  try {
    return JSON.parse(localStorage.getItem("skinstricUser") || "{}");
  } catch {
    return {};
  }
}