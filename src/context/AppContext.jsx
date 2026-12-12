import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEPARTMENT_BY_ID } from '../data/departments';
import { DEFAULT_STUDENT } from '../data/demoStudents';
import {
  acceptSupportRequest,
  approveDepartmentTransfer,
  assignSupportStaff,
  createSupportRequest,
  declineTransferForHumanSupport,
  getAllRequests,
  proposeDepartmentTransfer,
  requestMoreInfoFromStudent,
  resetRequestsToDemo,
  submitStudentMoreInfoReply,
  syncRequestConsultation,
  updateRequestStatus,
} from '../services/requestService';
import {
  getAllConsents,
  resetConsentsToDemo,
  saveConsentRecord,
  updateConsentDepartment,
} from '../services/consentService';
import {
  bookDemoAppointment,
  createAvailabilitySlot,
  getAllAppointments,
  getAllConsultations,
  getAllFeedback,
  getAppointmentById,
  getWaitlistEntries,
  releaseAvailabilitySlot,
  removeWaitlistEntry,
  requestConsultationReschedule,
  resetAppointmentsToDemo,
  resolveConsultationReschedule,
  scheduleOrUpdateConsultation,
  submitConsultationFeedback,
  updateConsultationStatus,
} from '../services/appointmentService';

const ROLE_KEY = 'cc_role_v1';
const STUDENT_KEY = 'cc_student_profile_v1';
const JOURNEY_KEY = 'cc_active_journey_v1';
const NOTIFICATIONS_KEY = 'cc_notifications_v1';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'NOTIF-1',
    audience: 'student',
    title: 'Your consultation is confirmed',
    message: 'Academic Support session with Academic Advisor Lin on 2026-12-16 at 14:30.',
    requestId: 'REQ-2026-1038',
    appointmentId: 'APT-2026-101',
    read: false,
    createdAt: '2026-12-10T09:35:00.000Z',
  },
  {
    id: 'NOTIF-2',
    audience: 'coordinator',
    title: 'New consultation request',
    message: 'Ananya Sharma submitted REQ-2026-1042 awaiting triage & scheduling.',
    requestId: 'REQ-2026-1042',
    appointmentId: null,
    read: false,
    createdAt: '2026-12-12T10:15:00.000Z',
  },
];

