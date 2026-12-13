import React from 'react';
import { ShieldAlert, CheckCircle2, PhoneCall, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, Button } from '../ui/Primitives';

export function UrgentEscalationsBanner() {
  const { urgentEscalations, resolveUrgentEscalation, laneStaffConfig } = useApp();

  if (!urgentEscalations || urgentEscalations.length === 0) return null;

  const laneADefault = laneStaffConfig?.A;

  return (
    <div className="rounded-[16px] bg-[#3B1519]/65 border-2 border-[#F87171]/60 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#7F2930] pb-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#C93B3B] text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="red">LANE A – URGENT ESCALATIONS ({urgentEscalations.length})</Badge>
              <Badge variant="demo">Separate from Counselling Queue</Badge>
            </div>
            <h2 className="text-base font-bold text-[#F1F5F9] mt-1">
              Immediate Human Safety Intervention Required
            </h2>
            <p className="text-xs text-[#FCA5A5] mt-0.5">
              These cases bypassed normal appointment scheduling via deterministic safety rules. Demo notice: logging here does not confirm external emergency SMS/call receipt by on-call responders.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {urgentEscalations.map((esc) => {
          const contactName = esc.assignedStaff || laneADefault?.name || 'Dr. Meera Iyer';
          const contactRole = esc.assignedStaffRole || laneADefault?.role || 'Urgent Support Specialist';
          return (
            <div
              key={esc.id}
              className="rounded-[12px] bg-[#0E1A2B] border border-[#7F2930]/70 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-[#FCA5A5]">{esc.id}</span>
                  <span className="text-sm font-bold text-[#F1F5F9]">{esc.studentName}</span>
                  <Badge variant={esc.acknowledged ? 'emerald' : 'red'}>
                    {esc.acknowledged ? 'Acknowledged (Demo)' : 'Unacknowledged — Action Needed'}
                  </Badge>
                  {esc.isAmbiguous && (
                    <Badge variant="amber">Ambiguous Risk Review</Badge>
                  )}
                </div>

                <p className="text-[#E2E8F0]">
                  <strong className="text-[#FCA5A5]">Escalation Reason:</strong> {esc.safetyLabel}{' '}
                  <span className="font-mono text-[#94A3B8]">({esc.matchedRule})</span>
                </p>

                {esc.note && (
                  <p className="text-[#CBD5E1] bg-[#122033] px-2.5 py-1.5 rounded border border-[#243B55]">
                    {esc.note}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 text-[#94A3B8] pt-0.5">
                  <span className="inline-flex items-center gap-1 text-[#5EEAD4]">
                    <UserCheck className="w-3.5 h-3.5" />
                    On-Call Contact (Demo): <strong className="text-[#F1F5F9]">{contactName}</strong> ({contactRole})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <PhoneCall className="w-3 h-3" />
                    {laneADefault?.contactNumber || '+91 90000 12345 (Demo)'}
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                {esc.acknowledged ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] bg-[#10332A] border border-[#1D6B53] text-[#34D399] font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    Acknowledged ({new Date(esc.resolvedAt || esc.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                  </div>
                ) : (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => resolveUrgentEscalation(esc.id)}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Acknowledge Escalation
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
