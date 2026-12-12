import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PhoneCall, ShieldAlert, UserCheck, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { CRISIS_CONTACTS } from '../../data/departments';
import { Badge, Button } from '../ui/Primitives';

export function UrgentSafetyScreen({ safetyInfo, onReturnHome }) {
  const [callbackRequested, setCallbackRequested] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto py-4"
    >
      <div className="bg-[#122033] border-2 border-[#F87171]/45 rounded-[18px] shadow-2xl overflow-hidden">
        <div className="bg-[#3B1519]/70 border-b border-[#7F2930] px-6 py-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#C93B3B] text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <Badge variant="red">Lane A • Immediate Human Safety Pathway</Badge>
              <h1 className="text-xl font-bold text-[#F1F5F9] mt-1">
                Let’s connect you directly with a real person right now
              </h1>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-[#0E1A2B] border border-[#243B55] rounded-[14px] p-4 text-sm text-[#E2E8F0] leading-relaxed">
            <p className="font-semibold text-[#F1F5F9]">
              Standard appointment booking has been paused.
            </p>
            <p className="text-[#94A3B8] mt-1">
              A fixed safety rule activated ({safetyInfo?.label || 'Immediate safety check'}).
              CampusConnect AI does not assess clinical risk or substitute for urgent human care—please use one of the immediate human contacts below.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
              Verified Crisis &amp; Duty Contacts (Demo Institution Configuration)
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

          <div className="border-t border-[#243B55] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#F1F5F9]">
                Prefer a duty responder to call or message you immediately?
              </p>
              <p className="text-xs text-[#94A3B8]">
                Connects with the Student Protection &amp; Duty Crisis Team (demo simulation).
              </p>
            </div>
            {callbackRequested ? (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] bg-[#10332A] text-[#34D399] text-sm font-semibold border border-[#1D6B53]">
                <CheckCircle2 className="w-4 h-4" />
                Duty team alert simulated
              </div>
            ) : (
              <Button
                variant="danger"
                onClick={() => setCallbackRequested(true)}
              >
                <UserCheck className="w-4 h-4" />
                Request Immediate Human Contact
              </Button>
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
