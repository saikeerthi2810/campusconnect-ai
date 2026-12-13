import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  PhoneCall,
  ShieldAlert,
  UserCheck,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import { CRISIS_CONTACTS } from '../../data/departments';
import { useApp } from '../../context/AppContext';
import { Badge, Button } from '../ui/Primitives';

export function UrgentSafetyScreen({ safetyInfo, onReturnHome }) {
  const { createUrgentEscalation, laneStaffConfig } = useApp();
  const [escalationRecord, setEscalationRecord] = useState(null);
  const laneAStaff = laneStaffConfig?.A || {
    name: 'Dr. Meera Iyer',
    role: 'Urgent Support Specialist',
    contactNumber: '+91 90000 12345 (Demo Duty Line)',
    demoNote:
      'Demonstration assignment only — not a live 24/7 emergency responder. Institutional emergency contacts remain configurable.',
  };

  const handleTalkToHumanNow = () => {
    if (escalationRecord) return;
    const created = createUrgentEscalation({
      safetyLabel: safetyInfo?.label || 'Immediate human safety escalation',
      matchedRule: safetyInfo?.matchedRule || 'SAFETY_GATE',
      isAmbiguous: Boolean(safetyInfo?.isAmbiguous),
    });
    setEscalationRecord(created);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto py-4"
    >
      <div className="bg-[#122033] border-2 border-[#F87171]/55 rounded-[18px] shadow-2xl overflow-hidden">
        <div className="bg-[#3B1519]/75 border-b border-[#7F2930] px-6 py-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#C93B3B] text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <Badge variant="red">Lane A • Immediate Human Support Required</Badge>
              <h1 className="text-xl font-bold text-[#F1F5F9] mt-1">
                Let’s connect you directly with a real person right now
              </h1>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-[#0E1A2B] border border-[#7F2930]/60 rounded-[14px] p-4 text-sm text-[#E2E8F0] leading-relaxed space-y-1.5">
            <p className="font-semibold text-[#F1F5F9]">
              Normal automated routing and the counselling appointment queue have been stopped.
            </p>
            <p className="text-[#94A3B8]">
              Deterministic safety rule activated: <strong className="text-[#F87171]">{safetyInfo?.label || 'Immediate safety check'}</strong>.
              {safetyInfo?.isAmbiguous
                ? ' Because your message contains ambiguous risk signals, we escalate to a human responder rather than assuming everything is fine.'
                : ' CampusConnect AI never diagnoses, provides therapy, or replaces emergency human care.'}
            </p>
          </div>

          {/* Configured Demo Lane A Human Contact */}
          <div className="p-4 rounded-[14px] bg-[#172940] border border-[#7F2930]/50 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F87171]">
                Configured Lane A Escalation Contact (Demo)
              </span>
              <Badge variant="demo">Demo Assignment</Badge>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#F1F5F9]">
                  {laneAStaff.name} — {laneAStaff.role}
                </p>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  {laneAStaff.demoNote ||
                    'Demonstration assignment only; not a real 24/7 emergency responder. Institutional emergency lines remain configurable.'}
                </p>
              </div>
              <span className="text-xs font-mono text-[#FCA5A5] bg-[#3B1519] border border-[#7F2930] px-2.5 py-1.5 rounded-lg shrink-0">
                {laneAStaff.contactNumber || 'Configurable Demo Duty Line'}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
              Institution Crisis &amp; Duty Contacts (Demo Configuration)
            </h2>
            <div className="grid gap-3">
              {CRISIS_CONTACTS.map((contact) => (
                <div
                  key={contact.name}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[14px] border border-[#243B55] bg-[#172940] hover:border-[#F87171]/50 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-[#F1F5F9]">{contact.name}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">{contact.note}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#3B1519] text-[#F87171] border border-[#7F2930] text-sm font-semibold">
                      <PhoneCall className="w-4 h-4" />
                      {contact.detail}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#243B55] pt-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#F1F5F9]">
                  Need immediate human assistance from our Student Protection &amp; Duty Team?
                </p>
                <p className="text-xs text-[#94A3B8]">
                  Creates an urgent Lane A escalation for {laneAStaff.name} in the Support Console outside the ordinary counselling queue.
                </p>
              </div>
              {!escalationRecord && (
                <Button variant="danger" size="lg" onClick={handleTalkToHumanNow}>
                  <UserCheck className="w-4 h-4" />
                  Talk to a Human Now
                </Button>
              )}
            </div>

            {escalationRecord && (
              <div className="p-4 rounded-[12px] bg-[#33250B]/80 border border-[#6B4C12] text-xs text-[#FDE68A] space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-[#FBBF24]">
                  <AlertCircle className="w-4 h-4" />
                  Urgent Escalation Logged Locally ({escalationRecord.id})
                </p>
                <p className="leading-relaxed">
                  Your urgent escalation is now flagged at the top of the Coordinator Console (separate from standard queues).
                  <strong> Important:</strong> Because this is a browser prototype without live institutional telephony/SMS dispatch, external emergency delivery is simulated—please call one of the numbers above right away if you need immediate real-world help.
                </p>
              </div>
            )}
          </div>

          {onReturnHome && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onReturnHome}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Exit safety check &amp; return to Student Home
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
