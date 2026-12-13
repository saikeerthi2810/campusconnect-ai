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
  Sparkles,
} from 'lucide-react';
import {
  DEPARTMENTS,
  DEPARTMENT_BY_ID,
  DEPARTMENT_STAFF,
  DEPARTMENT_STAFF_DETAILS,
} from '../../data/departments';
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

  const initialDept =
    existingConsultation?.departmentId || request?.departmentId || 'counselling';
  const staffOptionsFor = (deptId) =>
    DEPARTMENT_STAFF[deptId] || ['Assigned Support Coordinator'];
  const defaultsFor = (deptId) =>
    DEPARTMENT_STAFF_DETAILS[deptId] || {
      designation: 'Student Support Specialist',
      contactNumber: '+91 90000 10000 (Demo)',
      buildingName: 'Student Support Centre',
      block: 'Main Block',
      floor: '1st Floor',
      roomNumber: '101',
      location: DEPARTMENT_BY_ID[deptId]?.location || 'Campus Support Hub',
    };

  const initialDefaults = defaultsFor(initialDept);

  const [departmentId, setDepartmentId] = useState(initialDept);
  const [assignedStaff, setAssignedStaff] = useState(
    existingConsultation?.assignedStaff ||
      request?.assignedStaff ||
      staffOptionsFor(initialDept)[0]
  );
  const [counsellorDesignation, setCounsellorDesignation] = useState(
    existingConsultation?.counsellorDesignation || initialDefaults.designation
  );
  const [consultationType, setConsultationType] = useState(
    existingConsultation?.consultationType || 'Online'
  );
  const [date, setDate] = useState(
    existingConsultation?.date || getTomorrowDateString()
  );
  const [time, setTime] = useState(existingConsultation?.time || '14:00');
  const [duration, setDuration] = useState(existingConsultation?.duration || 30);

  // Online
  const [meetingLink, setMeetingLink] = useState(
    existingConsultation?.meetingLink || ''
  );
  const [useDemoLink, setUseDemoLink] = useState(
    existingConsultation?.consultationType === 'Online'
      ? Boolean(existingConsultation.isDemoLink)
      : true
  );

  // In-person
  const [contactNumber, setContactNumber] = useState(
    existingConsultation?.contactNumber || initialDefaults.contactNumber
  );
  const [buildingName, setBuildingName] = useState(
    existingConsultation?.buildingName || initialDefaults.buildingName
  );
  const [block, setBlock] = useState(
    existingConsultation?.block || initialDefaults.block
  );
  const [floor, setFloor] = useState(
    existingConsultation?.floor || initialDefaults.floor
  );
  const [roomNumber, setRoomNumber] = useState(
    existingConsultation?.roomNumber || initialDefaults.roomNumber
  );
  const [location, setLocation] = useState(
    existingConsultation?.location || initialDefaults.location
  );

  // Phone
  const [callbackTime, setCallbackTime] = useState(
    existingConsultation?.callbackTime || existingConsultation?.time || '14:00'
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
    const d = defaultsFor(nextDept);
    setCounsellorDesignation(d.designation);
    setContactNumber(d.contactNumber);
    setBuildingName(d.buildingName);
    setBlock(d.block);
    setFloor(d.floor);
    setRoomNumber(d.roomNumber);
    setLocation(d.location);
    setSelectedSlotId('');
    setError('');
  };

  const handleApplySlot = (slotId) => {
    setSelectedSlotId(slotId);
    const slot = appointments.find((s) => s.id === slotId);
    if (!slot) return;
    setDate(slot.date);
    if (slot.time24) {
      setTime(slot.time24);
      setCallbackTime(slot.time24);
    }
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
    if (
      !departmentId ||
      !assignedStaff ||
      !counsellorDesignation.trim() ||
      !consultationType ||
      !date ||
      !time ||
      !duration
    ) {
      return 'Please complete all required common consultation fields.';
    }
    if (date < today) {
      return 'Appointment date cannot be in the past.';
    }
    if (consultationType === 'Online') {
      if (!useDemoLink && !meetingLink.trim()) {
        return 'Enter a meeting URL or enable demo meeting link generation.';
      }
      if (meetingLink.trim() && !isValidHttpUrl(meetingLink.trim())) {
        return 'Please enter a valid meeting URL starting with https:// or http://.';
      }
    }
    if (consultationType === 'In-person') {
      if (!location.trim() || !block.trim() || !roomNumber.trim() || !contactNumber.trim()) {
        return 'In-person consultations require contact number, block, room number, and campus location.';
      }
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
      counsellorDesignation: counsellorDesignation.trim(),
      consultationType,
      date,
      time,
      duration: Number(duration),
      meetingLink: consultationType === 'Online' ? meetingLink.trim() : '',
      useDemoLink: consultationType === 'Online' ? useDemoLink : false,
      contactNumber: consultationType === 'In-person' ? contactNumber.trim() : '',
      buildingName: consultationType === 'In-person' ? buildingName.trim() : '',
      block: consultationType === 'In-person' ? block.trim() : '',
      floor: consultationType === 'In-person' ? floor.trim() : '',
      roomNumber: consultationType === 'In-person' ? roomNumber.trim() : '',
      location: consultationType === 'In-person' ? location.trim() : '',
      callbackTime: consultationType === 'Phone' ? callbackTime || time : '',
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
                <span className="text-[#94A3B8] block">Counsellor &amp; Designation</span>
                <strong className="text-[#F1F5F9]">
                  {assignedStaff} — {counsellorDesignation}
                </strong>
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
                  <span className="text-[#94A3B8] block">Meeting Link</span>
                  <strong className="text-[#5EEAD4] break-all">
                    {meetingLink.trim()
                      ? meetingLink.trim()
                      : 'Unique DEMO ONLY simulated session link will be generated'}
                  </strong>
                </div>
              )}
              {consultationType === 'In-person' && (
                <div className="sm:col-span-2 space-y-0.5">
                  <span className="text-[#94A3B8] block">In-Person Location &amp; Contact</span>
                  <strong className="text-[#F1F5F9] block">
                    {location} • {buildingName}, {block}, {floor}, Room {roomNumber}
                  </strong>
                  <span className="text-[#5EEAD4] block">Contact: {contactNumber}</span>
                </div>
              )}
              {consultationType === 'Phone' && (
                <div className="sm:col-span-2">
                  <span className="text-[#94A3B8] block">Scheduled Callback Time</span>
                  <strong className="text-[#5EEAD4]">{callbackTime || time}</strong>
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

          {/* Common Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                Assigned Counsellor *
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

            <div className="space-y-1">
              <label
                htmlFor="sched-designation"
                className="text-xs font-semibold text-[#E2E8F0] block"
              >
                Designation *
              </label>
              <input
                id="sched-designation"
                type="text"
                required
                value={counsellorDesignation}
                onChange={(e) => setCounsellorDesignation(e.target.value)}
                placeholder="e.g., Student Counsellor"
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>
          </div>

          {/* Consultation Mode */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#E2E8F0] block">
              Consultation Mode *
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
                Time *
              </label>
              <input
                id="sched-time"
                type="time"
                required
                value={time}
                onChange={(e) => {
                  setTime(e.target.value);
                  setCallbackTime(e.target.value);
                }}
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

          {/* ONLINE Mode Specifics */}
          {consultationType === 'Online' && (
            <div className="space-y-2.5 p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="sched-link"
                  className="text-xs font-semibold text-[#E2E8F0] flex items-center gap-1.5"
                >
                  <Link2 className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  Meeting URL {useDemoLink ? '(Optional — Demo link enabled)' : '*'}
                </label>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5EEAD4] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useDemoLink}
                    onChange={(e) => setUseDemoLink(e.target.checked)}
                    className="accent-[#2DD4BF]"
                  />
                  <Sparkles className="w-3 h-3" />
                  Generate unique DEMO ONLY link if blank
                </label>
              </div>
              <input
                id="sched-link"
                type="url"
                value={meetingLink}
                onChange={(e) => {
                  setMeetingLink(e.target.value);
                  if (e.target.value.trim()) setUseDemoLink(false);
                }}
                placeholder="https://meet.google.com/... or leave blank for DEMO ONLY link"
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-sm text-[#F1F5F9] placeholder:text-[#64748B]"
              />
              <p className="text-[11px] text-[#94A3B8]">
                Real meetings require Google Meet/Zoom provider integration. Generated demo links are clearly labelled <strong>DEMO ONLY</strong> and never claim to be real meeting rooms.
              </p>
            </div>
          )}

          {/* IN-PERSON Mode Specifics */}
          {consultationType === 'In-person' && (
            <div className="space-y-3 p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55]">
              <p className="text-xs font-semibold text-[#5EEAD4]">
                In-Person Counsellor Contact &amp; Venue Details
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="sched-contact" className="text-xs font-semibold text-[#E2E8F0] block">
                    Official Contact Number (Demo) *
                  </label>
                  <input
                    id="sched-contact"
                    type="text"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+91 90000 12345 (Demo)"
                    className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-sm text-[#F1F5F9]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="sched-location" className="text-xs font-semibold text-[#E2E8F0] block">
                    University Location *
                  </label>
                  <input
                    id="sched-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Student Wellness Centre"
                    className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-sm text-[#F1F5F9]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="space-y-1">
                  <label htmlFor="sched-building" className="text-xs font-semibold text-[#E2E8F0] block">
                    Building
                  </label>
                  <input
                    id="sched-building"
                    type="text"
                    value={buildingName}
                    onChange={(e) => setBuildingName(e.target.value)}
                    placeholder="Student Wellness"
                    className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-xs text-[#F1F5F9]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="sched-block" className="text-xs font-semibold text-[#E2E8F0] block">
                    Block *
                  </label>
                  <input
                    id="sched-block"
                    type="text"
                    value={block}
                    onChange={(e) => setBlock(e.target.value)}
                    placeholder="A Block"
                    className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-xs text-[#F1F5F9]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="sched-floor" className="text-xs font-semibold text-[#E2E8F0] block">
                    Floor
                  </label>
                  <input
                    id="sched-floor"
                    type="text"
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    placeholder="3rd Floor"
                    className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-xs text-[#F1F5F9]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="sched-room" className="text-xs font-semibold text-[#E2E8F0] block">
                    Room *
                  </label>
                  <input
                    id="sched-room"
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="304"
                    className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-xs text-[#F1F5F9]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* PHONE Mode Specifics */}
          {consultationType === 'Phone' && (
            <div className="p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-2">
              <label
                htmlFor="sched-callback"
                className="text-xs font-semibold text-[#5EEAD4] block"
              >
                Scheduled Callback Time
              </label>
              <input
                id="sched-callback"
                type="time"
                value={callbackTime}
                onChange={(e) => setCallbackTime(e.target.value)}
                className="w-full sm:w-48 px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-sm text-[#F1F5F9]"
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
                  : 'Special Instructions (Optional)'}
              </label>
              <textarea
                id="sched-instructions"
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder={
                  consultationType === 'Phone'
                    ? 'e.g., Counsellor will call your registered mobile from +91 90000 12345 (Demo).'
                    : 'Arrival instructions, documents to bring, or quiet check-in notes...'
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
