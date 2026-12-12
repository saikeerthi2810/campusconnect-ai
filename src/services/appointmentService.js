import { INITIAL_DEMO_APPOINTMENTS } from '../data/demoRequests';

const APPOINTMENTS_KEY = 'cc_appointments_v1';
const WAITLIST_KEY = 'cc_waitlist_v1';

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

export function bookDemoAppointment(appointmentId) {
  const list = loadAppointments();
  const updated = list.map((a) =>
    a.id === appointmentId ? { ...a, bookingStatus: 'booked', availability: 'Booked (Demo)' } : a
  );
  saveAppointments(updated);
  return updated.find((a) => a.id === appointmentId) || null;
}

export function toggleWaitlistEntry(departmentId, studentId) {
  try {
    const raw = localStorage.getItem(WAITLIST_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const key = `${studentId}:${departmentId}`;
    const exists = list.includes(key);
    const updated = exists ? list.filter((k) => k !== key) : [...list, key];
    localStorage.setItem(WAITLIST_KEY, JSON.stringify(updated));
    return !exists;
  } catch {
    return true;
  }
}

export function isOnWaitlist(departmentId, studentId) {
  try {
    const raw = localStorage.getItem(WAITLIST_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return list.includes(`${studentId}:${departmentId}`);
  } catch {
    return false;
  }
}

export function resetAppointmentsToDemo() {
  saveAppointments([...INITIAL_DEMO_APPOINTMENTS]);
  localStorage.removeItem(WAITLIST_KEY);
  return [...INITIAL_DEMO_APPOINTMENTS];
}
