import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  MessageSquarePlus,
  ArrowRightLeft,
  ShieldCheck,
  Clock,
  ArrowRight,
  Lock,
  X,
  UserPlus,
  CalendarPlus,
  CalendarClock,
  RefreshCw,
  Star,
  AlertTriangle,
  Compass,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import {
  DEPARTMENTS,
  DEPARTMENT_BY_ID,
  DEPARTMENT_STAFF,
  LANE_STAFF_CONFIG,
} from '../../data/departments';
import { REQUEST_STATUSES } from '../../services/requestService';
import { CONSULTATION_STATUSES } from '../../services/appointmentService';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Modal } from '../ui/Primitives';
import { ScheduleConsultationModal } from './ScheduleConsultationModal';
import { statusBadgeVariant } from '../student/ConsultationCard';

export function getLaneBadgeMeta(lane) {
  if (lane === 'A') return { label: 'LANE A – URGENT', variant: 'red' };
  if (lane === 'C') return { label: 'LANE C – START NOW', variant: 'emerald' };
  return { label: 'LANE B – PERSON SOON', variant: 'teal' };
}

export function RequestDetailsPanel({ request, onClose }) {
  const {
    consultations,
    feedbackList,
    coordinatorRole,
    laneStaffConfig,
    coordinatorAcceptRequest,
    coordinatorAssignStaff,
    coordinatorRequestInfo,
    coordinatorProposeTransfer,
    coordinatorUpdateStatus,
    coordinatorUpdateConsultationStatus,
    coordinatorResolveReschedule,
  } = useApp();

  const defaultAltDept =
    request?.departmentId === 'financial'
      ? 'welfare'
      : DEPARTMENTS.find((d) => d.id !== request?.departmentId)?.id || 'welfare';

  const defaultReason =
    defaultAltDept === 'welfare'
      ? 'This request requires assistance from the Student Welfare team.'
      : `This request is better supported by the ${
          DEPARTMENT_BY_ID[defaultAltDept]?.name || 'Student Welfare'
        } team.`;

  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoQuestion, setInfoQuestion] = useState(
    'Could you share whether this affects your current month hostel deadline?'
  );

  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [altDeptId, setAltDeptId] = useState(defaultAltDept);
  const [transferReason, setTransferReason] = useState(defaultReason);

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignDeptId, setAssignDeptId] = useState(
    request?.departmentId || 'counselling'
  );
  const [assignStaffName, setAssignStaffName] = useState(
    request?.assignedStaff ||
      DEPARTMENT_STAFF[request?.departmentId || 'counselling']?.[0] ||
      'Counsellor A'
  );

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

  const [proposeAltOpen, setProposeAltOpen] = useState(false);
  const [altDate, setAltDate] = useState('');
  const [altTime, setAltTime] = useState('15:00');
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineNote, setDeclineNote] = useState(
    'Original slot remains the earliest available session with your assigned counsellor.'
  );

  if (!request) return null;

  const currentDept = DEPARTMENT_BY_ID[request.departmentId];
  const consented = request.consentedFields || [];
  const consultation =
    consultations.find((c) => c.requestId === request.id) || null;

  const handleProposeSubmit = (e) => {
    e.preventDefault();
    if (!transferReason.trim()) return;
    coordinatorProposeTransfer(request.id, {
      originalDepartment: request.departmentId,
      proposedDepartment: altDeptId,
      reason: transferReason.trim(),
    });
    setTransferModalOpen(false);
  };

  const handleInfoSubmit = (e) => {
    e.preventDefault();
    if (!infoQuestion.trim()) return;
    coordinatorRequestInfo(request.id, infoQuestion.trim());
    setInfoModalOpen(false);
  };

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    coordinatorAssignStaff(request.id, {
      departmentId: assignDeptId,
      assignedStaff: assignStaffName,
    });
    setAssignModalOpen(false);
  };

  const handleProposeAltSubmit = (e) => {
    e.preventDefault();
    if (!consultation || !altDate || !altTime) return;
    const res = coordinatorResolveReschedule(consultation.appointmentId, {
      action: 'propose',
      newDate: altDate,
      newTime: altTime,
      responseNote: `Coordinator proposed alternative slot: ${altDate} at ${altTime}.`,
    });
    if (res.ok) setProposeAltOpen(false);
  };

  const handleDeclineSubmit = (e) => {
    e.preventDefault();
    if (!consultation || !declineNote.trim()) return;
    coordinatorResolveReschedule(consultation.appointmentId, {
      action: 'decline',
      responseNote: declineNote.trim(),
    });
    setDeclineOpen(false);
  };

  const laneMeta = getLaneBadgeMeta(request.lane);
  const laneDefaultStaff = laneStaffConfig?.[request.lane] || LANE_STAFF_CONFIG[request.lane || 'B'];
  const effectiveStaffName = request.assignedStaff || laneDefaultStaff?.name;
  const effectiveStaffRole = request.assignedStaffRole || laneDefaultStaff?.role;
  const effectiveUrgency =
    request.urgency ||
    (request.lane === 'A' ? 'Immediate' : request.lane === 'C' ? 'Low' : 'Medium');
  const recommendedDeptName =
    DEPARTMENT_BY_ID[request.recommendedDepartmentId || request.departmentId]?.name ||
    currentDept?.name;
  const effectiveRoutingReason =
    request.laneReason ||
    (request.lane === 'A'
      ? 'Fixed safety protocol indicated immediate human intervention.'
      : request.lane === 'C'
      ? 'Low-urgency support need matched to self-service and peer resources.'
      : 'Student concern benefits from coordinator review and a human support pathway.');
  const effectiveRecommendedAction =
    request.recommendedAction ||
    (request.lane === 'A'
      ? 'Immediate human escalation to Urgent Support Specialist.'
      : request.lane === 'C'
      ? 'Self-service resources & optional 48-hour check-in (clinical queue not auto-booked).'
      : 'Coordinator review and consultation scheduling.');

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      className="cc-card p-5 sm:p-6 space-y-5 border border-[#2C4666]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#243B55] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-[#F1F5F9]">
              {request.id}
            </span>
            <Badge variant={laneMeta.variant}>{laneMeta.label}</Badge>
            <Badge
              variant={
                request.pendingTransfer
                  ? 'amber'
                  : request.status === 'Support received'
                  ? 'emerald'
                  : 'teal'
              }
            >
              {request.status}
            </Badge>
            {request.flaggedForHumanReview && (
              <Badge variant="red">Flagged: Faster Human Review</Badge>
            )}
          </div>
          <h3 className="text-lg font-bold text-[#F1F5F9] mt-1.5">
            {request.studentName}
          </h3>
          <p className="text-xs text-[#94A3B8]">
            Dept: <strong className="text-[#E2E8F0]">{currentDept?.name}</strong>
            {effectiveStaffName && (
              <>
                {' '}• Staff:{' '}
                <strong className="text-[#5EEAD4]">
                  {effectiveStaffName}
                  {effectiveStaffRole ? ` (${effectiveStaffRole})` : ''}
                </strong>
              </>
            )}
            {' '}• Contact: <strong className="text-[#E2E8F0]">{request.preferredContact}</strong>
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review panel"
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#172940] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* PART 1: STUDENT TRIAGE & ROUTING SUMMARY */}
      <div className="rounded-[14px] bg-[#0E1A2B] border border-[#2C4666] p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#243B55] pb-2">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#5EEAD4]">
            <Compass className="w-4 h-4" />
            Student Triage &amp; Routing Summary
          </span>
          <Badge variant={effectiveUrgency === 'Immediate' || effectiveUrgency === 'High' ? 'red' : effectiveUrgency === 'Low' ? 'emerald' : 'amber'}>
            Urgency: {effectiveUrgency}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <span className="text-[#94A3B8] block">Assigned Lane</span>
            <strong className="text-[#F1F5F9]">{laneMeta.label}</strong>
          </div>
          <div>
            <span className="text-[#94A3B8] block">Recommended Department</span>
            <strong className="text-[#F1F5F9]">{recommendedDeptName}</strong>
          </div>
          <div>
            <span className="text-[#94A3B8] block">Primary Concern</span>
            <strong className="text-[#F1F5F9]">{request.primaryNeed}</strong>
          </div>
          <div>
            <span className="text-[#94A3B8] block">Additional Concerns</span>
            <strong className="text-[#CBD5E1]">
              {request.additionalNeeds?.length > 0
                ? request.additionalNeeds.join(' • ')
                : 'None noted'}
            </strong>
          </div>
          <div className="sm:col-span-2 pt-1.5 border-t border-[#243B55] flex items-start gap-2">
            <UserCheck className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
            <div>
              <span className="text-[#94A3B8] block">Responsible Assigned Staff (Demo Mapping)</span>
              <strong className="text-[#5EEAD4]">
                {effectiveStaffName}
              </strong>{' '}
              <span className="text-[#CBD5E1]">— {effectiveStaffRole}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-[#243B55]">
          <div>
            <span className="text-[#94A3B8] block font-semibold">Routing Reason</span>
            <p className="text-[#E2E8F0] mt-0.5 leading-relaxed">{effectiveRoutingReason}</p>
          </div>
          <div>
            <span className="text-[#94A3B8] block font-semibold">Recommended Next Action</span>
            <p className="text-[#5EEAD4] font-medium mt-0.5">{effectiveRecommendedAction}</p>
          </div>
        </div>

        {request.lane === 'C' && (
          <div className="p-2.5 rounded-[9px] bg-[#10332A]/60 border border-[#1D6B53] text-[11px] text-[#CBD5E1] flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
            <span>
              Lane C Start Now pathway: self-service &amp; peer check-in tracking only — no clinical counselling appointment is auto-created unless requested.
            </span>
          </div>
        )}
      </div>

      {/* Consented Summary Box */}
      <div className="rounded-[14px] bg-[#133840]/45 border border-[#1F5E66] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
            <ShieldCheck className="w-4 h-4" />
            Consented Support Passport Summary
          </span>
          <span className="text-[11px] text-[#94A3B8] flex items-center gap-1">
            <Lock className="w-3 h-3" /> {consented.length} fields shared
          </span>
        </div>

        <p className="text-sm text-[#F1F5F9] bg-[#0E1A2B] p-3 rounded-[10px] border border-[#243B55] leading-relaxed">
          {request.consentedSummary}
        </p>

        {request.aiSummary && request.aiSummary !== request.consentedSummary && (
          <div className="p-2.5 rounded-[9px] bg-[#0E1A2B]/80 border border-[#243B55] text-xs space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#94A3B8]">
              <Sparkles className="w-3 h-3 text-[#2DD4BF]" />
              AI Handoff Summary (Assistive only — rules determine lane)
            </span>
            <p className="text-[#CBD5E1]">{request.aiSummary}</p>
          </div>
        )}
      </div>

      {/* Primary Coordinator Actions (All 5 Actions) */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          Coordinator Actions
        </p>

        {/* Prominent Schedule Consultation CTA */}
        <Button
          variant="teal"
          size="md"
          className="w-full"
          onClick={() => setScheduleModalOpen(true)}
        >
          <CalendarPlus className="w-4 h-4" />
          {consultation ? 'Update / Reschedule Consultation' : 'Schedule Consultation'}
        </Button>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              coordinatorAcceptRequest(
                request.id,
                `Accepted by ${currentDept?.name} coordinator.`
              )
            }
          >
            <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
            Accept Request
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const dId = request.departmentId || 'counselling';
              setAssignDeptId(dId);
              setAssignStaffName(
                request.assignedStaff || DEPARTMENT_STAFF[dId]?.[0] || 'Counsellor A'
              );
              setAssignModalOpen(true);
            }}
          >
            <UserPlus className="w-4 h-4 text-[#2DD4BF]" />
            Assign Support Staff
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setInfoModalOpen(true)}
          >
            <MessageSquarePlus className="w-4 h-4 text-[#38BDF8]" />
            Request More Info
          </Button>

          <Button
            variant="amber"
            size="sm"
            onClick={() => setTransferModalOpen(true)}
          >
            <ArrowRightLeft className="w-4 h-4" />
            Propose Alternative Dept
          </Button>
        </div>
      </div>

      {/* Scheduled Consultation Management Card */}
      {consultation && (
        <div className="rounded-[14px] bg-[#0E1A2B] border border-[#2C4666] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4] flex items-center gap-1.5">
              <CalendarClock className="w-4 h-4" />
              Consultation • {consultation.appointmentId}
            </span>
            <Badge variant={statusBadgeVariant(consultation.status)}>
              {consultation.status}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[#94A3B8] block">Counsellor / Staff</span>
              <strong className="text-[#F1F5F9]">{consultation.assignedStaff}</strong>
              {consultation.counsellorDesignation && (
                <span className="text-[#5EEAD4] block">
                  {consultation.counsellorDesignation}
                </span>
              )}
            </div>
            <div>
              <span className="text-[#94A3B8] block">Mode &amp; Duration</span>
              <strong className="text-[#F1F5F9]">
                {consultation.consultationType} ({consultation.duration}m)
              </strong>
            </div>
            <div className="col-span-2">
              <span className="text-[#94A3B8] block">When</span>
              <strong className="text-[#5EEAD4]">
                {consultation.date} at {consultation.time}
              </strong>
            </div>
            {consultation.meetingLink && (
              <div className="col-span-2 space-y-1">
                <span className="text-[#94A3B8] block">
                  Meeting Link {consultation.isDemoLink ? '(DEMO ONLY)' : ''}
                </span>
                <span className="text-[#5EEAD4] break-all block">
                  {consultation.meetingLink}
                </span>
              </div>
            )}
            {consultation.consultationType === 'In-person' && (
              <div className="col-span-2 space-y-0.5">
                <span className="text-[#94A3B8] block">Venue &amp; Contact</span>
                <span className="text-[#E2E8F0] block">
                  {consultation.location}
                  {consultation.block ? ` • ${consultation.block}` : ''}
                  {consultation.floor ? `, ${consultation.floor}` : ''}
                  {consultation.roomNumber ? `, Room ${consultation.roomNumber}` : ''}
                </span>
                {consultation.contactNumber && (
                  <span className="text-[#5EEAD4] block">
                    Contact: {consultation.contactNumber}
                  </span>
                )}
              </div>
            )}
            {consultation.consultationType === 'Phone' && (
              <div className="col-span-2">
                <span className="text-[#94A3B8] block">Callback Time &amp; Notes</span>
                <span className="text-[#E2E8F0]">
                  {consultation.callbackTime || consultation.time} — {consultation.instructions}
                </span>
              </div>
            )}
          </div>

          {/* Role-Gated Post-Consultation Feedback */}
          {(() => {
            const fb = feedbackList.find(
              (f) => f.appointmentId === consultation.appointmentId
            );
            if (!fb) return null;
            const authorized =
              coordinatorRole === 'Case Coordinator' ||
              coordinatorRole === 'Department Lead';
            return (
              <div className="p-3 rounded-[11px] bg-[#10332A]/70 border border-[#1D6B53] text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#34D399] flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 fill-[#FBBF24] text-[#FBBF24]" />
                    Student Post-Consultation Feedback
                  </span>
                  <Badge variant="emerald">{coordinatorRole}</Badge>
                </div>
                {authorized ? (
                  <div className="space-y-1 text-[#CBD5E1]">
                    <p>
                      <strong className="text-[#F1F5F9]">Overall Rating:</strong>{' '}
                      {fb.rating} / 5 stars
                    </p>
                    <p>
                      <strong className="text-[#F1F5F9]">Helpful:</strong> {fb.helpful} •{' '}
                      <strong className="text-[#F1F5F9]">Comfortable:</strong>{' '}
                      {fb.comfortable} •{' '}
                      <strong className="text-[#F1F5F9]">Another session:</strong>{' '}
                      {fb.anotherSession}
                    </p>
                    {fb.comments && (
                      <p className="p-2 rounded bg-[#0E1A2B] border border-[#243B55] text-[#E2E8F0] italic">
                        “{fb.comments}”
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-[#94A3B8]">
                    Feedback submitted ({fb.rating}/5). Detailed comments are restricted to Case Coordinators and Department Leads.
                  </p>
                )}
              </div>
            );
          })()}

          {/* 8-Status Appointment Dropdown */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#243B55]">
            <label
              htmlFor={`apt-status-${consultation.appointmentId}`}
              className="text-xs font-semibold text-[#E2E8F0]"
            >
              Consultation Status:
            </label>
            <select
              id={`apt-status-${consultation.appointmentId}`}
              value={consultation.status}
              onChange={(e) =>
                coordinatorUpdateConsultationStatus(
                  consultation.appointmentId,
                  e.target.value
                )
              }
              className="px-2.5 py-1.5 rounded-[9px] bg-[#122033] border border-[#2C4666] text-xs font-medium text-[#F1F5F9]"
            >
              {CONSULTATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Student Reschedule Request Review */}
          {consultation.rescheduleRequest?.decision === 'pending' && (
            <div className="p-3 rounded-[11px] bg-[#33250B]/80 border border-[#6B4C12] space-y-2.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#FBBF24]">
                <RefreshCw className="w-3.5 h-3.5" />
                Student Requested Reschedule
              </div>
              <p className="text-[#FDE68A]">
                Requested:{' '}
                <strong>
                  {consultation.rescheduleRequest.preferredDate} at{' '}
                  {consultation.rescheduleRequest.preferredTime}
                </strong>
                <br />
                Reason: {consultation.rescheduleRequest.reason}
                {consultation.rescheduleRequest.message && (
                  <>
                    <br />
                    Note: {consultation.rescheduleRequest.message}
                  </>
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="teal"
                  size="sm"
                  onClick={() =>
                    coordinatorResolveReschedule(consultation.appointmentId, {
                      action: 'approve',
                    })
                  }
                >
                  Approve New Time
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setAltDate(consultation.rescheduleRequest.preferredDate);
                    setAltTime(consultation.rescheduleRequest.preferredTime);
                    setProposeAltOpen(true);
                  }}
                >
                  Propose Alternative
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeclineOpen(true)}
                  className="text-[#F87171]"
                >
                  Decline
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Update Request Stage Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55]">
        <label
          htmlFor={`status-${request.id}`}
          className="text-xs font-semibold text-[#E2E8F0]"
        >
          Update Request Stage:
        </label>
        <select
          id={`status-${request.id}`}
          value={
            REQUEST_STATUSES.includes(request.status)
              ? request.status
              : 'Coordinator reviewed'
          }
          onChange={(e) => coordinatorUpdateStatus(request.id, e.target.value)}
          className="px-3 py-1.5 rounded-[9px] bg-[#122033] border border-[#2C4666] text-xs font-medium text-[#F1F5F9]"
        >
          {REQUEST_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Pending Transfer Status Notice */}
      {request.pendingTransfer && (
        <div className="p-3.5 rounded-[12px] bg-[#33250B] border border-[#6B4C12] text-xs text-[#FDE68A]">
          <strong>Transfer Proposed:</strong> Awaiting {request.studentName}’s approval to move from{' '}
          <strong>{DEPARTMENT_BY_ID[request.pendingTransfer.originalDepartment]?.name}</strong> to{' '}
          <strong>{DEPARTMENT_BY_ID[request.pendingTransfer.proposedDepartment]?.name}</strong>.
        </div>
      )}

      {/* Handoff & Audit History */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          Handoff &amp; Audit History
        </p>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {request.handoffHistory.map((h) => (
            <div
              key={h.id}
              className="p-2.5 rounded-[10px] bg-[#0E1A2B] border border-[#243B55] text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#F1F5F9] inline-flex items-center gap-1">
                  {h.originalDepartment &&
                  h.proposedDepartment &&
                  h.originalDepartment !== h.proposedDepartment ? (
                    <>
                      {DEPARTMENT_BY_ID[h.originalDepartment]?.shortName}
                      <ArrowRight className="w-3 h-3 text-[#2DD4BF]" />
                      {DEPARTMENT_BY_ID[h.proposedDepartment]?.shortName}
                    </>
                  ) : (
                    DEPARTMENT_BY_ID[h.proposedDepartment]?.name || 'System'
                  )}
                </span>
                <span className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(h.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <p className="text-[#94A3B8]">{h.reason}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Schedule Consultation Modal */}
      {scheduleModalOpen && (
        <ScheduleConsultationModal
          isOpen={scheduleModalOpen}
          onClose={() => setScheduleModalOpen(false)}
          request={request}
          existingConsultation={consultation}
        />
      )}

      {/* Assign Support Staff Modal */}
      <Modal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Assign Support Department & Staff"
        subtitle={`Assign a coordinator or specialist to ${request.id}`}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="assign-dept"
              className="text-xs font-semibold text-[#E2E8F0] block"
            >
              Support Department
            </label>
            <select
              id="assign-dept"
              value={assignDeptId}
              onChange={(e) => {
                const next = e.target.value;
                setAssignDeptId(next);
                setAssignStaffName(
                  DEPARTMENT_STAFF[next]?.[0] || 'Assigned Coordinator'
                );
              }}
              className="w-full px-3 py-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label
              htmlFor="assign-staff"
              className="text-xs font-semibold text-[#E2E8F0] block"
            >
              Assigned Support Staff
            </label>
            <select
              id="assign-staff"
              value={assignStaffName}
              onChange={(e) => setAssignStaffName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            >
              {(DEPARTMENT_STAFF[assignDeptId] || ['Assigned Coordinator']).map(
                (st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                )
              )}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setAssignModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Save Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Propose Alternative Reschedule Time Modal */}
      <Modal
        isOpen={proposeAltOpen}
        onClose={() => setProposeAltOpen(false)}
        title="Propose Alternative Consultation Time"
      >
        <form onSubmit={handleProposeAltSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#E2E8F0] block">
                Alternative Date
              </label>
              <input
                type="date"
                required
                value={altDate}
                onChange={(e) => setAltDate(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#E2E8F0] block">
                Alternative Time
              </label>
              <input
                type="time"
                required
                value={altTime}
                onChange={(e) => setAltTime(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setProposeAltOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Send Alternative Time
            </Button>
          </div>
        </form>
      </Modal>

      {/* Decline Reschedule Modal */}
      <Modal
        isOpen={declineOpen}
        onClose={() => setDeclineOpen(false)}
        title="Decline Reschedule Request"
      >
        <form onSubmit={handleDeclineSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#E2E8F0] block">
              Explanation shown to student *
            </label>
            <textarea
              rows={3}
              required
              value={declineNote}
              onChange={(e) => setDeclineNote(e.target.value)}
              className="w-full p-3 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeclineOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Decline &amp; Keep Original Time
            </Button>
          </div>
        </form>
      </Modal>

      {/* Propose Alternative Department Modal */}
      <Modal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        title="Propose Alternative Department"
        subtitle="Warm handoff: the original request and history are preserved, and the student must approve before transfer."
      >
        <form onSubmit={handleProposeSubmit} className="space-y-4">
          <div className="p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] text-sm">
            <span className="text-xs text-[#94A3B8] block">Original department</span>
            <strong className="text-[#F1F5F9]">{currentDept?.name}</strong>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="alt-dept-select"
              className="text-xs font-semibold text-[#E2E8F0] block"
            >
              Alternative department
            </label>
            <select
              id="alt-dept-select"
              value={altDeptId}
              onChange={(e) => {
                const nextId = e.target.value;
                setAltDeptId(nextId);
                setTransferReason(
                  `This request requires assistance from the ${
                    DEPARTMENT_BY_ID[nextId]?.name || 'selected'
                  } team.`
                );
              }}
              className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            >
              {DEPARTMENTS.filter((d) => d.id !== request.departmentId).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="transfer-reason"
              className="text-xs font-semibold text-[#E2E8F0] block"
            >
              Reason shown to student
            </label>
            <textarea
              id="transfer-reason"
              rows={3}
              required
              value={transferReason}
              onChange={(e) => setTransferReason(e.target.value)}
              className="w-full p-3 rounded-[11px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setTransferModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="amber">
              Propose Transfer
            </Button>
          </div>
        </form>
      </Modal>

      {/* Request More Info Modal */}
      <Modal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        title="Request Additional Information"
        subtitle="Send a respectful, concise question to the student."
      >
        <form onSubmit={handleInfoSubmit} className="space-y-4">
          <textarea
            rows={3}
            required
            value={infoQuestion}
            onChange={(e) => setInfoQuestion(e.target.value)}
            className="w-full p-3 rounded-[11px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setInfoModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Send Question
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
