import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_STUDENT } from '../data/demoStudents';
import {
  acceptSupportRequest,
  approveDepartmentTransfer,
  createSupportRequest,
  declineTransferForHumanSupport,
  getAllRequests,
  proposeDepartmentTransfer,
  requestMoreInfoFromStudent,
  resetRequestsToDemo,
  submitStudentMoreInfoReply,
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
  getAllAppointments,
  resetAppointmentsToDemo,
} from '../services/appointmentService';

const ROLE_KEY = 'cc_role_v1';
const STUDENT_KEY = 'cc_student_profile_v1';
const JOURNEY_KEY = 'cc_active_journey_v1';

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

  const startNewJourney = useCallback((initial = {}) => {
    const next = {
      ...EMPTY_JOURNEY,
      preferredContact: student.preferredContact || 'Private written request',
      ...initial,
    };
    setActiveJourney(next);
    return next;
  }, [student.preferredContact]);

  const updateJourney = useCallback((patch) => {
    setActiveJourney((prev) => ({ ...prev, ...patch }));
  }, []);

  const bookAppointmentSlot = useCallback(
    (appointmentId) => {
      bookDemoAppointment(appointmentId);
      setAppointments(getAllAppointments());
      addToast({
        title: 'Demo slot reserved',
        description: 'Note: This is a simulated demo appointment slot.',
        type: 'info',
      });
    },
    [addToast]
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

      if (appointmentId) {
        bookDemoAppointment(appointmentId);
        setAppointments(getAllAppointments());
      }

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

      saveConsentRecord({
        requestId: createdPrimary.id,
        approvedFields,
        receivingDepartment: receivingDepartmentId,
      });

      // Optionally create secondary linked requests if student chose multi-department support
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

      setRequests(getAllRequests());
      setConsents(getAllConsents());

      return { primaryRequest: createdPrimary, additionalRequests: extraCreated };
    },
    [activeJourney.analysis, student.id, student.name]
  );

  const coordinatorAcceptRequest = useCallback(
    (requestId, note) => {
      const updated = acceptSupportRequest(requestId, note);
      setRequests(getAllRequests());
      addToast({
        title: 'Request accepted',
        description: `${requestId} is now marked as ${updated?.status}.`,
      });
      return updated;
    },
    [addToast]
  );

  const coordinatorRequestInfo = useCallback(
    (requestId, question) => {
      const updated = requestMoreInfoFromStudent(requestId, question);
      setRequests(getAllRequests());
      addToast({
        title: 'Information requested',
        description: `Student has been notified on ${requestId}.`,
        type: 'info',
      });
      return updated;
    },
    [addToast]
  );

  const studentReplyMoreInfo = useCallback(
    (requestId, replyText) => {
      const updated = submitStudentMoreInfoReply(requestId, replyText);
      setRequests(getAllRequests());
      addToast({
        title: 'Clarification sent',
        description: 'Your response has been added to your request.',
      });
      return updated;
    },
    [addToast]
  );

  const coordinatorProposeTransfer = useCallback(
    (requestId, { originalDepartment, proposedDepartment, reason }) => {
      const updated = proposeDepartmentTransfer(requestId, {
        originalDepartment,
        proposedDepartment,
        reason,
      });
      setRequests(getAllRequests());
      addToast({
        title: 'Transfer proposed to student',
        description: `Awaiting student approval to transfer ${requestId}.`,
        type: 'info',
      });
      return updated;
    },
    [addToast]
  );

  const studentApproveTransfer = useCallback(
    (requestId) => {
      const updated = approveDepartmentTransfer(requestId);
      if (updated) {
        updateConsentDepartment(requestId, updated.departmentId);
      }
      setRequests(getAllRequests());
      setConsents(getAllConsents());
      addToast({
        title: 'Warm handoff approved',
        description: `Request ${requestId} has been transferred with your history preserved.`,
      });
      return updated;
    },
    [addToast]
  );

  const studentDeclineTransfer = useCallback(
    (requestId) => {
      const updated = declineTransferForHumanSupport(requestId);
      setRequests(getAllRequests());
      addToast({
        title: 'Support Navigator requested',
        description: 'Transfer paused. A human navigator will check in with you first.',
        type: 'info',
      });
      return updated;
    },
    [addToast]
  );

  const coordinatorUpdateStatus = useCallback(
    (requestId, status, note = null) => {
      const updated = updateRequestStatus(requestId, status, note);
      setRequests(getAllRequests());
      addToast({
        title: 'Status updated',
        description: `${requestId} → ${status}`,
      });
      return updated;
    },
    [addToast]
  );

  const resetAllDemoData = useCallback(() => {
    setRequests(resetRequestsToDemo());
    setConsents(resetConsentsToDemo());
    setAppointments(resetAppointmentsToDemo());
    setStudent(DEFAULT_STUDENT);
    setActiveJourney(EMPTY_JOURNEY);
    addToast({
      title: 'Demo environment reset',
      description: 'All requests, consents, and simulated slots have been restored.',
      type: 'info',
    });
  }, [addToast]);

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

  const value = {
    role,
    switchRole,
    student,
    updateStudentProfile,
    requests,
    studentRequests,
    consents,
    appointments,
    activeJourney,
    startNewJourney,
    updateJourney,
    submitPassportAndCreateRequest,
    coordinatorAcceptRequest,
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
