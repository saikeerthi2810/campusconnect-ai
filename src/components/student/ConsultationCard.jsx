import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  Phone,
  ExternalLink,
  RefreshCw,
  XCircle,
  Info,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Star,
  MessageSquareHeart,
  Navigation,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Modal } from '../ui/Primitives';

function getTodayDateString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function getCountdownLabel(dateStr, timeStr) {
  if (!dateStr || !timeStr) return null;
  const target = new Date(`${dateStr}T${timeStr}:00`);
  if (Number.isNaN(target.getTime())) return null;
  const diffMs = target.getTime() - Date.now();
  if (diffMs <= 0) return 'Session time reached / in window';
  const totalMins = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hrs = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  if (days > 0) return `Reminder: Starts in ${days}d ${hrs}h`;
  if (hrs > 0) return `Approaching soon: Starts in ${hrs}h ${mins}m`;
  return `Starting shortly: In ${mins} minutes`;
}

export function statusBadgeVariant(status) {
  if (status === 'Confirmed' || status === 'Completed') return 'emerald';
  if (status === 'In Progress') return 'teal';
  if (
    status === 'Reschedule Requested' ||
    status === 'Scheduled' ||
    status === 'Requested'
  ) {
    return 'amber';
  }
  if (status === 'Cancelled' || status === 'Student Did Not Attend') return 'red';
  return 'neutral';
}