const EMPTY_JOURNEY = {
  freeText: '',
  discoveryAnswers: {
    topic: null,
    impact: null,
    comfort: null,
    notes: '',
  },
  analysis: null,
  selectedDepartmentId: null,
  additionalDepartmentIds: [],
  preferredContact: 'Private written request',
  selectedAppointmentId: null,
  customSummary: '',
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [role, setRole] = useState(() => {
    try {
      return localStorage.getItem(ROLE_KEY) || 'student';
    } catch {
      return 'student';
    }
  });

  const [student, setStudent] = useState(() => {
    try {
      const raw = localStorage.getItem(STUDENT_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_STUDENT;
    } catch {
      return DEFAULT_STUDENT;
    }
  });

  const [requests, setRequests] = useState(() => getAllRequests());
  const [consents, setConsents] = useState(() => getAllConsents());
  const [appointments, setAppointments] = useState(() => getAllAppointments());
  const [consultations, setConsultations] = useState(() => getAllConsultations());
  const [feedbackList, setFeedbackList] = useState(() => getAllFeedback());
  const [waitlistEntries, setWaitlistEntries] = useState(() => getWaitlistEntries());
  const [coordinatorRole, setCoordinatorRole] = useState('Case Coordinator');

  const [notifications, setNotifications] = useState(() => {
    try {
      const raw = localStorage.getItem(NOTIFICATIONS_KEY);
      if (!raw) {
        localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
        return INITIAL_NOTIFICATIONS;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [activeJourney, setActiveJourney] = useState(() => {
    try {
      const raw = sessionStorage.getItem(JOURNEY_KEY);
      return raw ? JSON.parse(raw) : EMPTY_JOURNEY;
    } catch {
      return EMPTY_JOURNEY;
    }
  });

  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(ROLE_KEY, role);
    } catch {
      // ignore
    }
  }, [role]);

  useEffect(() => {
    try {
      localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
    } catch {
      // ignore
    }
  }, [student]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    } catch {
      // ignore
    }
  }, [notifications]);

  useEffect(() => {
    try {
      sessionStorage.setItem(JOURNEY_KEY, JSON.stringify(activeJourney));
    } catch {
      // ignore
    }
  }, [activeJourney]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, description = '', type = 'success', duration = 4200 }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, type }]);
      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast]
  );

  const pushNotification = useCallback(
    ({ audience, title, message, requestId = null, appointmentId = null }) => {
      const entry = {
        id: `NOTIF-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        audience,
        title,
        message,
        requestId,
        appointmentId,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [entry, ...prev].slice(0, 40));
    },
    []
  );

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback((audience) => {
    setNotifications((prev) =>
      prev.map((n) => (n.audience === audience ? { ...n, read: true } : n))
    );
  }, []);

  const refreshState = useCallback(() => {
    setRequests(getAllRequests());
    setConsents(getAllConsents());
    setAppointments(getAllAppointments());
    setConsultations(getAllConsultations());
    setFeedbackList(getAllFeedback());
    setWaitlistEntries(getWaitlistEntries());
  }, []);

  const switchRole = useCallback((nextRole) => {
    setRole(nextRole);
  }, []);

  const updateStudentProfile = useCallback(
    (updates) => {
      setStudent((prev) => ({
        ...prev,
        ...updates,
        accessibilityPrefs: {
          ...prev.accessibilityPrefs,
          ...(updates.accessibilityPrefs || {}),
        },
      }));
      addToast({
        title: 'Preferences saved',
        description: 'Your communication and accessibility settings have been updated.',
      });
    },
    [addToast]
  );

  const startNewJourney = useCallback(
    (initial = {}) => {
      const next = {
        ...EMPTY_JOURNEY,
        preferredContact: student.preferredContact || 'Private written request',
        ...initial,
      };
      setActiveJourney(next);
      return next;
    },
    [student.preferredContact]
  );

  const updateJourney = useCallback((patch) => {
    setActiveJourney((prev) => ({ ...prev, ...patch }));
  }, []);

  const bookAppointmentSlot = useCallback(
    (appointmentId) => {
      const res = bookDemoAppointment(appointmentId, { studentId: student.id });
      refreshState();
      if (!res.ok) {
        addToast({ title: 'Slot unavailable', description: res.error, type: 'warning' });
        return res;
      }
      addToast({
        title: 'Demo slot reserved',
        description: 'Note: This is a simulated demo appointment slot.',
        type: 'info',
      });
      return res;
    },
    [addToast, refreshState, student.id]
  );

  const submitPassportAndCreateRequest = useCallback(
    ({
      approvedFields,
      summary,
      receivingDepartmentId,
      additionalDepartmentIds = [],
      preferredContact,
      appointmentId = null,
    }) => {
      const primaryNeed =
        activeJourney.analysis?.primaryNeed || 'Student support request';
      const additionalNeeds = activeJourney.analysis?.additionalNeeds || [];
      const lane = activeJourney.analysis?.lane || 'B';

      const createdPrimary = createSupportRequest({
        studentId: student.id,
        studentName: student.name,
        primaryNeed,
        additionalNeeds,
        departmentId: receivingDepartmentId,
        lane,
        priority: lane === 'A' ? 'Urgent' : 'Medium-High',
        preferredContact,
        consentedSummary: summary,
        consentedFields: approvedFields,
        appointmentId,
      });

      // If student selected an open availability slot, reserve it & create a Requested consultation
      if (appointmentId) {
        const slot = getAppointmentById(appointmentId);
        if (slot && slot.bookingStatus === 'available') {
          const res = scheduleOrUpdateConsultation({
            requestId: createdPrimary.id,
            studentId: student.id,
            departmentId: receivingDepartmentId,
            assignedStaff: slot.assignedStaff || 'Assigned Intake Staff',
            consultationType: slot.format?.includes('In-person') ? 'In-person' : 'Online',
            date: slot.date,
            time: slot.time24 || '10:00',
            duration: slot.duration || 30,
            meetingLink: '',
            location: slot.format?.includes('In-person')
              ? DEPARTMENT_BY_ID[receivingDepartmentId]?.location || 'Campus Support Centre'
              : '',
            instructions: 'Student requested this simulated slot via Support Passport.',
            status: 'Requested',
            slotId: slot.id,
          });
          if (res.ok && res.consultation) {
            syncRequestConsultation(createdPrimary.id, {
              appointmentId: res.consultation.appointmentId,
              consultationStatus: 'Requested',
              auditNote: `Student requested consultation slot ${slot.id} (${slot.date} ${slot.time}).`,
            });
          }
        }
      }

      saveConsentRecord({
        requestId: createdPrimary.id,
        approvedFields,
        receivingDepartment: receivingDepartmentId,
      });

      const extraCreated = [];
      for (const extraDeptId of additionalDepartmentIds) {
        if (extraDeptId === receivingDepartmentId) continue;
        const extraReq = createSupportRequest({
          studentId: student.id,
          studentName: student.name,
          primaryNeed: `Additional support (${primaryNeed})`,
          additionalNeeds: [],
          departmentId: extraDeptId,
          lane: 'B',
          priority: 'Medium',
          preferredContact,
          consentedSummary: summary,
          consentedFields: approvedFields,
          appointmentId: null,
        });
        saveConsentRecord({
          requestId: extraReq.id,
          approvedFields,
          receivingDepartment: extraDeptId,
        });
        extraCreated.push(extraReq);
      }

      pushNotification({
        audience: 'coordinator',
        title: 'New consultation request',
        message: `${student.name} submitted ${createdPrimary.id} to ${
          DEPARTMENT_BY_ID[receivingDepartmentId]?.name || receivingDepartmentId
        }.`,
        requestId: createdPrimary.id,
      });

      refreshState();
      return { primaryRequest: createdPrimary, additionalRequests: extraCreated };
    },
    [activeJourney.analysis, pushNotification, refreshState, student.id, student.name]
  );

  const coordinatorAcceptRequest = useCallback(
    (requestId, note) => {
      const updated = acceptSupportRequest(requestId, note);
      refreshState();
      pushNotification({
        audience: 'student',
        title: 'Your request has been accepted',
        message: `${requestId} was accepted by ${
          DEPARTMENT_BY_ID[updated?.departmentId]?.name || 'the support team'
        }.`,
        requestId,
      });
      addToast({
        title: 'Request accepted',
        description: `${requestId} is now marked as ${updated?.status}.`,
      });
      return updated;
    },
    [addToast, pushNotification, refreshState]
  );

  const coordinatorAssignStaff = useCallback(
    (requestId, { departmentId, assignedStaff }) => {
      const updated = assignSupportStaff(requestId, { departmentId, assignedStaff });
      refreshState();
      addToast({
        title: 'Support staff assigned',
        description: `${requestId} assigned to ${assignedStaff} (${
          DEPARTMENT_BY_ID[departmentId]?.name || departmentId
        }).`,
      });
      return updated;
    },
    [addToast, refreshState]
  );

  const coordinatorScheduleConsultation = useCallback(
    (payload) => {
      const result = scheduleOrUpdateConsultation(payload);
      if (!result.ok) {
        addToast({
          title: 'Scheduling conflict',
          description: result.error,
          type: 'warning',
        });
        return result;
      }

      const c = result.consultation;
      syncRequestConsultation(payload.requestId, {
        appointmentId: c.appointmentId,
        consultationStatus: c.status,
        departmentId: c.departmentId,
        assignedStaff: c.assignedStaff,
        auditNote: `${c.consultationType} consultation scheduled with ${c.assignedStaff} (${c.department}) on ${c.date} at ${c.time}.`,
      });

      pushNotification({
        audience: 'student',
        title: 'Your consultation has been scheduled',
        message: `${c.department} • ${c.consultationType} with ${c.assignedStaff} on ${c.date} at ${c.time}.`,
        requestId: c.requestId,
        appointmentId: c.appointmentId,
      });

      refreshState();
      addToast({
        title: 'Consultation scheduled',
        description: `${c.appointmentId} (${c.status}) is now visible in Student My Requests.`,
      });
      return result;
    },
    [addToast, pushNotification, refreshState]
  );

  const coordinatorUpdateConsultationStatus = useCallback(
    (appointmentId, newStatus, note = '') => {
      const updated = updateConsultationStatus(appointmentId, newStatus, note);
      if (!updated) return null;

      syncRequestConsultation(updated.requestId, {
        appointmentId: updated.appointmentId,
        consultationStatus: newStatus,
        auditNote: note || `Consultation status changed to ${newStatus}.`,
      });

      pushNotification({
        audience: 'student',
        title:
          newStatus === 'Completed'
            ? 'Consultation completed — Share your feedback'
            : `Consultation status: ${newStatus}`,
        message:
          newStatus === 'Completed'
            ? `Your ${updated.department} session (${updated.appointmentId}) is marked Completed. Please share your optional feedback under My Requests.`
            : `${updated.department} consultation (${updated.appointmentId}) is now ${newStatus}.`,
        requestId: updated.requestId,
        appointmentId: updated.appointmentId,
      });

      refreshState();
      addToast({
        title: 'Appointment status updated',
        description: `${updated.appointmentId} → ${newStatus}`,
      });
      return updated;
    },
    [addToast, pushNotification, refreshState]
  );

  const submitStudentFeedback = useCallback(
    (payload) => {
      const res = submitConsultationFeedback(payload);
      if (!res.ok) {
        addToast({
          title: 'Could not submit feedback',
          description: res.error,
          type: 'warning',
        });
        return res;
      }

      pushNotification({
        audience: 'coordinator',
        title: 'Post-consultation feedback received',
        message: `Authorized feedback (${res.feedback.rating}/5 stars) submitted for ${payload.appointmentId} (${payload.requestId}).`,
        requestId: payload.requestId,
        appointmentId: payload.appointmentId,
      });

      refreshState();
      addToast({
        title: 'Thank you for your feedback',
        description: 'Your feedback helps us improve student support services.',
      });
      return res;
    },
    [addToast, pushNotification, refreshState]
  );

  const studentRequestReschedule = useCallback(
    (appointmentId, { reason, preferredDate, preferredTime, message }) => {
      const updated = requestConsultationReschedule(appointmentId, {
        reason,
        preferredDate,
        preferredTime,
        message,
      });
      if (!updated) return null;

      syncRequestConsultation(updated.requestId, {
        appointmentId: updated.appointmentId,
        consultationStatus: 'Reschedule Requested',
        auditNote: `Student requested reschedule to ${preferredDate} at ${preferredTime}. Reason: ${reason}`,
      });

      pushNotification({
        audience: 'coordinator',
        title: 'Student requested rescheduling',
        message: `${updated.appointmentId} (${updated.requestId}): prefers ${preferredDate} at ${preferredTime}.`,
        requestId: updated.requestId,
        appointmentId: updated.appointmentId,
      });

      refreshState();
      addToast({
        title: 'Reschedule request sent',
        description: 'The coordinator has been notified and will review your preferred time.',
        type: 'info',
      });
      return updated;
    },
    [addToast, pushNotification, refreshState]
  );

  const coordinatorResolveReschedule = useCallback(
    (appointmentId, resolution) => {
      const res = resolveConsultationReschedule(appointmentId, resolution);
      if (!res.ok) {
        addToast({ title: 'Could not update schedule', description: res.error, type: 'warning' });
        return res;
      }

      const c = res.consultation;
      syncRequestConsultation(c.requestId, {
        appointmentId: c.appointmentId,
        consultationStatus: c.status,
        auditNote:
          resolution.action === 'decline'
            ? `Reschedule declined: ${resolution.responseNote}`
            : `Appointment rescheduled to ${c.date} at ${c.time}.`,
      });

      pushNotification({
        audience: 'student',
        title:
          resolution.action === 'decline'
            ? 'Reschedule request reviewed'
            : 'Your appointment has been rescheduled',
        message:
          resolution.action === 'decline'
            ? resolution.responseNote
            : `Updated time: ${c.date} at ${c.time} (${c.department}).`,
        requestId: c.requestId,
        appointmentId: c.appointmentId,
      });

      refreshState();
      addToast({
        title:
          resolution.action === 'decline'
            ? 'Reschedule request declined'
            : 'Appointment rescheduled',
        description: `${c.appointmentId} → ${c.date} at ${c.time}`,
      });
      return res;
    },
    [addToast, pushNotification, refreshState]
  );

  const studentCancelConsultation = useCallback(
    (appointmentId, reason = 'Cancelled by student.') => {
      const updated = updateConsultationStatus(
        appointmentId,
        'Cancelled',
        `Student cancelled appointment: ${reason}`
      );
      if (!updated) return null;

      syncRequestConsultation(updated.requestId, {
        appointmentId: updated.appointmentId,
        consultationStatus: 'Cancelled',
        auditNote: `Student cancelled consultation (${updated.appointmentId}): ${reason}`,
      });

      pushNotification({
        audience: 'coordinator',
        title: 'Student cancelled an appointment',
        message: `${updated.appointmentId} (${updated.requestId}) was cancelled and its slot released.`,
        requestId: updated.requestId,
        appointmentId: updated.appointmentId,
      });
      pushNotification({
        audience: 'student',
        title: 'Your appointment has been cancelled',
        message: `Consultation ${updated.appointmentId} was cancelled. You can submit a new request anytime.`,
        requestId: updated.requestId,
        appointmentId: updated.appointmentId,
      });

      refreshState();
      addToast({
        title: 'Appointment cancelled',
        description: 'Any linked demo slot has been released back to availability.',
        type: 'info',
      });
      return updated;
    },
    [addToast, pushNotification, refreshState]
  );

  const coordinatorCreateSlot = useCallback(
    (slotData) => {
      const created = createAvailabilitySlot(slotData);
      refreshState();
      addToast({
        title: 'Simulated slot added',
        description: `${created.date} at ${created.time} added to ${
          DEPARTMENT_BY_ID[created.departmentId]?.shortName
        }.`,
      });
      return created;
    },
    [addToast, refreshState]
  );

  const coordinatorReleaseSlot = useCallback(
    (slotId) => {
      releaseAvailabilitySlot(slotId);
      refreshState();
      addToast({
        title: 'Slot released',
        description: `${slotId} is now available again.`,
        type: 'info',
      });
    },
    [addToast, refreshState]
  );

  const coordinatorRemoveWaitlist = useCallback(
    (key) => {
      removeWaitlistEntry(key);
      refreshState();
      addToast({ title: 'Waitlist entry updated', type: 'info' });
    },
    [addToast, refreshState]
  );

  const coordinatorRequestInfo = useCallback(
    (requestId, question) => {
      const updated = requestMoreInfoFromStudent(requestId, question);
      refreshState();
      addToast({
        title: 'Information requested',
        description: `Student has been notified on ${requestId}.`,
        type: 'info',
      });
      return updated;
    },
    [addToast, refreshState]
  );

  const studentReplyMoreInfo = useCallback(
    (requestId, replyText) => {
      const updated = submitStudentMoreInfoReply(requestId, replyText);
      refreshState();
      addToast({
        title: 'Clarification sent',
        description: 'Your response has been added to your request.',
      });
      return updated;
    },
    [addToast, refreshState]
  );

  const coordinatorProposeTransfer = useCallback(
    (requestId, { originalDepartment, proposedDepartment, reason }) => {
      const updated = proposeDepartmentTransfer(requestId, {
        originalDepartment,
        proposedDepartment,
        reason,
      });
      refreshState();
      addToast({
        title: 'Transfer proposed to student',
        description: `Awaiting student approval to transfer ${requestId}.`,
        type: 'info',
      });
      return updated;
    },
    [addToast, refreshState]
  );

  const studentApproveTransfer = useCallback(
    (requestId) => {
      const updated = approveDepartmentTransfer(requestId);
      if (updated) {
        updateConsentDepartment(requestId, updated.departmentId);
      }
      refreshState();
      addToast({
        title: 'Warm handoff approved',
        description: `Request ${requestId} has been transferred with your history preserved.`,
      });
      return updated;
    },
    [addToast, refreshState]
  );

  const studentDeclineTransfer = useCallback(
    (requestId) => {
      const updated = declineTransferForHumanSupport(requestId);
      refreshState();
      addToast({
        title: 'Support Navigator requested',
        description: 'Transfer paused. A human navigator will check in with you first.',
        type: 'info',
      });
      return updated;
    },
    [addToast, refreshState]
  );

  const coordinatorUpdateStatus = useCallback(
    (requestId, status, note = null) => {
      const updated = updateRequestStatus(requestId, status, note);
      refreshState();
      addToast({
        title: 'Status updated',
        description: `${requestId} → ${status}`,
      });
      return updated;
    },
    [addToast, refreshState]
  );

  const resetAllDemoData = useCallback(() => {
    resetRequestsToDemo();
    resetConsentsToDemo();
    resetAppointmentsToDemo();
    setStudent(DEFAULT_STUDENT);
    setActiveJourney(EMPTY_JOURNEY);
    setNotifications(INITIAL_NOTIFICATIONS);
    refreshState();
    addToast({
      title: 'Demo environment reset',
      description: 'All requests, consultations, consents, and simulated slots have been restored.',
      type: 'info',
    });
  }, [addToast, refreshState]);

  const studentRequests = useMemo(
    () => requests.filter((r) => r.studentId === student.id),
    [requests, student.id]
  );

  const pendingStudentTransfers = useMemo(
    () => studentRequests.filter((r) => Boolean(r.pendingTransfer)),
    [studentRequests]
  );

  const pendingStudentInfoRequests = useMemo(
    () =>
      studentRequests.filter(
        (r) => r.infoRequested && !r.infoRequested.studentReply
      ),
    [studentRequests]
  );

  const studentNotifications = useMemo(
    () => notifications.filter((n) => n.audience === 'student'),
    [notifications]
  );

  const coordinatorNotifications = useMemo(
    () => notifications.filter((n) => n.audience === 'coordinator'),
    [notifications]
  );

  const value = {
    role,
    switchRole,
    student,
    updateStudentProfile,
    requests,
    studentRequests,
    consents,
    appointments,
    consultations,
    feedbackList,
    coordinatorRole,
    setCoordinatorRole,
    waitlistEntries,
    activeJourney,
    startNewJourney,
    updateJourney,
    submitPassportAndCreateRequest,
    coordinatorAcceptRequest,
    coordinatorAssignStaff,
    coordinatorScheduleConsultation,
    coordinatorUpdateConsultationStatus,
    coordinatorResolveReschedule,
    studentRequestReschedule,
    submitStudentFeedback,
    studentCancelConsultation,
    coordinatorCreateSlot,
    coordinatorReleaseSlot,
    coordinatorRemoveWaitlist,
    coordinatorRequestInfo,
    studentReplyMoreInfo,
    coordinatorProposeTransfer,
    studentApproveTransfer,
    studentDeclineTransfer,
    coordinatorUpdateStatus,
    bookAppointmentSlot,
    resetAllDemoData,
    toasts,
    addToast,
    dismissToast,
    notifications,
    studentNotifications,
    coordinatorNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    pendingStudentTransfers,
    pendingStudentInfoRequests,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
