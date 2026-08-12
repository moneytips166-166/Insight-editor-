// ------------------------------------------------------------------
// Minimal Firebase REST client (Firestore + Identity Toolkit).
// No SDK dependency — keeps the bundle tiny.
// Enable with VITE_BACKEND=firebase in .env
//
// NOTE (PRD 10.1): Firestore writes are gated by security rules.
// For full app writes to work, the rules for /users, /posts must allow
// the activating request. See README -> "Going live with Firebase".
// ------------------------------------------------------------------

const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || "";
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY || "";

const FS = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
const IAM = `https://identitytoolkit.googleapis.com/v1`;

// ---------- field <-> JS conversion ----------

export type FirestoreField = Record<string, unknown>;

function encodeValue(v: unknown): Record<string, unknown> {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "string") return { stringValue: v };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") {
    return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  }
  if (Array.isArray(v)) {
    return { arrayValue: { values: v.map(encodeValue) } };
  }
  if (typeof v === "object") {
    const fields: FirestoreField = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (val !== undefined) fields[k] = encodeValue(val);
    }
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

export function encodeDoc(data: Record<string, unknown>): { fields: FirestoreField } {
  const fields: FirestoreField = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) fields[k] = encodeValue(v);
  }
  return { fields };
}

function decodeValue(field: FirestoreField): unknown {
  if ("stringValue" in field) return field.stringValue;
  if ("integerValue" in field) return Number(field.integerValue);
  if ("doubleValue" in field) return field.doubleValue;
  if ("booleanValue" in field) return field.booleanValue;
  if ("nullValue" in field) return null;
  if ("timestampValue" in field) {
    const t = field.timestampValue as string;
    return new Date(t).getTime();
  }
  if ("arrayValue" in field) {
    const arr = (field.arrayValue as { values?: FirestoreField[] }).values ?? [];
    return arr.map(decodeValue);
  }
  if ("mapValue" in field) {
    const f = (field.mapValue as { fields?: FirestoreField }).fields ?? {};
    return decodeDoc(f);
  }
  return null;
}

export function decodeDoc(fields: FirestoreField): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) out[k] = decodeValue(v as FirestoreField);
  return out;
}

const nameToId = (name: string) => {
  const parts = name.split("/");
  return parts[parts.length - 1];
};

// ---------- HTTP helpers ----------

async function request(url: string, init: RequestInit = {}): Promise<Record<string, unknown>> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      (body as { error?: { message?: string } }).error?.message ?? `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return body as Record<string, unknown>;
}

// ---------- Firestore operations ----------

export async function fsGet(collectionPath: string, docId: string): Promise<Record<string, unknown> | null> {
  const url = `${FS}/${collectionPath}/${encodeURIComponent(docId)}`;
  try {
    const doc = await request(url);
    const fields = (doc as { fields?: FirestoreField }).fields;
    return fields ? { id: docId, ...decodeDoc(fields) } : null;
  } catch (e) {
    if (e instanceof Error && e.message.includes("NOT_FOUND")) return null;
    throw e;
  }
}

export async function fsList(collectionPath: string): Promise<Record<string, unknown>[]> {
  const url = `${FS}/${collectionPath}`;
  const body = await request(url);
  const docs = (body as { documents?: Array<{ name: string; fields: FirestoreField }> }).documents ?? [];
  return docs.map((d) => ({ id: nameToId(d.name), ...decodeDoc(d.fields) }));
}

export async function fsSet(collectionPath: string, docId: string, data: Record<string, unknown>): Promise<void> {
  const url = `${FS}/${collectionPath}/${encodeURIComponent(docId)}?documentId=${encodeURIComponent(docId)}`;
  await request(url, { method: "PATCH", body: JSON.stringify(encodeDoc(data)) });
}

export async function fsUpdate(collectionPath: string, docId: string, patch: Record<string, unknown>): Promise<void> {
  const url = `${FS}/${collectionPath}/${encodeURIComponent(docId)}?updateMask.fieldPaths=${Object.keys(patch).join("&updateMask.fieldPaths=")}`;
  await request(url, { method: "PATCH", body: JSON.stringify(encodeDoc(patch)) });
}

export async function fsDelete(collectionPath: string, docId: string): Promise<void> {
  const url = `${FS}/${collectionPath}/${encodeURIComponent(docId)}`;
  await request(url, { method: "DELETE" });
}

export async function fsWhere(
  collectionPath: string,
  fieldPath: string,
  op: "EQUAL" | "IN" | "GREATER_THAN_OR_EQUAL",
  value: unknown
): Promise<Record<string, unknown>[]> {
  const url = `${FS}:runQuery`;
  const structuredQuery: Record<string, unknown> = {
    from: [{ collectionId: collectionPath }],
    where: {
      fieldFilter: { field: { fieldPath }, op, value: encodeValue(value) },
    },
    limit: 100,
  };
  const body = await request(url, { method: "POST", body: JSON.stringify({ structuredQuery }) });
  const results = (body as unknown as Array<{ document?: { name: string; fields: FirestoreField } }>) ?? [];
  return results
    .filter((r) => r.document)
    .map((r) => ({ id: nameToId(r.document!.name), ...decodeDoc(r.document!.fields) }));
}

// ---------- Firebase Auth (admin login) ----------

export async function signInWithPassword(email: string, password: string): Promise<string> {
  const url = `${IAM}/accounts:signInWithPassword?key=${apiKey}`;
  const body = await request(url, {
    method: "POST",
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  return (body as { idToken: string }).idToken;
}