export function ConsultationCard({ consultation }) {
  const {
    feedbackList,
    studentRequestReschedule,
    studentCancelConsultation,
    submitStudentFeedback,
    addToast,
  } = useApp();

  const [copied, setCopied] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  const [reschedOpen, setReschedOpen] = useState(false);
  const [reschedReason, setReschedReason] = useState('');
  const [reschedDate, setReschedDate] = useState(
    consultation.date || getTodayDateString()
  );
  const [reschedTime, setReschedTime] = useState(consultation.time || '15:00');
  const [reschedMessage, setReschedMessage] = useState('');
  const [reschedErr, setReschedErr] = useState('');

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Feedback form state
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [fbRating, setFbRating] = useState(5);
  const [fbHelpful, setFbHelpful] = useState('Yes');
  const [fbComfortable, setFbComfortable] = useState('Yes');
  const [fbAnother, setFbAnother] = useState('Not sure');
  const [fbComments, setFbComments] = useState('');
  const [fbSubmittedDone, setFbSubmittedDone] = useState(false);

  const countdown = useMemo(
    () => getCountdownLabel(consultation?.date, consultation?.time),
    [consultation?.date, consultation?.time]
  );

  if (!consultation) return null;

  const existingFeedback = feedbackList.find(
    (f) => f.appointmentId === consultation.appointmentId
  );

  const isDetailsVisible = [
    'Confirmed',
    'In Progress',
    'Completed',
    'Student Did Not Attend',
  ].includes(consultation.status);
  const isConfirmedOrLive =
    consultation.status === 'Confirmed' || consultation.status === 'In Progress';
  const isFinal =
    consultation.status === 'Cancelled' ||
    consultation.status === 'Completed' ||
    consultation.status === 'Student Did Not Attend';

  const isDemoLink =
    Boolean(consultation.isDemoLink) ||
    consultation.meetingLink?.includes('demo.campusconnect.edu') ||
    consultation.meetingLink?.includes('demo-sample');

  const headline =
    consultation.status === 'Confirmed' || consultation.status === 'In Progress'
      ? 'YOUR CONSULTATION IS CONFIRMED'
      : consultation.status === 'Completed'
      ? 'CONSULTATION COMPLETED'
      : consultation.status === 'Student Did Not Attend'
      ? 'APPOINTMENT RECORD (DID NOT ATTEND)'
      : consultation.status === 'Cancelled'
      ? 'APPOINTMENT CANCELLED'
      : consultation.status === 'Reschedule Requested'
      ? 'RESCHEDULE REQUEST SENT'
      : `CONSULTATION ${consultation.status.toUpperCase()}`;

  const handleCopyLink = async () => {
    if (!consultation.meetingLink) return;
    try {
      await navigator.clipboard.writeText(consultation.meetingLink);
    } catch {
      // ignore clipboard restrictions
    }
    setCopied(true);
    addToast({
      title: 'Meeting link copied',
      description: isDemoLink
        ? 'Copied simulated DEMO ONLY link to clipboard.'
        : 'Copied meeting URL to clipboard.',
      type: 'info',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitReschedule = (e) => {
    e.preventDefault();
    if (!reschedReason.trim() || !reschedDate || !reschedTime) {
      setReschedErr('Please provide a reason, preferred date, and preferred time.');
      return;
    }
    if (reschedDate < getTodayDateString()) {
      setReschedErr('Preferred date cannot be in the past.');
      return;
    }
    setReschedErr('');
    studentRequestReschedule(consultation.appointmentId, {
      reason: reschedReason.trim(),
      preferredDate: reschedDate,
      preferredTime: reschedTime,
      message: reschedMessage.trim(),
    });
    setReschedOpen(false);
  };

  const handleConfirmCancel = () => {
    studentCancelConsultation(
      consultation.appointmentId,
      cancelReason.trim() || 'Student cancelled via My Requests.'
    );
    setCancelOpen(false);
  };

  const handleSubmitFeedback = (e) => {
    e.preventDefault();
    const res = submitStudentFeedback({
      appointmentId: consultation.appointmentId,
      requestId: consultation.requestId,
      studentId: consultation.studentId,
      departmentId: consultation.departmentId,
      assignedStaff: consultation.assignedStaff,
      rating: fbRating,
      helpful: fbHelpful,
      comfortable: fbComfortable,
      anotherSession: fbAnother,
      comments: fbComments,
    });
    if (res.ok) {
      setFbSubmittedDone(true);
    }
  };

  return (
    <div
      className={`rounded-[16px] p-5 border-2 space-y-4 ${
        consultation.status === 'Cancelled'
          ? 'bg-[#3B1519]/25 border-[#7F2930]'
          : consultation.status === 'Completed'
          ? 'bg-[#10332A]/35 border-[#1D6B53]'
          : 'bg-[#133840]/45 border-[#2DD4BF]/50'
      }`}
    >
      {/* Top Status Banner */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#243B55] pb-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
            {headline}
          </span>
          <h3 className="text-base font-bold text-[#F1F5F9] mt-0.5">
            {consultation.department} • {consultation.consultationType} Consultation
          </h3>
          {isConfirmedOrLive && countdown && (
            <p className="text-xs text-[#5EEAD4] mt-1 flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5" />
              {countdown}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusBadgeVariant(consultation.status)}>
            {consultation.status}
          </Badge>
          <span className="font-mono text-xs text-[#94A3B8]">
            {consultation.appointmentId}
          </span>
        </div>
      </div>

      {/* Key Consultation Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-[11px] bg-[#0E1A2B] border border-[#243B55]">
          <span className="text-[#94A3B8] block">Department</span>
          <strong className="text-[#F1F5F9] mt-0.5 block">
            {consultation.department}
          </strong>
          <span className="text-[#94A3B8]">{consultation.requestId}</span>
        </div>

        <div className="p-3 rounded-[11px] bg-[#0E1A2B] border border-[#243B55]">
          <span className="text-[#94A3B8] flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-[#2DD4BF]" />
            Counsellor / Staff
          </span>
          {isDetailsVisible ? (
            <>
              <strong className="text-[#F1F5F9] mt-0.5 block">
                {consultation.assignedStaff}
              </strong>
              {consultation.counsellorDesignation && (
                <span className="text-[#5EEAD4] block">
                  {consultation.counsellorDesignation}
                </span>
              )}
            </>
          ) : (
            <strong className="text-[#94A3B8] mt-0.5 block font-medium">
              Awaiting confirmation
            </strong>
          )}
        </div>

        <div className="p-3 rounded-[11px] bg-[#0E1A2B] border border-[#243B55]">
          <span className="text-[#94A3B8] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#2DD4BF]" />
            Date &amp; Time
          </span>
          <strong className="text-[#5EEAD4] mt-0.5 block">
            {consultation.date} at {consultation.time}
          </strong>
          <span className="text-[#94A3B8] flex items-center gap-1 mt-0.5">
            <Clock className="w-3 h-3" /> {consultation.duration} minutes
          </span>
        </div>

        <div className="p-3 rounded-[11px] bg-[#0E1A2B] border border-[#243B55]">
          <span className="text-[#94A3B8] block">Consultation Mode</span>
          <strong className="text-[#F1F5F9] mt-0.5 flex items-center gap-1.5">
            {consultation.consultationType === 'Online' ? (
              <Video className="w-3.5 h-3.5 text-[#2DD4BF]" />
            ) : consultation.consultationType === 'In-person' ? (
              <MapPin className="w-3.5 h-3.5 text-[#2DD4BF]" />
            ) : (
              <Phone className="w-3.5 h-3.5 text-[#2DD4BF]" />
            )}
            {consultation.consultationType}
          </strong>
        </div>
      </div>

      {/* BEFORE CONFIRMATION: Hide all counsellor details, URLs, locations & callback instructions */}
      {!isDetailsVisible && (
        <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] text-xs leading-relaxed">
          {consultation.status === 'Cancelled' ? (
            <p className="text-[#F87171]">
              This appointment has been cancelled. Counsellor details, meeting links, and venue instructions are hidden.
            </p>
          ) : consultation.status === 'Reschedule Requested' ? (
            <p className="text-[#FDE68A]">
              Your consultation is awaiting coordinator reconfirmation for the requested reschedule. Counsellor details and consultation instructions will appear once reconfirmed.
            </p>
          ) : (
            <p className="text-[#CBD5E1]">
              Your consultation request is awaiting coordinator confirmation. Counsellor details and consultation instructions will be available once your appointment is confirmed.
            </p>
          )}
        </div>
      )}

      {/* FEATURE 1: ONLINE CONSULTATION – MEETING LINK (ONLY WHEN DETAILS VISIBLE) */}
      {isDetailsVisible && consultation.consultationType === 'Online' && (
        <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-3">
          {isConfirmedOrLive ? (
            consultation.meetingLink ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#F1F5F9] flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-[#2DD4BF]" />
                    Online Consultation Link
                  </p>
                  {isDemoLink ? (
                    <Badge variant="amber">DEMO ONLY • SIMULATED LINK</Badge>
                  ) : (
                    <Badge variant="emerald">Configured Meeting Link</Badge>
                  )}
                </div>

                <div className="p-3 rounded-[10px] bg-[#122033] border border-[#243B55] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#5EEAD4] break-all">
                    {consultation.meetingLink}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleCopyLink}
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#34D399]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#2DD4BF]" />
                          Copy Meeting Link
                        </>
                      )}
                    </Button>
                    <a
                      href={consultation.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[10px] bg-[#168B8A] hover:bg-[#1AA19F] text-white text-xs font-semibold shadow-sm transition-colors"
                    >
                      Join Consultation
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <p className="text-[11px] text-[#94A3B8]">
                  {isDemoLink
                    ? 'DEMO ONLY: This is a simulated placeholder link for prototype demonstration, not a live Google Meet or Zoom room. Real meetings require provider integration.'
                    : 'Opens the configured external meeting URL in a new browser tab. CampusConnect does not host video calls itself.'}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#FBBF24]">
                Meeting link has not yet been configured by your coordinator.
              </p>
            )
          ) : (
            <div className="space-y-1">
              <p className="text-xs text-[#94A3B8]">
                {consultation.status === 'Completed'
                  ? 'This online consultation has been marked as completed.'
                  : 'Historical record: Student Did Not Attend. Join link is inactive.'}
              </p>
              {consultation.meetingLink && (
                <p className="text-[11px] font-mono text-[#64748B] break-all">
                  Recorded link: {consultation.meetingLink}
                </p>
              )}
            </div>
          )}
          {consultation.instructions && (
            <p className="text-xs text-[#CBD5E1] pt-2 border-t border-[#243B55]">
              <strong>Coordinator notes:</strong> {consultation.instructions}
            </p>
          )}
        </div>
      )}

      {/* FEATURE 2: IN-PERSON CONSULTATION – COUNSELLOR AND LOCATION DETAILS */}
      {isDetailsVisible && consultation.consultationType === 'In-person' && (
        <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[#F1F5F9] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#2DD4BF]" />
              In-Person Venue &amp; Counsellor Details
            </p>
            <Badge variant="demo">Demo Campus Venue</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-[#122033] p-3 rounded-[10px] border border-[#243B55]">
            <div>
              <span className="text-[#94A3B8] block">University Location</span>
              <strong className="text-[#5EEAD4]">
                {consultation.location || 'Student Wellness Centre'}
              </strong>
            </div>
            <div>
              <span className="text-[#94A3B8] block">Building &amp; Block</span>
              <strong className="text-[#F1F5F9]">
                {[consultation.buildingName, consultation.block]
                  .filter(Boolean)
                  .join(' • ') || 'A Block'}
              </strong>
            </div>
            <div>
              <span className="text-[#94A3B8] block">Floor &amp; Room</span>
              <strong className="text-[#F1F5F9]">
                {[
                  consultation.floor,
                  consultation.roomNumber ? `Room ${consultation.roomNumber}` : '',
                ]
                  .filter(Boolean)
                  .join(', ') || '3rd Floor, Room 304'}
              </strong>
            </div>
            <div>
              <span className="text-[#94A3B8] block">Official Contact (Demo)</span>
              <strong className="text-[#E2E8F0]">
                {consultation.contactNumber || '+91 90000 12345 (Demo)'}
              </strong>
            </div>
            {consultation.instructions && (
              <div className="sm:col-span-2">
                <span className="text-[#94A3B8] block">Special Instructions</span>
                <span className="text-[#CBD5E1]">{consultation.instructions}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setLocationModalOpen(true)}
            >
              <Navigation className="w-3.5 h-3.5 text-[#2DD4BF]" />
              View Location
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setContactModalOpen(true)}
            >
              <Phone className="w-3.5 h-3.5 text-[#2DD4BF]" />
              Contact Counsellor
            </Button>
          </div>
        </div>
      )}

      {/* PHONE CONSULTATION */}
      {isDetailsVisible && consultation.consultationType === 'Phone' && (
        <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-1.5 text-xs">
          <p className="font-semibold text-[#F1F5F9] flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-[#2DD4BF]" />
            Scheduled Phone Callback Details
          </p>
          <p className="text-[#E2E8F0]">
            Scheduled for <strong>{consultation.date}</strong> at{' '}
            <strong>{consultation.callbackTime || consultation.time}</strong> (
            {consultation.duration} min) with{' '}
            <strong>{consultation.assignedStaff}</strong>
            {consultation.counsellorDesignation
              ? ` (${consultation.counsellorDesignation})`
              : ''}
            .
          </p>
          <p className="text-[#CBD5E1]">
            <strong>Callback instructions:</strong>{' '}
            {consultation.instructions ||
              'Coordinator will call your registered contact number.'}
          </p>
        </div>
      )}

      {/* Reschedule Coordinator Response Banner */}
      {consultation.rescheduleRequest && (
        <div className="p-3 rounded-[11px] bg-[#33250B]/70 border border-[#6B4C12] text-xs text-[#FDE68A]">
          {consultation.rescheduleRequest.decision === 'pending' ? (
            <span>
              <strong>Reschedule Requested:</strong> You requested{' '}
              {consultation.rescheduleRequest.preferredDate} at{' '}
              {consultation.rescheduleRequest.preferredTime} — awaiting coordinator review.
            </span>
          ) : (
            <span>
              <strong>Reschedule Update:</strong>{' '}
              {consultation.rescheduleRequest.coordinatorResponse}
            </span>
          )}
        </div>
      )}

      {/* FEATURE 3: POST-CONSULTATION STUDENT FEEDBACK */}
      {consultation.status === 'Completed' && (
        <div className="p-4 rounded-[14px] bg-[#10332A]/70 border border-[#1D6B53] space-y-3">
          {existingFeedback ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="emerald">Feedback Submitted</Badge>
                  <span className="text-xs font-semibold text-[#F1F5F9] flex items-center gap-1">
                    {existingFeedback.rating}/5
                    <Star className="w-3.5 h-3.5 fill-[#FBBF24] text-[#FBBF24]" />
                  </span>
                </div>
                <p className="text-xs text-[#CBD5E1]">
                  Thank you for sharing your experience. Your feedback helps us improve student support services.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#34D399] flex items-center gap-1.5">
                  <MessageSquareHeart className="w-4 h-4" />
                  Consultation Completed • Optional Feedback
                </p>
                <p className="text-xs text-[#CBD5E1]">
                  How was your counselling experience with {consultation.assignedStaff}? Your input helps improve student support.
                </p>
              </div>
              <Button
                variant="teal"
                size="sm"
                onClick={() => {
                  setFbSubmittedDone(false);
                  setFeedbackOpen(true);
                }}
              >
                <Star className="w-3.5 h-3.5" />
                Share Your Feedback
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {!isFinal && (
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setReschedOpen(true)}
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#2DD4BF]" />
              Request Reschedule
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCancelOpen(true)}
              className="text-[#F87171] hover:text-[#F87171]"
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancel Appointment
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDetailsOpen(true)}
        >
          <Info className="w-3.5 h-3.5" />
          View Appointment Details
        </Button>
      </div>

      {/* View Location Modal */}
      <Modal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        title="Campus Consultation Location"
        subtitle={consultation.department}
      >
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-[14px] bg-[#0E1A2B] border border-[#243B55] space-y-2.5">
            <div>
              <span className="text-[#94A3B8] block">University Location</span>
              <strong className="text-base text-[#5EEAD4]">
                {consultation.location || 'Student Wellness Centre'}
              </strong>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#243B55]">
              <div>
                <span className="text-[#94A3B8] block">Building Name</span>
                <strong className="text-[#F1F5F9]">
                  {consultation.buildingName || 'Student Wellness Building'}
                </strong>
              </div>
              <div>
                <span className="text-[#94A3B8] block">Block</span>
                <strong className="text-[#F1F5F9]">
                  {consultation.block || 'A Block'}
                </strong>
              </div>
              <div>
                <span className="text-[#94A3B8] block">Floor</span>
                <strong className="text-[#F1F5F9]">
                  {consultation.floor || '3rd Floor'}
                </strong>
              </div>
              <div>
                <span className="text-[#94A3B8] block">Room Number</span>
                <strong className="text-[#F1F5F9]">
                  Room {consultation.roomNumber || '304'}
                </strong>
              </div>
            </div>
          </div>
          {consultation.instructions && (
            <p className="text-[#CBD5E1]">
              <strong>Arrival instructions:</strong> {consultation.instructions}
            </p>
          )}
          <div className="flex justify-end">
            <Button onClick={() => setLocationModalOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>

      {/* Contact Counsellor Modal */}
      <Modal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title="Contact Assigned Counsellor"
        subtitle="Fictional demonstration contact details"
      >
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-[14px] bg-[#0E1A2B] border border-[#243B55] space-y-2">
            <p className="text-sm font-bold text-[#F1F5F9]">
              {consultation.assignedStaff}
            </p>
            <p className="text-[#5EEAD4]">
              {consultation.counsellorDesignation || 'Student Counsellor'} •{' '}
              {consultation.department}
            </p>
            <div className="pt-2 border-t border-[#243B55] flex items-center justify-between gap-2">
              <span className="text-[#94A3B8]">Official Contact (Demo):</span>
              <strong className="text-sm text-[#F1F5F9]">
                {consultation.contactNumber || '+91 90000 12345 (Demo)'}
              </strong>
            </div>
          </div>
          <p className="text-[#94A3B8]">
            This is a fictional demonstration number for prototype review. For urgent after-hours support, visit the Help page.
          </p>
          <div className="flex justify-end">
            <Button onClick={() => setContactModalOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>

      {/* Post-Consultation Feedback Modal */}
      <Modal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        title="How was your counselling experience?"
        subtitle={`Optional feedback for ${consultation.assignedStaff} (${consultation.appointmentId})`}
      >
        {fbSubmittedDone || existingFeedback ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 rounded-2xl bg-[#10332A] border border-[#1D6B53] text-[#34D399] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-[#F1F5F9] max-w-md mx-auto">
              Thank you for sharing your experience. Your feedback helps us improve student support services.
            </p>
            <Button variant="teal" onClick={() => setFeedbackOpen(false)}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmitFeedback} className="space-y-4 text-xs">
            {/* Q1: 1-5 Star Rating */}
            <div className="space-y-1.5">
              <label className="font-semibold text-[#E2E8F0] block">
                1. How would you rate your overall experience?
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    onClick={() => setFbRating(star)}
                    className="p-1.5 rounded-lg hover:bg-[#172940] cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= fbRating
                          ? 'fill-[#FBBF24] text-[#FBBF24]'
                          : 'text-[#475569]'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-[#94A3B8] ml-1">{fbRating} / 5</span>
              </div>
            </div>

            {/* Q2: Helpful */}
            <div className="space-y-1.5">
              <span className="font-semibold text-[#E2E8F0] block">
                2. Was the counsellor helpful?
              </span>
              <div className="grid grid-cols-3 gap-2">
                {['Yes', 'Partially', 'No'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFbHelpful(opt)}
                    className={`py-2 rounded-[10px] border font-semibold cursor-pointer ${
                      fbHelpful === opt
                        ? 'bg-[#133840] border-[#2DD4BF] text-[#5EEAD4]'
                        : 'bg-[#0E1A2B] border-[#243B55] text-[#CBD5E1]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Q3: Comfortable */}
            <div className="space-y-1.5">
              <span className="font-semibold text-[#E2E8F0] block">
                3. Did you feel comfortable during the consultation?
              </span>
              <div className="grid grid-cols-3 gap-2">
                {['Yes', 'Partially', 'No'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFbComfortable(opt)}
                    className={`py-2 rounded-[10px] border font-semibold cursor-pointer ${
                      fbComfortable === opt
                        ? 'bg-[#133840] border-[#2DD4BF] text-[#5EEAD4]'
                        : 'bg-[#0E1A2B] border-[#243B55] text-[#CBD5E1]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Q4: Another session */}
            <div className="space-y-1.5">
              <span className="font-semibold text-[#E2E8F0] block">
                4. Would you like another counselling session?
              </span>
              <div className="grid grid-cols-3 gap-2">
                {['Yes', 'No', 'Not sure'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFbAnother(opt)}
                    className={`py-2 rounded-[10px] border font-semibold cursor-pointer ${
                      fbAnother === opt
                        ? 'bg-[#133840] border-[#2DD4BF] text-[#5EEAD4]'
                        : 'bg-[#0E1A2B] border-[#243B55] text-[#CBD5E1]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Q5: Additional comments */}
            <div className="space-y-1.5">
              <label
                htmlFor={`fb-comments-${consultation.appointmentId}`}
                className="font-semibold text-[#E2E8F0] block"
              >
                5. Additional comments (Optional)
              </label>
              <textarea
                id={`fb-comments-${consultation.appointmentId}`}
                rows={3}
                value={fbComments}
                onChange={(e) => setFbComments(e.target.value)}
                placeholder="Share anything else about how the session felt..."
                className="w-full p-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#243B55]">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setFeedbackOpen(false)}
              >
                Close
              </Button>
              <Button type="submit" variant="teal">
                Submit Feedback
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Reschedule Form Modal */}
      <Modal
        isOpen={reschedOpen}
        onClose={() => setReschedOpen(false)}
        title="Request Appointment Reschedule"
        subtitle="Your current appointment remains on record until the coordinator confirms a new time."
      >
        <form onSubmit={handleSubmitReschedule} className="space-y-4">
          {reschedErr && (
            <div className="p-3 rounded-[10px] bg-[#3B1519] border border-[#7F2930] text-xs text-[#F87171]">
              {reschedErr}
            </div>
          )}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#E2E8F0] block">
              Reason for rescheduling *
            </label>
            <input
              type="text"
              required
              value={reschedReason}
              onChange={(e) => setReschedReason(e.target.value)}
              placeholder="e.g., Lab exam conflict at this time"
              className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#E2E8F0] block">
                Preferred date *
              </label>
              <input
                type="date"
                required
                min={getTodayDateString()}
                value={reschedDate}
                onChange={(e) => setReschedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#E2E8F0] block">
                Preferred time *
              </label>
              <input
                type="time"
                required
                value={reschedTime}
                onChange={(e) => setReschedTime(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#E2E8F0] block">
              Optional message
            </label>
            <textarea
              rows={2}
              value={reschedMessage}
              onChange={(e) => setReschedMessage(e.target.value)}
              placeholder="Any availability windows that work best..."
              className="w-full p-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setReschedOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Submit Reschedule Request
            </Button>
          </div>
        </form>
      </Modal>

      {/* Cancel Appointment Confirmation Modal */}
      <Modal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Appointment?"
        subtitle="Cancelling frees up this time slot for other students."
      >
        <div className="space-y-4">
          <div className="p-3 rounded-[11px] bg-[#3B1519]/50 border border-[#7F2930] flex items-start gap-2 text-xs text-[#F87171]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              You are about to cancel your {consultation.department} consultation on{' '}
              <strong>{consultation.date}</strong> at <strong>{consultation.time}</strong>.
            </span>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#E2E8F0] block">
              Reason (optional)
            </label>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g., No longer needed or prefer to rebook later"
              className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCancelOpen(false)}>
              Keep Appointment
            </Button>
            <Button variant="danger" onClick={handleConfirmCancel}>
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </Modal>

      {/* View Full Appointment Details & History Modal */}
      <Modal
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title={`Appointment Details • ${consultation.appointmentId}`}
        subtitle={`Linked Request: ${consultation.requestId}`}
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55]">
            <div>
              <span className="text-[#94A3B8] block">Department</span>
              <strong className="text-[#F1F5F9]">{consultation.department}</strong>
            </div>
            <div>
              <span className="text-[#94A3B8] block">Counsellor &amp; Designation</span>
              <strong className="text-[#F1F5F9]">
                {isDetailsVisible ? (
                  <>
                    {consultation.assignedStaff}
                    {consultation.counsellorDesignation
                      ? ` (${consultation.counsellorDesignation})`
                      : ''}
                  </>
                ) : (
                  <span className="text-[#94A3B8] font-medium">
                    Awaiting coordinator confirmation
                  </span>
                )}
              </strong>
            </div>
            <div>
              <span className="text-[#94A3B8] block">Mode &amp; Duration</span>
              <strong className="text-[#F1F5F9]">
                {consultation.consultationType} • {consultation.duration} min
              </strong>
            </div>
            <div>
              <span className="text-[#94A3B8] block">Current Status</span>
              <Badge variant={statusBadgeVariant(consultation.status)}>
                {consultation.status}
              </Badge>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-[#F1F5F9] uppercase tracking-wider">
              Appointment History
            </p>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {(consultation.history || []).map((entry) => (
                <div
                  key={entry.id}
                  className="p-2.5 rounded-[10px] bg-[#0E1A2B] border border-[#243B55] space-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant={statusBadgeVariant(entry.status)}>
                      {entry.status}
                    </Badge>
                    <span className="text-[11px] text-[#94A3B8]">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#CBD5E1] pt-1">
                    {isDetailsVisible
                      ? entry.note
                      : 'Consultation details and coordinator assignment will be revealed once confirmed.'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={() => setDetailsOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
