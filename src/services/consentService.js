const CONSENTS_KEY = 'cc_consents_v1';

const INITIAL_CONSENTS = [
  {
    requestId: 'REQ-2026-1042',
    approvedFields: ['studentName', 'primaryNeed', 'additionalContext', 'preferredContact', 'summary'],
    receivingDepartment: 'financial',
    approvedAt: '2026-12-12T10:15:00.000Z',
    expiresAt: '2027-01-12T10:15:00.000Z',
  },
  {
    requestId: 'REQ-2026-1038',
    approvedFields: ['studentName', 'primaryNeed', 'preferredContact', 'summary'],
    receivingDepartment: 'academic',
    approvedAt: '2026-12-08T14:20:00.000Z',
    expiresAt: '2027-01-08T14:20:00.000Z',
  },
];

function loadConsents() {
  try {
    const raw = localStorage.getItem(CONSENTS_KEY);
    if (!raw) {
      localStorage.setItem(CONSENTS_KEY, JSON.stringify(INITIAL_CONSENTS));
      return [...INITIAL_CONSENTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_CONSENTS];
  } catch {
    return [...INITIAL_CONSENTS];
  }
}

function saveConsents(consents) {
  try {
    localStorage.setItem(CONSENTS_KEY, JSON.stringify(consents));
  } catch {
    // ignore
  }
}

export function getAllConsents() {
  return loadConsents();
}

export function getConsentForRequest(requestId) {
  return loadConsents().find((c) => c.requestId === requestId) || null;
}

export function saveConsentRecord({ requestId, approvedFields, receivingDepartment }) {
  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const record = {
    requestId,
    approvedFields,
    receivingDepartment,
    approvedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };

  const all = loadConsents().filter((c) => c.requestId !== requestId);
  const updated = [record, ...all];
  saveConsents(updated);
  return record;
}

export function updateConsentDepartment(requestId, newDepartment) {
  const all = loadConsents();
  const updated = all.map((c) =>
    c.requestId === requestId
      ? { ...c, receivingDepartment: newDepartment, approvedAt: new Date().toISOString() }
      : c
  );
  saveConsents(updated);
}

export function resetConsentsToDemo() {
  saveConsents([...INITIAL_CONSENTS]);
  return [...INITIAL_CONSENTS];
}
