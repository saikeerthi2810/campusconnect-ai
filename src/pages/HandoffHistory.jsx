import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, History, ShieldCheck, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENT_BY_ID } from '../data/departments';
import { Badge, EmptyState } from '../components/ui/Primitives';

export function HandoffHistory() {
  const { requests } = useApp();

  const events = requests
    .flatMap((req) =>
      req.handoffHistory.map((h) => ({
        ...h,
        requestId: req.id,
        studentName: req.studentName,
        currentDept: req.departmentId,
      }))
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (events.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No handoff history recorded yet"
        description="Every initial routing, transfer proposal, and student consent approval appears here."
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-[#F1F5F9]">Handoff Audit History</h1>
          <Badge variant="demo">DEMO DATA – SIMULATED</Badge>
        </div>
        <p className="text-sm text-[#94A3B8]">
          Transparent, chronological record of all warm handoffs, coordinator actions, and student approvals.
        </p>
      </div>

      <div className="cc-card overflow-hidden">
        <div className="divide-y divide-[#243B55]">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#172940]/50 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#5EEAD4]">
                    {ev.requestId}
                  </span>
                  <span className="text-xs font-medium text-[#F1F5F9]">
                    {ev.studentName}
                  </span>
                  <Badge
                    variant={
                      ev.studentApproval === 'pending'
                        ? 'amber'
                        : ev.type === 'transfer_completed'
                        ? 'emerald'
                        : 'teal'
                    }
                  >
                    {ev.type.replace(/_/g, ' ')}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-[#E2E8F0]">
                  {ev.originalDepartment ? (
                    <>
                      <span>{DEPARTMENT_BY_ID[ev.originalDepartment]?.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#2DD4BF]" />
                      <span className="text-[#5EEAD4]">
                        {DEPARTMENT_BY_ID[ev.proposedDepartment]?.name}
                      </span>
                    </>
                  ) : (
                    <span>
                      Routed to {DEPARTMENT_BY_ID[ev.proposedDepartment]?.name}
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#94A3B8]">{ev.reason}</p>
              </div>

              <div className="flex sm:flex-col items-end gap-1 shrink-0 text-xs">
                <span className="inline-flex items-center gap-1 text-[#34D399] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Consent: {ev.studentApproval}
                </span>
                <span className="text-[11px] text-[#94A3B8] inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(ev.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
