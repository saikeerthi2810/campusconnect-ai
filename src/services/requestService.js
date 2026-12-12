import { INITIAL_DEMO_REQUESTS } from '../data/demoRequests';

const REQUESTS_KEY = 'cc_requests_v1';

export const REQUEST_STATUSES = [
  'Request submitted',
  'Coordinator reviewed',
  'Referral accepted',
  'Appointment pending',
  'Support received',
];

function loadRequests() {
  try {
    const raw = localStorage.getItem(REQUESTS_KEY);
    if (!raw) {
      localStorage.setItem(REQUESTS_KEY, JSON.stringify(INITIAL_DEMO_REQUESTS));
      return [...INITIAL_DEMO_REQUESTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_DEMO_REQUESTS];
  } catch {
    return [...INITIAL_DEMO_REQUESTS];
  }
}

function saveRequests(requests) {
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
  } catch {
    // ignore quota errors in demo
  }
  return requests;
}

export function getAllRequests() {
  return loadRequests();
}

export function getRequestsForStudent(studentId) {
  return loadRequests().filter((req) => req.studentId === studentId);
}

export function getRequestById(requestId) {
  return loadRequests().find((req) => req.id === requestId) || null;
}

export function generateRequestId() {
  const randomDigits = Math.floor(1100 + Math.random() * 8800);
  return `REQ-2026-${randomDigits}`;
}

export function createSupportRequest({
  studentId,
  studentName,
  primaryNeed,
  additionalNeeds = [],
  departmentId,
  lane = 'B',
  priority = 'Medium',
  preferredContact = 'Private written request',
  consentedSummary = '',
  consentedFields = ['studentName', 'primaryNeed', 'preferredContact'],
  appointmentId = null,
}) {
  const now = new Date().toISOString();
  const id = generateRequestId();

  const newRequest = {
    id,
    studentId,
    studentName: consentedFields.includes('studentName') ? studentName : 'Confidential Student',
    primaryNeed,
    additionalNeeds: consentedFields.includes('additionalContext') ? additionalNeeds : [],
    departmentId,
    recommendedDepartmentId: departmentId,
    lane,
    priority,
    status: appointmentId ? 'Appointment pending' : 'Request submitted',
    preferredContact: consentedFields.includes('preferredContact')
      ? preferredContact
      : 'Portal message only',
    createdAt: now,
    updatedAt: now,
    consentedSummary: consentedFields.includes('summary')
      ? consentedSummary
      : consentedSummary || 'Student shared limited summary under privacy controls.',
    consentedFields,
    handoffHistory: [
      {
        id: `HO-${Date.now()}`,
        type: 'initial_routing',
        originalDepartment: null,
        proposedDepartment: departmentId,
        reason: 'Routed via Student Support Passport with explicit consent.',
        status: 'submitted',
        studentApproval: 'approved',
        createdAt: now,
      },
    ],
    appointmentId,
    coordinatorNote: null,
    pendingTransfer: null,
  };

  const requests = loadRequests();
  const updated = [newRequest, ...requests];
  saveRequests(updated);
  return newRequest;
}

export function acceptSupportRequest(requestId, coordinatorNote = 'Accepted into department queue.') {
  const now = new Date().toISOString();
  const requests = loadRequests();
  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;
    const nextStatus = req.appointmentId ? 'Appointment pending' : 'Referral accepted';
    return {
      ...req,
      status: nextStatus,
      updatedAt: now,
      coordinatorNote,
      handoffHistory: [
        ...req.handoffHistory,
        {
          id: `HO-${Date.now()}`,
          type: 'coordinator_accepted',
          originalDepartment: req.departmentId,
          proposedDepartment: req.departmentId,
          reason: coordinatorNote,
          status: 'accepted',
          studentApproval: 'approved',
          createdAt: now,
        },
      ],
    };
  });
  saveRequests(updated);
  return updated.find((r) => r.id === requestId);
}

export function requestMoreInfoFromStudent(requestId, questionText) {
  const now = new Date().toISOString();
  const requests = loadRequests();
  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;
    return {
      ...req,
      status: 'Coordinator reviewed',
      updatedAt: now,
      coordinatorNote: `More information requested: ${questionText}`,
      infoRequested: {
        question: questionText,
        requestedAt: now,
        studentReply: null,
      },
      handoffHistory: [
        ...req.handoffHistory,
        {
          id: `HO-${Date.now()}`,
          type: 'info_requested',
          originalDepartment: req.departmentId,
          proposedDepartment: req.departmentId,
          reason: `Coordinator asked: "${questionText}"`,
          status: 'awaiting_student_reply',
          studentApproval: 'n/a',
          createdAt: now,
        },
      ],
    };
  });
  saveRequests(updated);
  return updated.find((r) => r.id === requestId);
}

