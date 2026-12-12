import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  Phone,
  AlertCircle,
  CheckCircle2,
  Link2,
} from 'lucide-react';
import { DEPARTMENTS, DEPARTMENT_BY_ID, DEPARTMENT_STAFF } from '../../data/departments';
import { checkConsultationConflict } from '../../services/appointmentService';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Modal } from '../ui/Primitives';

function getTodayDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getTomorrowDateString() {
  const d = new Date(Date.now() + 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isValidHttpUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ScheduleConsultationModal({
  isOpen,
  onClose,
  request,
  existingConsultation = null,
}) {
  const { appointments, coordinatorScheduleConsultation } = useApp();

  const initialDept = existingConsultation?.departmentId || request?.departmentId || 'counselling';
  const staffOptionsFor = (deptId) =>
    DEPARTMENT_STAFF[deptId] || ['Assigned Support Coordinator'];

  const [departmentId, setDepartmentId] = useState(initialDept);
  const [assignedStaff, setAssignedStaff] = useState(
    existingConsultation?.assignedStaff ||
      request?.assignedStaff ||
      staffOptionsFor(initialDept)[0]
  );
  const [consultationType, setConsultationType] = useState(
    existingConsultation?.consultationType || 'Online'
  );
  const [date, setDate] = useState(
    existingConsultation?.date || getTomorrowDateString()
  );
  const [time, setTime] = useState(existingConsultation?.time || '14:00');
  const [duration, setDuration] = useState(
    existingConsultation?.duration || 30
  );
  const [meetingLink, setMeetingLink] = useState(
    existingConsultation?.meetingLink || ''
  );
  const [location, setLocation] = useState(
    existingConsultation?.location ||
      DEPARTMENT_BY_ID[initialDept]?.location ||
      ''
  );
  const [instructions, setInstructions] = useState(
    existingConsultation?.instructions || ''
  );
  const [initialStatus, setInitialStatus] = useState(
    existingConsultation?.status && existingConsultation.status !== 'Requested'
      ? existingConsultation.status
      : 'Confirmed'
  );
  const [selectedSlotId, setSelectedSlotId] = useState(
    existingConsultation?.slotId || ''
  );

  const [error, setError] = useState('');
  const [confirmStep, setConfirmStep] = useState(false);

  const openDeptSlots = useMemo(
    () =>
      appointments.filter(
        (s) =>
          s.departmentId === departmentId &&
          (s.bookingStatus === 'available' || s.bookedByRequestId === request?.id)
      ),
    [appointments, departmentId, request?.id]
  );

  const handleDepartmentChange = (nextDept) => {
    setDepartmentId(nextDept);
    const list = staffOptionsFor(nextDept);
    setAssignedStaff(list[0]);
    if (!existingConsultation?.location) {
      setLocation(DEPARTMENT_BY_ID[nextDept]?.location || '');
    }
    setSelectedSlotId('');
    setError('');
  };

  const handleApplySlot = (slotId) => {
    setSelectedSlotId(slotId);
    const slot = appointments.find((s) => s.id === slotId);
    if (!slot) return;
    setDate(slot.date);
    if (slot.time24) setTime(slot.time24);
    if (slot.duration) setDuration(slot.duration);
    if (slot.assignedStaff) setAssignedStaff(slot.assignedStaff);
    if (slot.format?.toLowerCase().includes('in-person')) {
      setConsultationType('In-person');
    } else if (slot.format?.toLowerCase().includes('phone')) {
      setConsultationType('Phone');
    }
    setError('');
  };

  const validateForm = () => {
    const today = getTodayDateString();
    if (!departmentId || !assignedStaff || !consultationType || !date || !time || !duration) {
      return 'Please complete all required consultation fields.';
    }
    if (date < today) {
      return 'Appointment date cannot be in the past.';
    }
    if (consultationType === 'Online') {
      if (!meetingLink.trim()) {
        return 'Online consultations require a valid Google Meet or Zoom URL.';
      }
      if (!isValidHttpUrl(meetingLink.trim())) {
        return 'Please enter a valid meeting URL starting with https:// or http://.';
      }
    }
    if (consultationType === 'In-person' && !location.trim()) {
      return 'In-person consultations require a campus location and room number.';
    }
    if (consultationType === 'Phone' && !instructions.trim()) {
      return 'Phone consultations require callback instructions (e.g., callback number or window).';
    }

    const conflict = checkConsultationConflict({
      requestId: request.id,
      assignedStaff,
      date,
      time,
      slotId: selectedSlotId || null,
    });
    if (conflict) return conflict;

    return '';
  };

  const handleProceedToConfirm = (e) => {
    e.preventDefault();
    const err = validateForm();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setConfirmStep(true);
  };

  const handleConfirmSave = () => {
    const res = coordinatorScheduleConsultation({
      requestId: request.id,
      studentId: request.studentId,
      departmentId,
      assignedStaff,
      consultationType,
      date,
      time,
      duration: Number(duration),
      meetingLink: consultationType === 'Online' ? meetingLink.trim() : '',
      location: consultationType === 'In-person' ? location.trim() : '',
      instructions: instructions.trim(),
      status: initialStatus,
      slotId: selectedSlotId || null,
    });

    if (!res.ok) {
      setError(res.error || 'Could not schedule consultation.');
      setConfirmStep(false);
      return;
    }
    setConfirmStep(false);
    onClose();
  };

  const staffList = staffOptionsFor(departmentId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setConfirmStep(false);
        onClose();
      }}
      title={
        confirmStep
          ? 'Confirm Consultation Schedule'
          : existingConsultation
          ? `Update Consultation (${existingConsultation.appointmentId})`
          : `Schedule Consultation for ${request?.id}`
      }
      subtitle={
        confirmStep
          ? 'Review the details below before notifying the student.'
          : `Student: ${request?.studentName} • ${request?.primaryNeed}`
      }
      maxWidth="max-w-2xl"
    >
      {confirmStep ? (
        <div className="space-y-5">
          <div className="rounded-[14px] bg-[#133840]/50 border border-[#1F5E66] p-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <Badge variant="teal">{initialStatus}</Badge>
              <span className="font-mono text-xs text-[#94A3B8]">
                {request?.id}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
              <div>
                <span className="text-[#94A3B8] block">Department</span>
                <strong className="text-[#F1F5F9]">
                  {DEPARTMENT_BY_ID[departmentId]?.name}
                </strong>
              </div>
              <div>
                <span className="text-[#94A3B8] block">Assigned Support Staff</span>
                <strong className="text-[#F1F5F9]">{assignedStaff}</strong>
              </div>
              <div>
                <span className="text-[#94A3B8] block">Date &amp; Time</span>
                <strong className="text-[#5EEAD4]">
                  {date} at {time} ({duration} min)
                </strong>
              </div>
              <div>
                <span className="text-[#94A3B8] block">Consultation Mode</span>
                <strong className="text-[#F1F5F9]">{consultationType}</strong>
              </div>
              {consultationType === 'Online' && (
                <div className="sm:col-span-2">
                  <span className="text-[#94A3B8] block">External Meeting Link</span>
                  <strong className="text-[#5EEAD4] break-all">{meetingLink}</strong>
                </div>
              )}
              {consultationType === 'In-person' && (
                <div className="sm:col-span-2">
                  <span className="text-[#94A3B8] block">Campus Location</span>
                  <strong className="text-[#F1F5F9]">{location}</strong>
                </div>
              )}
              {instructions && (
                <div className="sm:col-span-2">
                  <span className="text-[#94A3B8] block">Instructions</span>
                  <p className="text-[#E2E8F0]">{instructions}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2.5">
            <Button variant="ghost" onClick={() => setConfirmStep(false)}>
              Back &amp; Edit
            </Button>
            <Button variant="teal" onClick={handleConfirmSave}>
              <CheckCircle2 className="w-4 h-4" />
              Confirm &amp; Schedule Consultation
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleProceedToConfirm} className="space-y-4">
          {error && (
            <div className="p-3 rounded-[11px] bg-[#3B1519] border border-[#7F2930] text-xs text-[#F87171] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Optional Simulated Availability Slot Picker */}
          {openDeptSlots.length > 0 && (
            <div className="p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="slot-prefill"
                  className="text-xs font-semibold text-[#5EEAD4]"
                >
                  Quick-fill from simulated availability slots (optional)
                </label>
                <Badge variant="demo">DEMO SLOTS</Badge>
              </div>
              <select
                id="slot-prefill"
                value={selectedSlotId}
                onChange={(e) => handleApplySlot(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-xs text-[#F1F5F9]"
              >
                <option value="">-- Enter custom date/time or pick a slot --</option>
                {openDeptSlots.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} • {s.date} at {s.time} ({s.assignedStaff}) — {s.format}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="sched-dept"
                className="text-xs font-semibold text-[#E2E8F0] block"
              >
                Department *
              </label>
              <select
                id="sched-dept"
                value={departmentId}
                onChange={(e) => handleDepartmentChange(e.target.value)}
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
                htmlFor="sched-staff"
                className="text-xs font-semibold text-[#E2E8F0] block"
              >
                Assigned Support Staff *
              </label>
              <select
                id="sched-staff"
                value={assignedStaff}
                onChange={(e) => setAssignedStaff(e.target.value)}
                className="w-full px-3 py-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              >
                {staffList.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Consultation Type */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#E2E8F0] block">
              Consultation Type *
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'Online', icon: Video },
                { id: 'In-person', icon: MapPin },
                { id: 'Phone', icon: Phone },
              ].map((mode) => {
                const Icon = mode.icon;
                const active = consultationType === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setConsultationType(mode.id);
                      setError('');
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-[10px] border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#133840] border-[#2DD4BF] text-[#5EEAD4]'
                        : 'bg-[#0E1A2B] border-[#243B55] text-[#CBD5E1] hover:border-[#3E618A]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {mode.id}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="sched-date"
                className="text-xs font-semibold text-[#E2E8F0] flex items-center gap-1"
              >
                <Calendar className="w-3.5 h-3.5 text-[#2DD4BF]" />
                Appointment Date *
              </label>
              <input
                id="sched-date"
                type="date"
                required
                min={getTodayDateString()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="sched-time"
                className="text-xs font-semibold text-[#E2E8F0] flex items-center gap-1"
              >
                <Clock className="w-3.5 h-3.5 text-[#2DD4BF]" />
                Appointment Time *
              </label>
              <input
                id="sched-time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="sched-duration"
                className="text-xs font-semibold text-[#E2E8F0] block"
              >
                Duration *
              </label>
              <select
                id="sched-duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              >
                {[15, 30, 45, 60].map((m) => (
                  <option key={m} value={m}>
                    {m} minutes
                  </option>
                ))}
              </select>
            </div>
          </div>

          {consultationType === 'Online' && (
            <div className="space-y-1.5 p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="sched-link"
                  className="text-xs font-semibold text-[#E2E8F0] flex items-center gap-1.5"
                >
                  <Link2 className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  Meeting Link (Google Meet / Zoom URL) *
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setMeetingLink('https://meet.google.com/demo-sample-room')
                  }
                  className="text-[11px] font-semibold text-[#5EEAD4] hover:underline cursor-pointer"
                >
                  Insert Demo Sample Meet URL
                </button>
              </div>
              <input
                id="sched-link"
                type="url"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/... or https://zoom.us/j/..."
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-sm text-[#F1F5F9] placeholder:text-[#64748B]"
              />
              <p className="text-[11px] text-[#94A3B8]">
                CampusConnect routes students to your external Meet/Zoom link in a new tab. Sample links are for demonstration only.
              </p>
            </div>
          )}

          {consultationType === 'In-person' && (
            <div className="space-y-1">
              <label
                htmlFor="sched-location"
                className="text-xs font-semibold text-[#E2E8F0] block"
              >
                Campus Location &amp; Room Number *
              </label>
              <input
                id="sched-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Wellbeing Pavilion, Level 2, Room 204"
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2 space-y-1">
              <label
                htmlFor="sched-instructions"
                className="text-xs font-semibold text-[#E2E8F0] block"
              >
                {consultationType === 'Phone'
                  ? 'Phone Callback Instructions *'
                  : 'Instructions (Optional)'}
              </label>
              <textarea
                id="sched-instructions"
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder={
                  consultationType === 'Phone'
                    ? 'e.g., Counsellor will call your registered mobile between 2:00–2:10 PM from +1 (555) 014-8800.'
                    : 'Optional preparation notes or arrival details...'
                }
                className="w-full p-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="sched-status"
                className="text-xs font-semibold text-[#E2E8F0] block"
              >
                Initial Status
              </label>
              <select
                id="sched-status"
                value={initialStatus}
                onChange={(e) => setInitialStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              >
                <option value="Confirmed">Confirmed</option>
                <option value="Scheduled">Scheduled</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-[#243B55]">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Review &amp; Confirm Schedule
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
