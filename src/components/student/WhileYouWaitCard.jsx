import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Users,
  BookOpen,
  BellPlus,
  CheckCircle2,
  LifeBuoy,
  Wind,
  ClipboardList,
  Compass,
} from 'lucide-react';
import { DEPARTMENT_BY_ID } from '../../data/departments';
import {
  getAppointmentById,
  isOnWaitlist,
  toggleWaitlistEntry,
} from '../../services/appointmentService';
import { useApp } from '../../context/AppContext';
import { Badge, Button } from '../ui/Primitives';
import {
  PeerSupportModal,
  BreathingExerciseModal,
  OverwhelmWorkbookModal,
  NeedHelpSoonerModal,
  ResourceDirectoryModal,
  CheckIn48Modal,
} from './WhileYouWaitModals';

export function WhileYouWaitCard({
  departmentId = 'counselling',
  appointmentId = null,
  linkedRequestId = null,
}) {
  const {
    student,
    addToast,
    peerRegistrations,
    workbookData,
    checkBacks,
  } = useApp();

  const dept = DEPARTMENT_BY_ID[departmentId] || DEPARTMENT_BY_ID.counselling;
  const appointment = getAppointmentById(appointmentId);
  const [onWaitlist, setOnWaitlist] = useState(() =>
    isOnWaitlist(departmentId, student.id)
  );

  const [peerOpen, setPeerOpen] = useState(false);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [workbookOpen, setWorkbookOpen] = useState(false);
  const [soonerOpen, setSoonerOpen] = useState(false);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [checkInOpen, setCheckInOpen] = useState(false);

  const activePeerRegs = peerRegistrations.filter(
    (r) => r.studentId === student.id && r.status === 'Registered'
  );
  const activeCheckIns = checkBacks.filter(
    (c) => c.studentId === student.id && c.status === 'Scheduled'
  );

  const handleToggleWaitlist = () => {
    const next = toggleWaitlistEntry(departmentId, student.id);
    setOnWaitlist(next);
    addToast({
      title: next ? 'Added to cancellation waitlist' : 'Removed from waitlist',
      description: next
        ? `We will notify you if an earlier ${dept.shortName} demo slot opens.`
        : 'You have left the cancellation waitlist.',
      type: 'info',
    });
  };

  return (
    <div className="cc-card p-6 border-l-4 border-l-[#2DD4BF] space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge variant="teal">Support Bridge</Badge>
          <h3 className="text-lg font-semibold text-[#F1F5F9] mt-1.5">
            Support while you wait
          </h3>
          <p className="text-sm text-[#94A3B8]">
            Practical tools available right now — every option below is interactive and saved locally.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setSoonerOpen(true)}
        >
          <LifeBuoy className="w-4 h-4 text-[#FBBF24]" />
          Need help sooner?
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Appointment Status & Cancellation Waitlist */}
        <div className="rounded-[14px] bg-[#0E1A2B] border border-[#243B55] p-4 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#94A3B8] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#2DD4BF]" />
                Appointment Status
              </span>
              <Badge variant="demo">Simulated Demo</Badge>
            </div>
            {appointment ? (
              <div>
                <p className="text-sm font-semibold text-[#F1F5F9]">
                  {appointment.title}
                </p>
                <p className="text-xs text-[#CBD5E1] mt-1">
                  {appointment.date} at {appointment.time} • {appointment.format}
                </p>
                <p className="text-xs text-[#34D399] font-medium mt-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Scheduled (demo slot reserved)
                </p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-[#F1F5F9]">
                  No live slot booked yet
                </p>
                <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                  Typical {dept.name} wait:{' '}
                  <strong className="text-[#E2E8F0]">{dept.avgWaitLabel}</strong>.
                  We do not fabricate extra appointment capacity, so immediate bridge options are ready below.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleWaitlist}
            className={`mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[10px] text-xs font-semibold border transition-colors cursor-pointer ${
              onWaitlist
                ? 'bg-[#10332A] text-[#34D399] border-[#1D6B53]'
                : 'bg-[#122033] text-[#E2E8F0] border-[#2C4666] hover:border-[#2DD4BF]'
            }`}
          >
            {onWaitlist ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                On Cancellation Waitlist (Demo)
              </>
            ) : (
              <>
                <BellPlus className="w-4 h-4 text-[#2DD4BF]" />
                Join Cancellation Waiting List
              </>
            )}
          </button>
        </div>

        {/* Interactive Self-Service & Peer Bridge Cards */}
        <div className="rounded-[14px] bg-[#133840]/45 border border-[#1F5E66] p-4 space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#5EEAD4] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            Interactive Support Tools (Lane C Bridge)
          </span>

          <div className="space-y-2">
            {/* A. Peer Support Listening Drop-In */}
            <button
              type="button"
              onClick={() => setPeerOpen(true)}
              className="w-full text-left bg-[#122033] hover:border-[#2DD4BF] rounded-[10px] p-2.5 border border-[#243B55] flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Users className="w-4 h-4 text-[#2DD4BF] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F1F5F9] truncate">
                    Peer Support Listening Drop-In
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    {activePeerRegs.length > 0
                      ? `${activePeerRegs.length} session registered`
                      : 'Today 5:00 – 8:00 PM • Click to view & register'}
                  </p>
                </div>
              </div>
              <Badge variant={activePeerRegs.length > 0 ? 'emerald' : 'teal'}>
                {activePeerRegs.length > 0 ? 'Registered' : 'Open'}
              </Badge>
            </button>

            {/* B. Guided Grounding & Breathing */}
            <button
              type="button"
              onClick={() => setBreathingOpen(true)}
              className="w-full text-left bg-[#122033] hover:border-[#2DD4BF] rounded-[10px] p-2.5 border border-[#243B55] flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Wind className="w-4 h-4 text-[#2DD4BF] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F1F5F9] truncate">
                    Guided Grounding &amp; Breathing Exercise
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    5-min visual paced timer • Start, pause, stop
                  </p>
                </div>
              </div>
              <Badge variant="teal">Start 5m</Badge>
            </button>

            {/* C. Academic & Life Overwhelm Workbook */}
            <button
              type="button"
              onClick={() => setWorkbookOpen(true)}
              className="w-full text-left bg-[#122033] hover:border-[#2DD4BF] rounded-[10px] p-2.5 border border-[#243B55] flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ClipboardList className="w-4 h-4 text-[#2DD4BF] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F1F5F9] truncate">
                    Academic &amp; Life Overwhelm Workbook
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    {workbookData.updatedAt
                      ? `Saved locally (${new Date(workbookData.updatedAt).toLocaleDateString()})`
                      : 'Prioritize tasks & small steps • Save & download'}
                  </p>
                </div>
              </div>
              <Badge variant={workbookData.updatedAt ? 'emerald' : 'teal'}>
                {workbookData.updatedAt ? 'Saved' : 'Open'}
              </Badge>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Resource Directory + 48-Hour Check-In */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={() => setDirectoryOpen(true)}
          className="text-left p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] hover:border-[#2DD4BF] transition-colors flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Compass className="w-4 h-4 text-[#2DD4BF] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#F1F5F9]">
                Support Resource Directory
              </p>
              <p className="text-[11px] text-[#94A3B8]">
                Browse 6 categories of simulated university guides
              </p>
            </div>
          </div>
          <BookOpen className="w-4 h-4 text-[#5EEAD4]" />
        </button>

        <button
          type="button"
          onClick={() => setCheckInOpen(true)}
          className="text-left p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] hover:border-[#2DD4BF] transition-colors flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#2DD4BF] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#F1F5F9]">
                48-Hour Supportive Check-In
              </p>
              <p className="text-[11px] text-[#94A3B8]">
                {activeCheckIns.length > 0
                  ? `${activeCheckIns.length} check-in scheduled (click to manage)`
                  : 'Schedule optional follow-up or complete check-in'}
              </p>
            </div>
          </div>
          <Badge variant={activeCheckIns.length > 0 ? 'emerald' : 'neutral'}>
            {activeCheckIns.length > 0 ? 'Scheduled' : '48h Opt-In'}
          </Badge>
        </button>
      </div>

      <PeerSupportModal isOpen={peerOpen} onClose={() => setPeerOpen(false)} />
      <BreathingExerciseModal isOpen={breathingOpen} onClose={() => setBreathingOpen(false)} />
      <OverwhelmWorkbookModal isOpen={workbookOpen} onClose={() => setWorkbookOpen(false)} />
      <NeedHelpSoonerModal
        isOpen={soonerOpen}
        onClose={() => setSoonerOpen(false)}
        linkedRequestId={linkedRequestId}
        departmentId={departmentId}
      />
      <ResourceDirectoryModal isOpen={directoryOpen} onClose={() => setDirectoryOpen(false)} />
      <CheckIn48Modal
        isOpen={checkInOpen}
        onClose={() => setCheckInOpen(false)}
        departmentId={departmentId}
        linkedRequestId={linkedRequestId}
      />
    </div>
  );
}