export function submitStudentMoreInfoReply(requestId, replyText) {
  const now = new Date().toISOString();
  const requests = loadRequests();
  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;
    return {
      ...req,
      updatedAt: now,
      infoRequested: req.infoRequested
        ? { ...req.infoRequested, studentReply: replyText, repliedAt: now }
        : null,
      handoffHistory: [
        ...req.handoffHistory,
        {
          id: `HO-${Date.now()}`,
          type: 'student_replied',
          originalDepartment: req.departmentId,
          proposedDepartment: req.departmentId,
          reason: `Student provided requested clarification.`,
          status: 'updated',
          studentApproval: 'approved',
          createdAt: now,
        },
      ],
    };
  });
  saveRequests(updated);
  return updated.find((r) => r.id === requestId);
}

export function proposeDepartmentTransfer(
  requestId,
  { originalDepartment, proposedDepartment, reason }
) {
  const now = new Date().toISOString();
  const requests = loadRequests();
  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;
    const transferRecord = {
      id: `HO-${Date.now()}`,
      type: 'transfer_proposed',
      originalDepartment,
      proposedDepartment,
      reason,
      status: 'pending_student_approval',
      studentApproval: 'pending',
      createdAt: now,
    };
    return {
      ...req,
      status: 'Awaiting transfer approval',
      updatedAt: now,
      coordinatorNote: reason,
      pendingTransfer: {
        originalDepartment,
        proposedDepartment,
        reason,
        proposedAt: now,
      },
      handoffHistory: [...req.handoffHistory, transferRecord],
    };
  });
  saveRequests(updated);
  return updated.find((r) => r.id === requestId);
}

export function approveDepartmentTransfer(requestId) {
  const now = new Date().toISOString();
  const requests = loadRequests();
  const updated = requests.map((req) => {
    if (req.id !== requestId || !req.pendingTransfer) return req;
    const { originalDepartment, proposedDepartment, reason } = req.pendingTransfer;

    const updatedHistory = req.handoffHistory.map((h) =>
      h.type === 'transfer_proposed' && h.studentApproval === 'pending'
        ? { ...h, studentApproval: 'approved', status: 'completed' }
        : h
    );

    updatedHistory.push({
      id: `HO-${Date.now()}`,
      type: 'transfer_completed',
      originalDepartment,
      proposedDepartment,
      reason: `Student approved warm handoff: ${reason}`,
      status: 'completed',
      studentApproval: 'approved',
      createdAt: now,
    });

    return {
      ...req,
      departmentId: proposedDepartment,
      status: 'Referral accepted',
      updatedAt: now,
      pendingTransfer: null,
      coordinatorNote: `Warm handoff approved by student to ${proposedDepartment}.`,
      handoffHistory: updatedHistory,
    };
  });
  saveRequests(updated);
  return updated.find((r) => r.id === requestId);
}

export function declineTransferForHumanSupport(requestId) {
  const now = new Date().toISOString();
  const requests = loadRequests();
  const updated = requests.map((req) => {
    if (req.id !== requestId || !req.pendingTransfer) return req;
    const { originalDepartment, proposedDepartment } = req.pendingTransfer;

    const updatedHistory = req.handoffHistory.map((h) =>
      h.type === 'transfer_proposed' && h.studentApproval === 'pending'
        ? { ...h, studentApproval: 'declined_requested_human', status: 'navigator_escalated' }
        : h
    );

    updatedHistory.push({
      id: `HO-${Date.now()}`,
      type: 'navigator_requested',
      originalDepartment,
      proposedDepartment,
      reason: 'Student preferred to speak with a Support Navigator before transferring.',
      status: 'navigator_escalated',
      studentApproval: 'declined',
      createdAt: now,
    });

    return {
      ...req,
      status: 'Coordinator reviewed',
      updatedAt: now,
      pendingTransfer: null,
      coordinatorNote: 'Student requested a human Support Navigator conversation before transfer.',
      handoffHistory: updatedHistory,
    };
  });
  saveRequests(updated);
  return updated.find((r) => r.id === requestId);
}

export function updateRequestStatus(requestId, status, coordinatorNote = null) {
  const now = new Date().toISOString();
  const requests = loadRequests();
  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;
    return {
      ...req,
      status,
      updatedAt: now,
      coordinatorNote: coordinatorNote !== null ? coordinatorNote : req.coordinatorNote,
    };
  });
  saveRequests(updated);
  return updated.find((r) => r.id === requestId);
}

export function resetRequestsToDemo() {
  saveRequests([...INITIAL_DEMO_REQUESTS]);
  return [...INITIAL_DEMO_REQUESTS];
}
