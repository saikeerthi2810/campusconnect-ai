import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertTriangle,
  History,
  MessageSquare,
  Plus,
  UserCheck,
  Send,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENT_BY_ID } from '../data/departments';
import { REQUEST_STATUSES } from '../services/requestService';
import { Badge, Button, EmptyState } from '../components/ui/Primitives';
import { WhileYouWaitCard } from '../components/student/WhileYouWaitCard';
import { ConsultationCard } from '../components/student/ConsultationCard';

function getStepIndex(status) {
  if (status === 'Awaiting transfer approval') return 1;
  const idx = REQUEST_STATUSES.indexOf(status);
  return idx >= 0 ? idx : 0;
}

export function MyRequests() {
  const {
    student,
    studentRequests,
    consultations,
    feedbackList,
    peerRegistrations,
    cancelPeerSession,
    checkBacks,
    cancelCheckBack,
    workbookData,
    studentApproveTransfer,
    studentDeclineTransfer,
    studentReplyMoreInfo,
  } = useApp();

  const [replyDrafts, setReplyDrafts] = useState({});

  const myPeerRegs = peerRegistrations.filter(
    (r) => r.studentId === student.id && r.status === 'Registered'
  );
  const myCheckBacks = checkBacks.filter(
    (c) => c.studentId === student.id && c.status === 'Scheduled'
  );

  const pendingFeedbackConsultations = consultations.filter(
    (c) =>
      studentRequests.some((r) => r.id === c.requestId) &&
      c.status === 'Completed' &&
      !feedbackList.some((f) => f.appointmentId === c.appointmentId)
  );

  if (studentRequests.length === 0 && myPeerRegs.length === 0 && myCheckBacks.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No support requests yet"
        description="When you approve a Support Passport, your request and live status timeline will appear here."
        action={
          <Link to="/app/student">
            <Button variant="teal">Start a Support Request</Button>
          </Link>
        }
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
            My Support Requests
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Track progress, approve any suggested department transfers, and access while-you-wait care.
          </p>
        </div>
        <Link to="/app/student">
          <Button variant="teal" size="sm">
            <Plus className="w-4 h-4" />
            New Support Request
          </Button>
        </Link>
      </div>

      {/* My Support Activities: Peer Registrations, 48h Check-Ins, Saved Workbook */}
      {(myPeerRegs.length > 0 || myCheckBacks.length > 0 || workbookData?.updatedAt) && (
        <div className="cc-card p-5 space-y-3 border border-[#1F5E66]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#5EEAD4] uppercase tracking-wider">
              My Support Activities (Saved Locally)
            </h2>
            <Badge variant="demo">Lane C &amp; While-You-Wait</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {myPeerRegs.map((reg) => (
              <div
                key={reg.id}
                className="p-3 rounded-[11px] bg-[#0E1A2B] border border-[#243B55] flex flex-col justify-between gap-2"
              >
                <div>
                  <Badge variant="emerald">Peer Session Registered</Badge>
                  <p className="font-semibold text-[#F1F5F9] mt-1.5">{reg.title}</p>
                  <p className="text-[#94A3B8]">
                    {reg.date} • {reg.timing}
                  </p>
                  <p className="text-[#CBD5E1] mt-0.5">{reg.mode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => cancelPeerSession(reg.id)}
                  className="text-left text-[11px] text-[#F87171] hover:underline cursor-pointer"
                >
                  Cancel registration
                </button>
              </div>
            ))}

            {myCheckBacks.map((chk) => (
              <div
                key={chk.id}
                className="p-3 rounded-[11px] bg-[#0E1A2B] border border-[#243B55] flex flex-col justify-between gap-2"
              >
                <div>
                  <Badge variant="teal">48-Hour Check-In Scheduled</Badge>
                  <p className="font-semibold text-[#F1F5F9] mt-1.5">{chk.topic}</p>
                  <p className="text-[#94A3B8]">
                    Due: {new Date(chk.checkBackAt).toLocaleString()}
                  </p>
                  <p className="text-[#CBD5E1] mt-0.5">{chk.reminderPreference}</p>
                </div>
                <button
                  type="button"
                  onClick={() => cancelCheckBack(chk.id)}
                  className="text-left text-[11px] text-[#F87171] hover:underline cursor-pointer"
                >
                  Cancel check-in
                </button>
              </div>
            ))}

            {workbookData?.updatedAt && (
              <div className="p-3 rounded-[11px] bg-[#0E1A2B] border border-[#243B55] space-y-1">
                <Badge variant="navy">Overwhelm Workbook Saved</Badge>
                <p className="font-semibold text-[#F1F5F9] mt-1.5">
                  Next Action: {workbookData.nextAction || 'Saved task plan'}
                </p>
                <p className="text-[#94A3B8]">
                  Updated {new Date(workbookData.updatedAt).toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {pendingFeedbackConsultations.length > 0 && (
        <div className="rounded-[14px] bg-[#10332A] border border-[#1D6B53] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#CBD5E1]">
            <Star className="w-4 h-4 text-[#FBBF24] fill-[#FBBF24] shrink-0" />
            <span>
              Your consultation with{' '}
              <strong className="text-[#F1F5F9]">
                {pendingFeedbackConsultations[0].assignedStaff}
              </strong>{' '}
              ({pendingFeedbackConsultations[0].appointmentId}) is marked Completed — click{' '}
              <strong className="text-[#34D399]">Share Your Feedback</strong> on the card below to rate your experience.
            </span>
          </div>
          <Badge variant="emerald">Feedback Available</Badge>
        </div>
      )}

      <div className="space-y-6">
        {studentRequests.map((req) => {
          const dept = DEPARTMENT_BY_ID[req.departmentId];
          const activeStep = getStepIndex(req.status);
          const consultation =
            consultations.find((c) => c.requestId === req.id) || null;
          const canShowStaff = consultation
            ? ['Confirmed', 'In Progress', 'Completed', 'Student Did Not Attend'].includes(
                consultation.status
              )
            : req.status === 'Referral accepted' || req.status === 'Support received';

          return (
            <motion.div
              key={req.id}
              layout
              className="cc-card p-6 space-y-5"
            >
              {/* Top Row */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#243B55] pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#F1F5F9]">
                      {req.id}
                    </span>
                    <Badge
                      variant={
                        req.pendingTransfer
                          ? 'amber'
                          : req.status === 'Support received'
                          ? 'emerald'
                          : 'teal'
                      }
                    >
                      {req.status}
                    </Badge>
                    <Badge variant="demo">Lane {req.lane}</Badge>
                  </div>
                  <h2 className="text-lg font-bold text-[#F1F5F9]">
                    {dept?.name || req.departmentId} — {req.primaryNeed}
                  </h2>
                  <p className="text-xs text-[#94A3B8]">
                    Submitted {new Date(req.createdAt).toLocaleString()} • Preferred contact:{' '}
                    <strong className="text-[#E2E8F0]">{req.preferredContact}</strong>
                    {req.assignedStaff && canShowStaff ? (
                      <>
                        {' '}• Staff:{' '}
                        <strong className="text-[#5EEAD4]">{req.assignedStaff}</strong>
                      </>
                    ) : consultation ? (
                      <>
                        {' '}• Staff:{' '}
                        <strong className="text-[#94A3B8]">Awaiting confirmation</strong>
                      </>
                    ) : null}
                  </p>
                </div>
              </div>

              {/* Scheduled Consultation Card */}
              {consultation && <ConsultationCard consultation={consultation} />}

              {/* Warm Handoff Approval Box (Signature Feature 04) */}
              {req.pendingTransfer && (
                <div className="rounded-[16px] bg-[#33250B]/70 border-2 border-[#D98A1C] p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#D98A1C] text-white flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <Badge variant="amber">Warm Handoff Approval Required</Badge>
                      <h3 className="text-base font-bold text-[#F1F5F9] mt-1">
                        An alternative support team has been suggested.
                      </h3>
                      <p className="text-xs text-[#FDE68A] mt-0.5">
                        We never silently move your information. Your original Request ID ({req.id}) and history remain intact.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#0E1A2B] rounded-[12px] p-3.5 border border-[#6B4C12] text-xs">
                    <div>
                      <span className="text-[#94A3B8] block">Original department</span>
                      <strong className="text-sm text-[#F1F5F9]">
                        {DEPARTMENT_BY_ID[req.pendingTransfer.originalDepartment]?.name}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#94A3B8] block">Proposed department</span>
                      <strong className="text-sm text-[#5EEAD4]">
                        {DEPARTMENT_BY_ID[req.pendingTransfer.proposedDepartment]?.name}
                      </strong>
                    </div>
                    <div className="sm:col-span-2 pt-2 border-t border-[#243B55]">
                      <span className="text-[#94A3B8] block">Reason for transfer</span>
                      <p className="text-sm text-[#E2E8F0] mt-0.5">
                        {req.pendingTransfer.reason}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <Button
                      variant="teal"
                      onClick={() => studentApproveTransfer(req.id)}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve Transfer
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => studentDeclineTransfer(req.id)}
                    >
                      <UserCheck className="w-4 h-4" />
                      Contact Support First
                    </Button>
                  </div>
                </div>
              )}

              {/* Coordinator Info Request Reply Box */}
              {req.infoRequested && !req.infoRequested.studentReply && (
                <div className="rounded-[14px] bg-[#133840]/60 border border-[#1F5E66] p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
                    Coordinator Question
                  </p>
                  <p className="text-sm text-[#F1F5F9] font-medium">
                    “{req.infoRequested.question}”
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[req.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((d) => ({ ...d, [req.id]: e.target.value }))
                      }
                      placeholder="Write a brief reply..."
                      className="flex-1 px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
                    />
                    <Button
                      variant="teal"
                      size="sm"
                      disabled={!(replyDrafts[req.id] || '').trim()}
                      onClick={() => {
                        studentReplyMoreInfo(req.id, replyDrafts[req.id].trim());
                        setReplyDrafts((d) => ({ ...d, [req.id]: '' }));
                      }}
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send Reply
                    </Button>
                  </div>
                </div>
              )}

              {/* Horizontal Timeline */}
              <div className="py-2 overflow-x-auto">
                <div className="min-w-[540px] flex items-center justify-between relative">
                  <div className="absolute top-4 left-6 right-6 h-0.5 bg-[#243B55] z-0" />
                  <div
                    className="absolute top-4 left-6 h-0.5 bg-[#2DD4BF] z-0 transition-all duration-300"
                    style={{
                      width: `${(activeStep / (REQUEST_STATUSES.length - 1)) * 88}%`,
                    }}
                  />
                  {REQUEST_STATUSES.map((stepLabel, idx) => {
                    const done = idx <= activeStep;
                    const current = idx === activeStep;
                    return (
                      <div
                        key={stepLabel}
                        className="relative z-10 flex flex-col items-center text-center w-28"
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-colors ${
                            done
                              ? 'bg-[#168B8A] border-[#2DD4BF] text-white'
                              : 'bg-[#0E1A2B] border-[#243B55] text-[#94A3B8]'
                          } ${current ? 'ring-4 ring-[#133840]' : ''}`}
                        >
                          {done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                        </div>
                        <span
                          className={`text-[11px] mt-2 leading-tight ${
                            done ? 'font-semibold text-[#F1F5F9]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {stepLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Visual Transfer / Handoff History */}
              <div className="rounded-[14px] bg-[#0E1A2B] border border-[#243B55] p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F1F5F9]">
                  <History className="w-4 h-4 text-[#2DD4BF]" />
                  Request &amp; Transfer History
                </div>
                <div className="space-y-2">
                  {req.handoffHistory.map((h) => (
                    <div
                      key={h.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs bg-[#122033] rounded-[10px] px-3 py-2 border border-[#243B55]"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <Clock className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                        {h.originalDepartment && h.proposedDepartment && h.originalDepartment !== h.proposedDepartment ? (
                          <span className="font-semibold text-[#F1F5F9] inline-flex items-center gap-1">
                            {DEPARTMENT_BY_ID[h.originalDepartment]?.shortName}
                            <ArrowRight className="w-3 h-3 text-[#2DD4BF]" />
                            {DEPARTMENT_BY_ID[h.proposedDepartment]?.shortName}
                          </span>
                        ) : (
                          <span className="font-semibold text-[#F1F5F9]">
                            {DEPARTMENT_BY_ID[h.proposedDepartment]?.name || 'Support Team'}
                          </span>
                        )}
                        <span className="text-[#94A3B8]">— {h.reason}</span>
                      </div>
                      <span className="text-[11px] text-[#94A3B8] shrink-0">
                        {new Date(h.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* While-You-Wait Support Bridge for active requests */}
              {req.status !== 'Support received' && (
                <WhileYouWaitCard
                  departmentId={req.departmentId}
                  appointmentId={req.appointmentId}
                  linkedRequestId={req.id}
                />
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
