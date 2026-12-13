import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CalendarClock,
  ShieldCheck,
  RotateCcw,
  Lock,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEPARTMENTS,
  DEPARTMENT_BY_ID,
  DEPARTMENT_STAFF,
} from '../data/departments';
import { STUDENT_BY_ID } from '../data/demoStudents';
import { AI_MODE_INFO } from '../services/aiService';
import { Badge, Button, Modal } from '../components/ui/Primitives';
import { AnalyticsCharts } from '../components/coordinator/AnalyticsCharts';
import { RequestDetailsPanel } from '../components/coordinator/RequestDetailsPanel';

export function ReferralManagement() {
  const { requests } = useApp();
  const [selectedId, setSelectedId] = useState(
    () => requests.find((r) => r.pendingTransfer)?.id || requests[0]?.id
  );

  const pendingOrTransferred = requests.filter(
    (r) =>
      r.pendingTransfer ||
      r.handoffHistory.some((h) => h.type.includes('transfer'))
  );

  const activeRequest =
    requests.find((r) => r.id === selectedId) || pendingOrTransferred[0] || requests[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-[#F1F5F9]">
            Referral &amp; Warm Handoff Management
          </h1>
          <Badge variant="demo">DEMO DATA – SIMULATED</Badge>
        </div>
        <p className="text-sm text-[#94A3B8]">
          Track active cross-department transfers awaiting or completing student consent approval.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6 space-y-3">
          {pendingOrTransferred.map((req) => (
            <button
              key={req.id}
              type="button"
              onClick={() => setSelectedId(req.id)}
              className={`w-full text-left cc-card p-4 transition-all cursor-pointer ${
                activeRequest?.id === req.id
                  ? 'border-2 border-[#2DD4BF] bg-[#133840]/35'
                  : 'hover:border-[#36567A]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#F1F5F9]">
                  {req.id} • {req.studentName}
                </span>
                <Badge variant={req.pendingTransfer ? 'amber' : 'emerald'}>
                  {req.status}
                </Badge>
              </div>
              {req.pendingTransfer ? (
                <p className="text-xs text-[#FBBF24] mt-1.5 flex items-center gap-1.5 font-medium">
                  {DEPARTMENT_BY_ID[req.pendingTransfer.originalDepartment]?.name}
                  <ArrowRight className="w-3.5 h-3.5" />
                  {DEPARTMENT_BY_ID[req.pendingTransfer.proposedDepartment]?.name}
                  <span>(Awaiting student approval)</span>
                </p>
              ) : (
                <p className="text-xs text-[#94A3B8] mt-1.5">
                  Current department: {DEPARTMENT_BY_ID[req.departmentId]?.name}
                </p>
              )}
            </button>
          ))}
        </div>

        <div className="xl:col-span-6">
          {activeRequest && (
            <RequestDetailsPanel key={activeRequest.id} request={activeRequest} />
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function DepartmentsPage() {
  const { requests } = useApp();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-[#F1F5F9]">
            12 Support Departments (Demo Config)
          </h1>
          <Badge variant="demo">DEMO DATA – SIMULATED</Badge>
        </div>
        <p className="text-sm text-[#94A3B8]">
          Routing mappings, simulated capacity indicators, and response SLAs. Not live university availability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {DEPARTMENTS.map((dept) => {
          const count = requests.filter((r) => r.departmentId === dept.id).length;
          return (
            <div key={dept.id} className="cc-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#133840] border border-[#1F5E66] text-[#5EEAD4] flex items-center justify-center">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#F1F5F9]">{dept.name}</h2>
                    <p className="text-[11px] text-[#94A3B8]">{dept.category}</p>
                  </div>
                </div>
                <Badge variant="neutral">{count} active</Badge>
              </div>

              <p className="text-xs text-[#94A3B8] leading-relaxed">
                {dept.description}
              </p>

              <div className="space-y-1 pt-2 border-t border-[#243B55] text-xs">
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Simulated capacity</span>
                  <strong className="text-[#F1F5F9]">{dept.demoCapacityPct}%</strong>
                </div>
                <div className="w-full h-1.5 bg-[#0E1A2B] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      dept.demoCapacityPct > 85 ? 'bg-[#FBBF24]' : 'bg-[#2DD4BF]'
                    }`}
                    style={{ width: `${dept.demoCapacityPct}%` }}
                  />
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-[#94A3B8]">Typical wait (demo)</span>
                  <span className="font-medium text-[#CBD5E1]">{dept.avgWaitLabel}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

export function AvailabilityPage() {
  const {
    appointments,
    waitlistEntries,
    coordinatorCreateSlot,
    coordinatorReleaseSlot,
    coordinatorRemoveWaitlist,
  } = useApp();

  const [addOpen, setAddOpen] = useState(false);
  const [deptId, setDeptId] = useState('counselling');
  const [staff, setStaff] = useState(DEPARTMENT_STAFF.counselling[0]);
  const [slotDate, setSlotDate] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  });
  const [slotTime, setSlotTime] = useState('11:00');
  const [slotDuration, setSlotDuration] = useState(30);
  const [slotFormat, setSlotFormat] = useState('Online');

  const handleAddSlot = (e) => {
    e.preventDefault();
    coordinatorCreateSlot({
      departmentId: deptId,
      assignedStaff: staff,
      title: `${DEPARTMENT_BY_ID[deptId]?.shortName} Consultation Slot (Simulated)`,
      date: slotDate,
      time24: slotTime,
      duration: Number(slotDuration),
      format: slotFormat,
    });
    setAddOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#F1F5F9]">
              Appointment Availability (Demo Slots)
            </h1>
            <Badge variant="demo">DEMO DATA – SIMULATED</Badge>
          </div>
          <p className="text-sm text-[#94A3B8]">
            Manage simulated consultation slots synced with coordinator scheduling and student cancellation release.
          </p>
        </div>

        <Button variant="teal" size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="w-4 h-4" />
          Add Simulated Slot
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {appointments.map((slot) => {
          const dept = DEPARTMENT_BY_ID[slot.departmentId];
          const isBooked = slot.bookingStatus === 'booked';
          return (
            <div key={slot.id} className="cc-card p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={isBooked ? 'emerald' : 'teal'}>
                    {isBooked ? 'Booked (Demo)' : slot.availability}
                  </Badge>
                  <span className="font-mono text-[11px] text-[#94A3B8]">{slot.id}</span>
                </div>
                <h2 className="text-sm font-bold text-[#F1F5F9]">{slot.title}</h2>
                <p className="text-xs font-medium text-[#5EEAD4]">
                  {dept?.name} {slot.assignedStaff ? `• ${slot.assignedStaff}` : ''}
                </p>
                <p className="text-xs text-[#CBD5E1] flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5 text-[#94A3B8]" />
                  {slot.date} at {slot.time} • {slot.format}
                </p>
                {isBooked && slot.bookedByRequestId && (
                  <p className="text-[11px] text-[#34D399] font-medium">
                    Linked Request: {slot.bookedByRequestId}
                  </p>
                )}
              </div>

              {isBooked ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => coordinatorReleaseSlot(slot.id)}
                >
                  Release Slot
                </Button>
              ) : (
                <div className="text-[11px] text-[#94A3B8] pt-1 border-t border-[#243B55]">
                  Available for student selection or coordinator scheduling
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Cancellation Waitlist Management */}
      <div className="cc-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#2DD4BF]" />
            <h2 className="text-sm font-bold text-[#F1F5F9]">
              Cancellation Waiting List ({waitlistEntries.length})
            </h2>
          </div>
          <Badge variant="demo">SIMULATED WAITLIST</Badge>
        </div>

        {waitlistEntries.length === 0 ? (
          <p className="text-xs text-[#94A3B8]">
            No students are currently waiting on cancellation alerts. Students can join from the Support Bridge card.
          </p>
        ) : (
          <div className="divide-y divide-[#243B55]">
            {waitlistEntries.map((key) => {
              const [studentId, dId] = key.split(':');
              const studentObj = STUDENT_BY_ID[studentId];
              const deptObj = DEPARTMENT_BY_ID[dId];
              return (
                <div
                  key={key}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <strong className="text-[#F1F5F9]">
                      {studentObj?.name || studentId}
                    </strong>{' '}
                    <span className="text-[#94A3B8]">
                      waiting for earlier{' '}
                      <strong className="text-[#5EEAD4]">
                        {deptObj?.name || dId}
                      </strong>{' '}
                      slot
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => coordinatorRemoveWaitlist(key)}
                    aria-label="Remove waitlist entry"
                    className="text-[#94A3B8] hover:text-[#F87171] p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Simulated Slot Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Simulated Availability Slot"
        subtitle="Demo configuration only — not connected to live institutional calendars."
      >
        <form onSubmit={handleAddSlot} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#E2E8F0] block">
                Department
              </label>
              <select
                value={deptId}
                onChange={(e) => {
                  const next = e.target.value;
                  setDeptId(next);
                  setStaff(DEPARTMENT_STAFF[next]?.[0] || 'Coordinator');
                }}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#E2E8F0] block">
                Staff Member
              </label>
              <select
                value={staff}
                onChange={(e) => setStaff(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              >
                {(DEPARTMENT_STAFF[deptId] || ['Coordinator']).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#E2E8F0] block">
                Date
              </label>
              <input
                type="date"
                required
                value={slotDate}
                onChange={(e) => setSlotDate(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#E2E8F0] block">
                Time
              </label>
              <input
                type="time"
                required
                value={slotTime}
                onChange={(e) => setSlotTime(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#E2E8F0] block">
                Mode
              </label>
              <select
                value={slotFormat}
                onChange={(e) => setSlotFormat(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
              >
                <option value="Online">Online</option>
                <option value="In-person">In-person</option>
                <option value="Phone">Phone</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#E2E8F0] block">
              Duration (minutes)
            </label>
            <select
              value={slotDuration}
              onChange={(e) => setSlotDuration(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            >
              {[15, 30, 45, 60].map((m) => (
                <option key={m} value={m}>
                  {m} minutes
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Add Simulated Slot
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}

export function AnalyticsPage() {
  const { requests } = useApp();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#F1F5F9]">
              Routing &amp; Capacity Analytics
            </h1>
            <Badge variant="demo">DEMO DATA – SIMULATED</Badge>
          </div>
          <p className="text-sm text-[#94A3B8]">
            Aggregate demand patterns across departments. Sensitive student details are never surfaced in aggregate reporting.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#133840] border border-[#1F5E66] text-[#5EEAD4] text-xs font-semibold">
          <Lock className="w-3.5 h-3.5" /> Zero PII in Analytics
        </div>
      </div>

      <AnalyticsCharts requests={requests} />
    </motion.div>
  );
}

export function SettingsPage() {
  const {
    resetAllDemoData,
    coordinatorRole,
    setCoordinatorRole,
    laneStaffConfig,
    updateLaneStaffConfig,
    resetLaneStaffConfig,
  } = useApp();

  const canModifyStaff =
    coordinatorRole === 'Case Coordinator' || coordinatorRole === 'Department Lead';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl space-y-6"
    >
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-[#F1F5F9]">
            Console Governance &amp; Demo Settings
          </h1>
          <Badge variant="demo">SIMULATED CONFIG</Badge>
        </div>
        <p className="text-sm text-[#94A3B8]">
          Inspect role-based view boundaries, configure lane staff mappings, review rules-first AI configuration, and reset demo data.
        </p>
      </div>

      <div className="cc-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
          <ShieldCheck className="w-4 h-4 text-[#2DD4BF]" />
          Conceptual Role-Based View Scope
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {['Case Coordinator', 'Department Lead', 'Privacy Auditor'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setCoordinatorRole(r)}
              className={`p-3 rounded-[12px] border text-left text-xs cursor-pointer transition-colors ${
                coordinatorRole === r
                  ? 'border-[#2DD4BF] bg-[#133840]/60 font-semibold text-[#5EEAD4]'
                  : 'border-[#243B55] bg-[#0E1A2B] text-[#94A3B8]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#94A3B8]">
          Active simulated scope: <strong className="text-[#F1F5F9]">{coordinatorRole}</strong> — sees only fields approved in Support Passports, restricts sensitive post-consultation feedback comments, and {canModifyStaff ? 'can edit default lane-to-staff mappings below.' : 'views lane staff mappings in read-only audit mode.'}
        </p>
      </div>

      {/* PART 2: Configurable Lane-Specific Staff Assignment Mapping */}
      <div className="cc-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
            <Users className="w-4 h-4 text-[#2DD4BF]" />
            Configurable Lane-to-Staff Mapping (Demo Defaults)
          </div>
          {canModifyStaff && (
            <Button variant="ghost" size="sm" onClick={resetLaneStaffConfig}>
              <RotateCcw className="w-3.5 h-3.5" /> Restore Defaults
            </Button>
          )}
        </div>

        <p className="text-xs text-[#94A3B8] leading-relaxed">
          Fictional demonstration assignments mapped per Stepped-Care Lane. Lane A demo specialists represent prototype configuration only—not 24/7 live emergency responders. Institutional emergency contacts remain configurable.
        </p>

        <div className="space-y-3">
          {['A', 'B', 'C'].map((laneKey) => {
            const cfg = laneStaffConfig?.[laneKey];
            if (!cfg) return null;
            return (
              <div
                key={laneKey}
                className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant={
                      laneKey === 'A' ? 'red' : laneKey === 'C' ? 'emerald' : 'teal'
                    }
                  >
                    {cfg.laneTitle}
                  </Badge>
                  <span className="text-[#94A3B8]">{cfg.contactNumber}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-[#94A3B8] block mb-1">
                      Assigned Staff Name
                    </label>
                    <input
                      type="text"
                      disabled={!canModifyStaff}
                      value={cfg.name}
                      onChange={(e) =>
                        updateLaneStaffConfig(laneKey, { name: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-[#2C4666] bg-[#122033] text-xs text-[#F1F5F9] disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#94A3B8] block mb-1">
                      Designation / Role
                    </label>
                    <input
                      type="text"
                      disabled={!canModifyStaff}
                      value={cfg.role}
                      onChange={(e) =>
                        updateLaneStaffConfig(laneKey, { role: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-[#2C4666] bg-[#122033] text-xs text-[#F1F5F9] disabled:opacity-60"
                    />
                  </div>
                </div>

                <p className="text-[#94A3B8]">{cfg.responsibility}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="cc-card p-6 space-y-3">
        <h2 className="text-sm font-bold text-[#F1F5F9]">
          AI &amp; Deterministic Safety Architecture
        </h2>
        <p className="text-xs text-[#E2E8F0] leading-relaxed">
          <strong>Engine Mode:</strong> {AI_MODE_INFO.label}
        </p>
        <p className="text-xs text-[#94A3B8] leading-relaxed">
          {AI_MODE_INFO.disclaimer} Fixed safety rules run deterministically before any natural-language classification.
        </p>
      </div>

      <div className="cc-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[#F1F5F9]">Reset Demo Environment</h2>
          <p className="text-xs text-[#94A3B8]">
            Restore all requests, consents, and simulated appointments to the initial Track 01 challenge state.
          </p>
        </div>
        <Button variant="secondary" onClick={resetAllDemoData}>
          <RotateCcw className="w-4 h-4" />
          Reset Demo Data
        </Button>
      </div>
    </motion.div>
  );
}
