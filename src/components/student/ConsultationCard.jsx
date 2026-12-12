import React, { useState } from 'react';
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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Modal } from '../ui/Primitives';

function getTodayDateString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function statusBadgeVariant(status) {
  if (status === 'Confirmed' || status === 'Completed') return 'emerald';
  if (status === 'In Progress') return 'teal';
  if (status === 'Reschedule Requested' || status === 'Scheduled' || status === 'Requested') {
    return 'amber';
  }
  if (status === 'Cancelled' || status === 'Student Did Not Attend') return 'red';
  return 'neutral';
}

export function ConsultationCard({ consultation }) {
  const { studentRequestReschedule, studentCancelConsultation } = useApp();

  const [reschedOpen, setReschedOpen] = useState(false);
  const [reschedReason, setReschedReason] = useState('');
  const [reschedDate, setReschedDate] = useState(consultation.date || getTodayDateString());
  const [reschedTime, setReschedTime] = useState(consultation.time || '15:00');
  const [reschedMessage, setReschedMessage] = useState('');
  const [reschedErr, setReschedErr] = useState('');

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);

  if (!consultation) return null;

  const isConfirmedOrLive =
    consultation.status === 'Confirmed' || consultation.status === 'In Progress';
  const isFinal =
    consultation.status === 'Cancelled' ||
    consultation.status === 'Completed' ||
    consultation.status === 'Student Did Not Attend';

  const isSampleDemoLink =
    consultation.meetingLink?.includes('demo-sample-room') ||
    consultation.meetingLink?.includes('example');

  const headline =
    consultation.status === 'Confirmed' || consultation.status === 'In Progress'
      ? 'YOUR CONSULTATION IS CONFIRMED'
      : consultation.status === 'Completed'
      ? 'CONSULTATION COMPLETED'
      : consultation.status === 'Cancelled'
      ? 'APPOINTMENT CANCELLED'
      : consultation.status === 'Reschedule Requested'
      ? 'RESCHEDULE REQUEST SENT'
      : `CONSULTATION ${consultation.status.toUpperCase()}`;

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
          <span className="text-[#94A3B8] block">Request / Dept</span>
          <strong className="text-[#F1F5F9] mt-0.5 block">
            {consultation.requestId}
          </strong>
          <span className="text-[#5EEAD4]">{consultation.department}</span>
        </div>

        <div className="p-3 rounded-[11px] bg-[#0E1A2B] border border-[#243B55]">
          <span className="text-[#94A3B8] flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-[#2DD4BF]" />
            Assigned Support Staff
          </span>
          <strong className="text-[#F1F5F9] mt-0.5 block">
            {consultation.assignedStaff}
          </strong>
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

      {/* Mode-Specific Instructions / Join Button */}
      {consultation.consultationType === 'Online' && (
        <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-2.5">
          {isConfirmedOrLive ? (
            consultation.meetingLink ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold text-[#F1F5F9] flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-[#2DD4BF]" />
                    External Consultation Room Ready
                    {isSampleDemoLink && (
                      <Badge variant="demo">Demo Sample Link</Badge>
                    )}
                  </p>
                  <p className="text-xs text-[#5EEAD4] break-all">
                    {consultation.meetingLink}
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    Opens in a new browser tab. CampusConnect does not host video calls directly.
                  </p>
                </div>
                <a
                  href={consultation.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[11px] bg-[#168B8A] hover:bg-[#1AA19F] text-white text-sm font-semibold shadow-sm shrink-0 transition-colors"
                >
                  Join Consultation
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ) : (
              <p className="text-xs text-[#FBBF24]">
                Meeting link has not yet been configured by your coordinator. Please check back shortly or contact support.
              </p>
            )
          ) : (
            <p className="text-xs text-[#94A3B8]">
              {consultation.status === 'Completed'
                ? 'This online consultation has been marked as completed.'
                : consultation.status === 'Cancelled'
                ? 'This consultation was cancelled; the meeting link is inactive.'
                : `Online join link will appear once status is Confirmed (current: ${consultation.status}).`}
            </p>
          )}
          {consultation.instructions && (
            <p className="text-xs text-[#CBD5E1] pt-2 border-t border-[#243B55]">
              <strong>Coordinator notes:</strong> {consultation.instructions}
            </p>
          )}
        </div>
      )}

      {consultation.consultationType === 'In-person' && (
        <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-1.5 text-xs">
          <p className="font-semibold text-[#F1F5F9] flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#2DD4BF]" />
            In-Person Location &amp; Room Details
          </p>
          <p className="text-sm font-medium text-[#5EEAD4]">
            {consultation.location || 'Campus Support Centre'}
          </p>
          {consultation.instructions && (
            <p className="text-[#CBD5E1] pt-1">
              <strong>Instructions:</strong> {consultation.instructions}
            </p>
          )}
        </div>
      )}

      {consultation.consultationType === 'Phone' && (
        <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-1.5 text-xs">
          <p className="font-semibold text-[#F1F5F9] flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-[#2DD4BF]" />
            Scheduled Phone Callback Details
          </p>
          <p className="text-[#E2E8F0]">
            Scheduled for <strong>{consultation.date}</strong> at{' '}
            <strong>{consultation.time}</strong> ({consultation.duration} min) with{' '}
            <strong>{consultation.assignedStaff}</strong>.
          </p>
          <p className="text-[#CBD5E1]">
            <strong>Callback instructions:</strong>{' '}
            {consultation.instructions || 'Coordinator will call your registered contact number.'}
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

      {/* Post-consultation outcome notice */}
      {consultation.status === 'Completed' && (
        <div className="p-3 rounded-[11px] bg-[#10332A] border border-[#1D6B53] text-xs text-[#34D399] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            Your consultation was completed on {consultation.date}. If you need follow-up support, you can submit a new request anytime.
          </span>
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
              <span className="text-[#94A3B8] block">Support Staff</span>
              <strong className="text-[#F1F5F9]">{consultation.assignedStaff}</strong>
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
                  <p className="text-[#CBD5E1] pt-1">{entry.note}</p>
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
