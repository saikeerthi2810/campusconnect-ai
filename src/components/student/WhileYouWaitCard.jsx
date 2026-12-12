import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Users,
  BookOpen,
  BellPlus,
  CheckCircle2,
  LifeBuoy,
  PhoneCall,
} from 'lucide-react';
import { DEPARTMENT_BY_ID, CRISIS_CONTACTS } from '../../data/departments';
import {
  getAppointmentById,
  isOnWaitlist,
  toggleWaitlistEntry,
} from '../../services/appointmentService';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Modal } from '../ui/Primitives';

export function WhileYouWaitCard({ departmentId = 'counselling', appointmentId = null }) {
  const { student, addToast } = useApp();
  const dept = DEPARTMENT_BY_ID[departmentId] || DEPARTMENT_BY_ID.counselling;
  const appointment = getAppointmentById(appointmentId);
  const [onWaitlist, setOnWaitlist] = useState(() =>
    isOnWaitlist(departmentId, student.id)
  );
  const [soonerModalOpen, setSoonerModalOpen] = useState(false);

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
    <div className="cc-card p-6 border-l-4 border-l-[#2DD4BF]">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <Badge variant="teal">Support Bridge</Badge>
          <h3 className="text-lg font-semibold text-[#F1F5F9] mt-1.5">
            Support while you wait
          </h3>
          <p className="text-sm text-[#94A3B8]">
            Practical options available right now so you are never left waiting in silence.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setSoonerModalOpen(true)}
        >
          <LifeBuoy className="w-4 h-4 text-[#FBBF24]" />
          Need help sooner?
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Confirmed / Expected Timing */}
        <div className="rounded-[14px] bg-[#0E1A2B] border border-[#243B55] p-4 space-y-2">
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
                Typical {dept.name} wait: <strong className="text-[#E2E8F0]">{dept.avgWaitLabel}</strong>.
                We do not fabricate extra appointment capacity, so here are immediate bridge options.
              </p>
            </div>
          )}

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

        {/* Immediate Peer & Workshop Bridge */}
        <div className="rounded-[14px] bg-[#133840]/45 border border-[#1F5E66] p-4 space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#5EEAD4] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            Available Today (Lane C Bridge)
          </span>
          <div className="space-y-2">
            <div className="bg-[#122033] rounded-[10px] p-2.5 border border-[#243B55] flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#F1F5F9]">
                  Peer Support Listening Drop-In
                </p>
                <p className="text-[11px] text-[#94A3B8]">
                  Today 5:00 – 8:00 PM • Hearth Lounge or Private Chat
                </p>
              </div>
              <Badge variant="emerald">Same day</Badge>
            </div>
            {(dept.resources || []).slice(0, 2).map((res) => (
              <div
                key={res.title}
                className="bg-[#122033] rounded-[10px] p-2.5 border border-[#243B55] flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <BookOpen className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#E2E8F0] truncate">
                      {res.title}
                    </p>
                    <p className="text-[11px] text-[#94A3B8]">
                      {res.type} • {res.duration}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal
        isOpen={soonerModalOpen}
        onClose={() => setSoonerModalOpen(false)}
        title="Alternative & Faster Support Options"
        subtitle="If waiting feels too difficult, you can step into a faster pathway right now."
      >
        <div className="space-y-4">
          <div className="p-4 rounded-[14px] bg-[#133840]/60 border border-[#1F5E66]">
            <p className="text-sm font-semibold text-[#5EEAD4]">
              1. Speak with a Human Support Navigator today
            </p>
            <p className="text-xs text-[#CBD5E1] mt-1">
              Student Welfare navigators can review urgent practical barriers (housing, emergency funds, academic extensions) within 1 business day in this demo.
            </p>
          </div>

          <div className="p-4 rounded-[14px] bg-[#0E1A2B] border border-[#243B55]">
            <p className="text-sm font-semibold text-[#F1F5F9]">
              2. Same-Day Peer Support Drop-In
            </p>
            <p className="text-xs text-[#94A3B8] mt-1">
              Non-clinical, confidential listening with trained student peers every evening 5:00 – 8:00 PM.
            </p>
          </div>

          <div className="p-4 rounded-[14px] bg-[#3B1519]/60 border border-[#7F2930] space-y-2">
            <p className="text-sm font-semibold text-[#F87171] flex items-center gap-1.5">
              <PhoneCall className="w-4 h-4" />
              3. If you feel unsafe or in crisis right now
            </p>
            {CRISIS_CONTACTS.map((c) => (
              <div key={c.name} className="text-xs text-[#E2E8F0] flex justify-between gap-2">
                <span>{c.name}</span>
                <strong className="text-[#F87171]">{c.detail}</strong>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <Button onClick={() => setSoonerModalOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
