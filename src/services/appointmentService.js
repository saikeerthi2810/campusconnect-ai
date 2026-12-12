import { DEPARTMENT_BY_ID } from '../data/departments';
import {
  INITIAL_DEMO_APPOINTMENTS,
  INITIAL_DEMO_CONSULTATIONS,
} from '../data/demoRequests';

const APPOINTMENTS_KEY = 'cc_appointments_v1';
const CONSULTATIONS_KEY = 'cc_consultations_v1';
const WAITLIST_KEY = 'cc_waitlist_v1';

export const CONSULTATION_STATUSES = [
  'Requested',
  'Scheduled',
  'Confirmed',
  'In Progress',
  'Completed',
  'Reschedule Requested',
  'Cancelled',
  'Student Did Not Attend',
];

function loadAppointments() {
  try {
    const raw = localStorage.getItem(APPOINTMENTS_KEY);
    if (!raw) {
      localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(INITIAL_DEMO_APPOINTMENTS));
      return [...INITIAL_DEMO_APPOINTMENTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_DEMO_APPOINTMENTS];
  } catch {
    return [...INITIAL_DEMO_APPOINTMENTS];
  }
}

function saveAppointments(list) {
  try {
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function loadConsultations() {
  try {
    const raw = localStorage.getItem(CONSULTATIONS_KEY);
    if (!raw) {
      localStorage.setItem(
        CONSULTATIONS_KEY,
        JSON.stringify(INITIAL_DEMO_CONSULTATIONS)
      );
      return [...INITIAL_DEMO_CONSULTATIONS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_DEMO_CONSULTATIONS];
  } catch {
    return [...INITIAL_DEMO_CONSULTATIONS];
  }
}

function saveConsultations(list) {
  try {
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function getAllAppointments() {
  return loadAppointments();
}

export function getAppointmentsByDepartment(departmentId) {
  return loadAppointments().filter((a) => a.departmentId === departmentId);
}

export function getAppointmentById(appointmentId) {
  if (!appointmentId) return null;
  return loadAppointments().find((a) => a.id === appointmentId) || null;
}

export function bookDemoAppointment(appointmentId, { requestId = null, studentId = null } = {}) {
  const list = loadAppointments();
  const target = list.find((a) => a.id === appointmentId);
  if (!target) return { ok: false, error: 'Selected availability slot does not exist.' };
  if (
    target.bookingStatus === 'booked' &&
    target.bookedByRequestId &&
    target.bookedByRequestId !== requestId
  ) {
    return {
      ok: false,
      error: 'This simulated appointment slot is already booked by another request.',
    };
  }
  const updated = list.map((a) =>
    a.id === appointmentId
      ? {
          ...a,
          bookingStatus: 'booked',
          availability: 'Booked (Demo)',
          bookedByRequestId: requestId || a.bookedByRequestId,
          bookedByStudentId: studentId || a.bookedByStudentId,
        }
      : a
  );
  saveAppointments(updated);
  return { ok: true, slot: updated.find((a) => a.id === appointmentId) || null };
}

export function releaseAvailabilitySlot(slotId) {
  if (!slotId) return;
  const list = loadAppointments();
  const updated = list.map((a) =>
    a.id === slotId
      ? {
          ...a,
          bookingStatus: 'available',
          availability: 'Available (Released)',
          bookedByRequestId: null,
          bookedByStudentId: null,
        }
      : a
  );
  saveAppointments(updated);
}

export function createAvailabilitySlot({
  departmentId,
  assignedStaff,
  title,
  date,
  time24,
  duration = 30,
  format = 'Online or In-person',
}) {
  const [hh, mm] = String(time24 || '10:00').split(':');
  const hourNum = Number(hh);
  const ampm = hourNum >= 12 ? 'PM' : 'AM';
  const h12 = hourNum % 12 === 0 ? 12 : hourNum % 12;
  const timeLabel = `${String(h12).padStart(2, '0')}:${mm || '00'} ${ampm}`;

  const newSlot = {
    id: `APT-${departmentId.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`,
    departmentId,
    assignedStaff,
    title: title || `${DEPARTMENT_BY_ID[departmentId]?.shortName} Slot (Simulated)`,
    date,
    time: timeLabel,
    time24: time24 || '10:00',
    duration: Number(duration) || 30,
    format,
    availability: 'Available',
    bookingStatus: 'available',
    bookedByRequestId: null,
    bookedByStudentId: null,
    isSimulated: true,
  };
  const updated = [newSlot, ...loadAppointments()];
  saveAppointments(updated);
  return newSlot;
}

export function getAllConsultations() {
  return loadConsultations();
}

export function getConsultationByRequestId(requestId) {
  if (!requestId) return null;
  return loadConsultations().find((c) => c.requestId === requestId) || null;
}

export function getConsultationById(appointmentId) {
  if (!appointmentId) return null;
  return loadConsultations().find((c) => c.appointmentId === appointmentId) || null;
}

export function checkConsultationConflict({
  requestId,
  assignedStaff,
  date,
  time,
  slotId = null,
}) {
  const consultations = loadConsultations();
  const activeStatuses = ['Requested', 'Scheduled', 'Confirmed', 'In Progress', 'Reschedule Requested'];

  const staffClash = consultations.find(
    (c) =>
      c.requestId !== requestId &&
      activeStatuses.includes(c.status) &&
      c.assignedStaff === assignedStaff &&
      c.date === date &&
      c.time === time
  );

  if (staffClash) {
    return `${assignedStaff} already has an active consultation scheduled on ${date} at ${time} (${staffClash.appointmentId}). Please pick a different time or staff member.`;
  }

  if (slotId) {
    const slot = getAppointmentById(slotId);
    if (
      slot &&
      slot.bookingStatus === 'booked' &&
      slot.bookedByRequestId &&
      slot.bookedByRequestId !== requestId
    ) {
      return `Slot ${slotId} is already booked for request ${slot.bookedByRequestId}. Please select another slot.`;
    }
  }

  return null;
}

export function scheduleOrUpdateConsultation({
  requestId,
  studentId,
  departmentId,
  assignedStaff,
  consultationType,
  date,
  time,
  duration = 30,
  meetingLink = '',
  location = '',
  instructions = '',
  status = 'Confirmed',
  slotId = null,
  note = null,
}) {
  const conflict = checkConsultationConflict({
    requestId,
    assignedStaff,
    date,
    time,
    slotId,
  });
  if (conflict) {
    return { ok: false, error: conflict };
  }

  const now = new Date().toISOString();
  const consultations = loadConsultations();
  const existing = consultations.find((c) => c.requestId === requestId);
  const deptName = DEPARTMENT_BY_ID[departmentId]?.name || departmentId;

  // Match or book slot if slotId provided or matching slot exists
  let linkedSlotId = slotId || existing?.slotId || null;
  if (!linkedSlotId) {
    const matchingSlot = loadAppointments().find(
      (s) =>
        s.departmentId === departmentId &&
        s.date === date &&
        s.time24 === time &&
        s.bookingStatus === 'available'
    );
    if (matchingSlot) linkedSlotId = matchingSlot.id;
  }

  if (existing?.slotId && existing.slotId !== linkedSlotId) {
    releaseAvailabilitySlot(existing.slotId);
  }

  if (linkedSlotId) {
    const bookRes = bookDemoAppointment(linkedSlotId, { requestId, studentId });
    if (!bookRes.ok) {
      return { ok: false, error: bookRes.error };
    }
  }

  if (existing) {
    const updatedRecord = {
      ...existing,
      departmentId,
      department: deptName,
      assignedStaff,
      consultationType,
      date,
      time,
      duration: Number(duration),
      meetingLink: consultationType === 'Online' ? meetingLink : '',
      location: consultationType === 'In-person' ? location : '',
      instructions,
      status,
      slotId: linkedSlotId,
      updatedAt: now,
      history: [
        ...existing.history,
        {
          id: `CH-${Date.now()}`,
          status,
          note:
            note ||
            `Consultation updated (${consultationType} with ${assignedStaff} on ${date} at ${time}).`,
          date,
          time,
          timestamp: now,
        },
      ],
    };
    const nextList = consultations.map((c) =>
      c.appointmentId === existing.appointmentId ? updatedRecord : c
    );
    saveConsultations(nextList);
    return { ok: true, consultation: updatedRecord };
  }

  const appointmentId = `APT-2026-${Math.floor(200 + Math.random() * 799)}`;
  const created = {
    appointmentId,
    requestId,
    studentId,
    departmentId,
    department: deptName,
    assignedStaff,
    consultationType,
    date,
    time,
    duration: Number(duration),
    meetingLink: consultationType === 'Online' ? meetingLink : '',
    location: consultationType === 'In-person' ? location : '',
    instructions,
    status,
    slotId: linkedSlotId,
    rescheduleRequest: null,
    history: [
      {
        id: `CH-${Date.now()}`,
        status,
        note:
          note ||
          `${consultationType} consultation scheduled with ${assignedStaff} (${deptName}).`,
        date,
        time,
        timestamp: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  saveConsultations([created, ...consultations]);
  return { ok: true, consultation: created };
}

export function updateConsultationStatus(appointmentId, newStatus, note = '') {
  const now = new Date().toISOString();
  const list = loadConsultations();
  const target = list.find((c) => c.appointmentId === appointmentId);
  if (!target) return null;

  if (newStatus === 'Cancelled' && target.slotId) {
    releaseAvailabilitySlot(target.slotId);
  }

  const updatedRecord = {
    ...target,
    status: newStatus,
    updatedAt: now,
    history: [
      ...target.history,
      {
        id: `CH-${Date.now()}`,
        status: newStatus,
        note: note || `Consultation status updated to ${newStatus}.`,
        date: target.date,
        time: target.time,
        timestamp: now,
      },
    ],
  };

  saveConsultations(
    list.map((c) => (c.appointmentId === appointmentId ? updatedRecord : c))
  );
  return updatedRecord;
}

export function requestConsultationReschedule(
  appointmentId,
  { reason, preferredDate, preferredTime, message = '' }
) {
  const now = new Date().toISOString();
  const list = loadConsultations();
  const target = list.find((c) => c.appointmentId === appointmentId);
  if (!target) return null;

  const updatedRecord = {
    ...target,
    status: 'Reschedule Requested',
    updatedAt: now,
    rescheduleRequest: {
      reason,
      preferredDate,
      preferredTime,
      message,
      requestedAt: now,
      decision: 'pending',
      coordinatorResponse: null,
    },
    history: [
      ...target.history,
      {
        id: `CH-${Date.now()}`,
        status: 'Reschedule Requested',
        note: `Student requested reschedule to ${preferredDate} at ${preferredTime}. Reason: ${reason}`,
        date: target.date,
        time: target.time,
        timestamp: now,
      },
    ],
  };

  saveConsultations(
    list.map((c) => (c.appointmentId === appointmentId ? updatedRecord : c))
  );
  return updatedRecord;
}

export function resolveConsultationReschedule(
  appointmentId,
  { action, newDate = null, newTime = null, responseNote = '' }
) {
  const now = new Date().toISOString();
  const list = loadConsultations();
  const target = list.find((c) => c.appointmentId === appointmentId);
  if (!target) return { ok: false, error: 'Appointment not found.' };

  let nextDate = target.date;
  let nextTime = target.time;
  let nextStatus = 'Confirmed';
  let historyNote = responseNote;

  if (action === 'approve') {
    nextDate = target.rescheduleRequest?.preferredDate || target.date;
    nextTime = target.rescheduleRequest?.preferredTime || target.time;
    const conflict = checkConsultationConflict({
      requestId: target.requestId,
      assignedStaff: target.assignedStaff,
      date: nextDate,
      time: nextTime,
    });
    if (conflict) return { ok: false, error: conflict };
    historyNote =
      responseNote ||
      `Approved student reschedule from ${target.date} ${target.time} to ${nextDate} ${nextTime}.`;
  } else if (action === 'propose') {
    nextDate = newDate || target.date;
    nextTime = newTime || target.time;
    const conflict = checkConsultationConflict({
      requestId: target.requestId,
      assignedStaff: target.assignedStaff,
      date: nextDate,
      time: nextTime,
    });
    if (conflict) return { ok: false, error: conflict };
    nextStatus = 'Scheduled';
    historyNote =
      responseNote ||
      `Coordinator proposed alternative time: ${nextDate} at ${nextTime} (previous: ${target.date} ${target.time}).`;
  } else {
    nextStatus = 'Confirmed';
    historyNote =
      responseNote ||
      `Reschedule declined; original time (${target.date} at ${target.time}) remains confirmed.`;
  }

  const updatedRecord = {
    ...target,
    date: nextDate,
    time: nextTime,
    status: nextStatus,
    updatedAt: now,
    rescheduleRequest: target.rescheduleRequest
      ? {
          ...target.rescheduleRequest,
          decision: action,
          coordinatorResponse: historyNote,
          resolvedAt: now,
        }
      : null,
    history: [
      ...target.history,
      {
        id: `CH-${Date.now()}`,
        status: nextStatus,
        note: historyNote,
        date: nextDate,
        time: nextTime,
        timestamp: now,
      },
    ],
  };

  saveConsultations(
    list.map((c) => (c.appointmentId === appointmentId ? updatedRecord : c))
  );
  return { ok: true, consultation: updatedRecord };
}

export function getWaitlistEntries() {
  try {
    const raw = localStorage.getItem(WAITLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleWaitlistEntry(departmentId, studentId) {
  try {
    const list = getWaitlistEntries();
    const key = `${studentId}:${departmentId}`;
    const exists = list.includes(key);
    const updated = exists ? list.filter((k) => k !== key) : [...list, key];
    localStorage.setItem(WAITLIST_KEY, JSON.stringify(updated));
    return !exists;
  } catch {
    return true;
  }
}

export function removeWaitlistEntry(key) {
  try {
    const list = getWaitlistEntries().filter((k) => k !== key);
    localStorage.setItem(WAITLIST_KEY, JSON.stringify(list));
    return list;
  } catch {
    return [];
  }
}

export function isOnWaitlist(departmentId, studentId) {
  return getWaitlistEntries().includes(`${studentId}:${departmentId}`);
}

export function resetAppointmentsToDemo() {
  saveAppointments([...INITIAL_DEMO_APPOINTMENTS]);
  saveConsultations([...INITIAL_DEMO_CONSULTATIONS]);
  localStorage.removeItem(WAITLIST_KEY);
  return [...INITIAL_DEMO_APPOINTMENTS];
}
