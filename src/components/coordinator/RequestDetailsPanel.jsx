import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  MessageSquarePlus,
  ArrowRightLeft,
  ShieldCheck,
  Clock,
  ArrowRight,
  Lock,
  X,
} from 'lucide-react';
import { DEPARTMENTS, DEPARTMENT_BY_ID } from '../../data/departments';
import { REQUEST_STATUSES } from '../../services/requestService';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Modal } from '../ui/Primitives';

export function RequestDetailsPanel({ request, onClose }) {
  const {
    coordinatorAcceptRequest,
    coordinatorRequestInfo,
    coordinatorProposeTransfer,
    coordinatorUpdateStatus,
  } = useApp();

  const defaultAltDept =
    request?.departmentId === 'financial'
      ? 'welfare'
      : DEPARTMENTS.find((d) => d.id !== request?.departmentId)?.id || 'welfare';

  const defaultReason =
    defaultAltDept === 'welfare'
      ? 'This request requires assistance from the Student Welfare team.'
      : `This request is better supported by the ${
          DEPARTMENT_BY_ID[defaultAltDept]?.name || 'Student Welfare'
        } team.`;

  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoQuestion, setInfoQuestion] = useState(
    'Could you share whether this affects your current month hostel deadline?'
  );

  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [altDeptId, setAltDeptId] = useState(defaultAltDept);
  const [transferReason, setTransferReason] = useState(defaultReason);

  if (!request) return null;

  const currentDept = DEPARTMENT_BY_ID[request.departmentId];
  const consented = request.consentedFields || [];

  const handleProposeSubmit = (e) => {
    e.preventDefault();
    if (!transferReason.trim()) return;
    coordinatorProposeTransfer(request.id, {
      originalDepartment: request.departmentId,
      proposedDepartment: altDeptId,
      reason: transferReason.trim(),
    });
    setTransferModalOpen(false);
  };

  const handleInfoSubmit = (e) => {
    e.preventDefault();
    if (!infoQuestion.trim()) return;
    coordinatorRequestInfo(request.id, infoQuestion.trim());
    setInfoModalOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      className="cc-card p-5 sm:p-6 space-y-5 border border-[#2C4666]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#243B55] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-[#F1F5F9]">
              {request.id}
            </span>
            <Badge
              variant={
                request.pendingTransfer
                  ? 'amber'
                  : request.status === 'Support received'
                  ? 'emerald'
                  : 'teal'
              }
            >
              {request.status}
            </Badge>
            <Badge variant="demo">Lane {request.lane}</Badge>
          </div>
          <h3 className="text-lg font-bold text-[#F1F5F9] mt-1">
            {request.studentName}
          </h3>
          <p className="text-xs text-[#94A3B8]">
            Assigned: <strong className="text-[#E2E8F0]">{currentDept?.name}</strong> •
            Preferred contact: <strong className="text-[#E2E8F0]">{request.preferredContact}</strong>
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review panel"
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#172940] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Consented Summary Box */}
      <div className="rounded-[14px] bg-[#133840]/45 border border-[#1F5E66] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
            <ShieldCheck className="w-4 h-4" />
            Consented Support Passport Summary
          </span>
          <span className="text-[11px] text-[#94A3B8] flex items-center gap-1">
            <Lock className="w-3 h-3" /> {consented.length} fields shared
          </span>
        </div>

        <div className="text-xs space-y-1 text-[#CBD5E1]">
          <p>
            <strong className="text-[#F1F5F9]">Primary Concern:</strong> {request.primaryNeed}
          </p>
          {request.additionalNeeds?.length > 0 && (
            <p>
              <strong className="text-[#F1F5F9]">Additional Context:</strong>{' '}
              {request.additionalNeeds.join(' • ')}
            </p>
          )}
        </div>

        <p className="text-sm text-[#F1F5F9] bg-[#0E1A2B] p-3 rounded-[10px] border border-[#243B55] leading-relaxed">
          {request.consentedSummary}
        </p>
      </div>

      {/* Primary Three Staff Actions */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          Coordinator Actions
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <Button
            variant="teal"
            size="sm"
            onClick={() =>
              coordinatorAcceptRequest(
                request.id,
                `Accepted by ${currentDept?.name} coordinator.`
              )
            }
          >
            <CheckCircle2 className="w-4 h-4" />
            Accept Request
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setInfoModalOpen(true)}
          >
            <MessageSquarePlus className="w-4 h-4 text-[#2DD4BF]" />
            Request More Info
          </Button>

          <Button
            variant="amber"
            size="sm"
            onClick={() => setTransferModalOpen(true)}
          >
            <ArrowRightLeft className="w-4 h-4" />
            Propose Alternative Dept
          </Button>
        </div>
      </div>

      {/* Update Status Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55]">
        <label
          htmlFor={`status-${request.id}`}
          className="text-xs font-semibold text-[#E2E8F0]"
        >
          Update Request Stage:
        </label>
        <select
          id={`status-${request.id}`}
          value={
            REQUEST_STATUSES.includes(request.status)
              ? request.status
              : 'Coordinator reviewed'
          }
          onChange={(e) => coordinatorUpdateStatus(request.id, e.target.value)}
          className="px-3 py-1.5 rounded-[9px] bg-[#122033] border border-[#2C4666] text-xs font-medium text-[#F1F5F9]"
        >
          {REQUEST_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Pending Transfer Status Notice */}
      {request.pendingTransfer && (
        <div className="p-3.5 rounded-[12px] bg-[#33250B] border border-[#6B4C12] text-xs text-[#FDE68A]">
          <strong>Transfer Proposed:</strong> Awaiting {request.studentName}’s approval to move from{' '}
          <strong>{DEPARTMENT_BY_ID[request.pendingTransfer.originalDepartment]?.name}</strong> to{' '}
          <strong>{DEPARTMENT_BY_ID[request.pendingTransfer.proposedDepartment]?.name}</strong>.
        </div>
      )}

      {/* Handoff History */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          Handoff &amp; Audit History
        </p>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {request.handoffHistory.map((h) => (
            <div
              key={h.id}
              className="p-2.5 rounded-[10px] bg-[#0E1A2B] border border-[#243B55] text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#F1F5F9] inline-flex items-center gap-1">
                  {h.originalDepartment && h.proposedDepartment && h.originalDepartment !== h.proposedDepartment ? (
                    <>
                      {DEPARTMENT_BY_ID[h.originalDepartment]?.shortName}
                      <ArrowRight className="w-3 h-3 text-[#2DD4BF]" />
                      {DEPARTMENT_BY_ID[h.proposedDepartment]?.shortName}
                    </>
                  ) : (
                    DEPARTMENT_BY_ID[h.proposedDepartment]?.name || 'System'
                  )}
                </span>
                <span className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(h.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <p className="text-[#94A3B8]">{h.reason}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Propose Alternative Department Modal */}
      <Modal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        title="Propose Alternative Department"
        subtitle="Warm handoff: the original request and history are preserved, and the student must approve before transfer."
      >
        <form onSubmit={handleProposeSubmit} className="space-y-4">
          <div className="p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] text-sm">
            <span className="text-xs text-[#94A3B8] block">Original department</span>
            <strong className="text-[#F1F5F9]">{currentDept?.name}</strong>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="alt-dept-select"
              className="text-xs font-semibold text-[#E2E8F0] block"
            >
              Alternative department
            </label>
            <select
              id="alt-dept-select"
              value={altDeptId}
              onChange={(e) => {
                const nextId = e.target.value;
                setAltDeptId(nextId);
                setTransferReason(
                  `This request requires assistance from the ${
                    DEPARTMENT_BY_ID[nextId]?.name || 'selected'
                  } team.`
                );
              }}
              className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            >
              {DEPARTMENTS.filter((d) => d.id !== request.departmentId).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="transfer-reason"
              className="text-xs font-semibold text-[#E2E8F0] block"
            >
              Reason shown to student
            </label>
            <textarea
              id="transfer-reason"
              rows={3}
              required
              value={transferReason}
              onChange={(e) => setTransferReason(e.target.value)}
              className="w-full p-3 rounded-[11px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setTransferModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="amber">
              Propose Transfer
            </Button>
          </div>
        </form>
      </Modal>

      {/* Request More Info Modal */}
      <Modal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        title="Request Additional Information"
        subtitle="Send a respectful, concise question to the student."
      >
        <form onSubmit={handleInfoSubmit} className="space-y-4">
          <textarea
            rows={3}
            required
            value={infoQuestion}
            onChange={(e) => setInfoQuestion(e.target.value)}
            className="w-full p-3 rounded-[11px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setInfoModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Send Question
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
