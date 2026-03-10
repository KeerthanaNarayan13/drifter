const API = '/api';

// ── Travels ───────────────────────────────────────────────────
export async function fetchTravels() {
  const res = await fetch(`${API}/travels`);
  return res.json();
}

export async function upsertTravel(travel) {
  await fetch(`${API}/travels`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(travel),
  });
}

export async function deleteTravel(id) {
  await fetch(`${API}/travels/${id}`, { method: 'DELETE' });
}

// ── Bucket list ───────────────────────────────────────────────
export async function fetchBucket() {
  const res = await fetch(`${API}/bucket`);
  return res.json();
}

export async function upsertBucketItem(item) {
  await fetch(`${API}/bucket`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
}

export async function deleteBucketItem(id) {
  await fetch(`${API}/bucket/${id}`, { method: 'DELETE' });
}

// ── Settings ──────────────────────────────────────────────────
export async function fetchSetting(key) {
  const res = await fetch(`${API}/settings/${key}`);
  return res.json();
}

export async function saveSetting(key, value) {
  await fetch(`${API}/settings/${key}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
  });
}
