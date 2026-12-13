import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Lock,
  Eye,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  FileKey2,
  Edit3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENT_BY_ID } from '../data/departments';
import { generateNeutralSummary } from '../services/aiService';
import { Badge, Button } from '../components/ui/Primitives';

export function ConsentPassport() {
  const navigate = useNavigate();
  const {
    student,
    activeJourney,
    submitPassportAndCreateRequest,
    switchRole,
    addToast,
  } = useApp();

  const receivingDeptId = activeJourney.selectedDepartmentId || 'financial';
  const receivingDept = DEPARTMENT_BY_ID[receivingDeptId] || DEPARTMENT_BY_ID.financial;
  const additionalDepts = (activeJourney.additionalDepartmentIds || [])
    .filter((id) => id !== receivingDeptId)
    .map((id) => DEPARTMENT_BY_ID[id])
    .filter(Boolean);

  const primaryNeed = activeJourney.analysis?.primaryNeed || receivingDept.category;
  const additionalNeeds = useMemo(
    () => activeJourney.analysis?.additionalNeeds || [],
    [activeJourney.analysis?.additionalNeeds]
  );
  const preferredContact = activeJourney.preferredContact || student.preferredContact;

  const initialSummary = useMemo(
    () =>
      activeJourney.customSummary ||
      generateNeutralSummary({
        primaryNeed,
        additionalNeeds,
        freeText: activeJourney.freeText,
        discoveryAnswers: activeJourney.discoveryAnswers,
      }),
    [
      activeJourney.customSummary,
      activeJourney.discoveryAnswers,
      activeJourney.freeText,
      additionalNeeds,
      primaryNeed,
    ]
  );

  const [summaryText, setSummaryText] = useState(initialSummary);
  const [fields, setFields] = useState({
    studentName: preferredContact !== 'Explore resources first',
    primaryNeed: true,
    additionalContext: additionalNeeds.length > 0,
    preferredContact: true,
    summary: true,
  });

  const [submittedResult, setSubmittedResult] = useState(null);

  const toggleField = (key) => {
    setFields((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const approvedFieldsList = Object.entries(fields)
    .filter(([, enabled]) => enabled)
    .map(([key]) => key);

  const handleApproveAndSubmit = (e) => {
    e.preventDefault();
    if (!fields.primaryNeed && !fields.summary) {
      addToast({
        title: 'Include at least a primary concern or summary',
        description: 'So the receiving team knows how to help you.',
        type: 'warning',
      });
      return;
    }
    if (fields.summary && !summaryText.trim()) {
      addToast({
        title: 'Summary cannot be empty when toggled on',
        type: 'warning',
      });
      return;
    }

    const res = submitPassportAndCreateRequest({
      approvedFields: approvedFieldsList,
      summary: summaryText.trim(),
      aiSummary: initialSummary,
      receivingDepartmentId: receivingDeptId,
      additionalDepartmentIds: activeJourney.additionalDepartmentIds || [],
      preferredContact,
      appointmentId: activeJourney.selectedAppointmentId || null,
    });

    setSubmittedResult(res);
    addToast({
      title: 'Support Passport approved',
      description: `Request ${res.primaryRequest.id} sent to ${receivingDept.name}.`,
    });
  };

  if (submittedResult) {
    const { primaryRequest, additionalRequests } = submittedResult;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto py-4"
      >
        <div className="cc-card p-8 text-center space-y-5">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="w-16 h-16 rounded-2xl bg-[#10332A] text-[#34D399] border border-[#1D6B53] flex items-center justify-center mx-auto"
          >
            <CheckCircle2 className="w-9 h-9" />
          </motion.div>

          <div className="space-y-2">
            <Badge variant="emerald">Consent Recorded &amp; Request Created</Badge>
            <h1 className="text-2xl font-bold text-[#F1F5F9]">
              Your request has been safely shared
            </h1>
            <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
              Only the fields you approved in your Support Passport were sent to{' '}
              <strong className="text-[#F1F5F9]">{receivingDept.name}</strong>.
            </p>
          </div>

          <div className="p-4 rounded-[14px] bg-[#0E1A2B] border border-[#243B55] inline-block text-left w-full max-w-md space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#94A3B8]">Request ID</span>
              <span className="font-mono font-bold text-[#F1F5F9]">
                {primaryRequest.id}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#94A3B8]">Receiving Department</span>
              <span className="font-semibold text-[#5EEAD4]">
                {receivingDept.name}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#94A3B8]">Preferred Contact</span>
              <span className="font-medium text-[#E2E8F0]">
                {primaryRequest.preferredContact}
              </span>
            </div>
            {additionalRequests.length > 0 && (
              <div className="pt-2 border-t border-[#243B55] text-xs text-[#CBD5E1]">
                +{additionalRequests.length} additional request(s) created:{' '}
                {additionalRequests.map((r) => r.id).join(', ')}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              variant="teal"
              onClick={() => navigate('/app/student/requests')}
            >
              Track My Request
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                switchRole('coordinator');
                navigate(`/app/staff/requests?highlight=${primaryRequest.id}`);
              }}
            >
              Inspect in Coordinator Console
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  const toggleRows = [
    {
      key: 'studentName',
      label: 'Student',
      value: student.name,
      note: 'You can turn this off if you prefer initial triage without your name.',
    },
    {
      key: 'primaryNeed',
      label: 'Primary concern',
      value: primaryNeed,
      note: 'Core category used to assign the right coordinator.',
    },
    {
      key: 'additionalContext',
      label: 'Additional context',
      value:
        additionalNeeds.length > 0
          ? additionalNeeds.join(' • ')
          : 'No additional connected needs flagged',
      note: 'Helps the team see connected pressures without repeating your story.',
    },
    {
      key: 'preferredContact',
      label: 'Preferred contact',
      value: preferredContact,
      note: 'Ensures staff contact you in the format you chose.',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Badge variant="teal">
            <FileKey2 className="w-3.5 h-3.5" />
            Signature Consent Control
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
            Your Support Passport
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Before we share your request with another department, review exactly what they will receive.
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/app/student/mapping')}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Pathway
        </Button>
      </div>

      <form
        onSubmit={handleApproveAndSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Field-by-Field Toggles + Editable Summary */}
        <div className="lg:col-span-7 space-y-4">
          <div className="cc-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#243B55] pb-3">
              <h2 className="text-base font-bold text-[#F1F5F9]">
                Choose what to include
              </h2>
              <span className="text-xs font-medium text-[#5EEAD4]">
                {approvedFieldsList.length} of 5 fields enabled
              </span>
            </div>

            <div className="space-y-3">
              {toggleRows.map((row) => {
                const enabled = fields[row.key];
                return (
                  <div
                    key={row.key}
                    className={`p-4 rounded-[14px] border transition-colors flex items-start justify-between gap-4 ${
                      enabled
                        ? 'bg-[#0E1A2B] border-[#243B55]'
                        : 'bg-[#0B1522] border-[#1D3148] opacity-65'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                        {row.label}
                      </p>
                      <p className="text-sm font-semibold text-[#F1F5F9]">
                        {enabled ? row.value : 'Excluded from sharing'}
                      </p>
                      <p className="text-xs text-[#94A3B8]">{row.note}</p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`Toggle sharing ${row.label}`}
                      onClick={() => toggleField(row.key)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                        enabled ? 'bg-[#168B8A]' : 'bg-[#2C4666]'
                      }`}
                    >
                      <motion.span
                        layout
                        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}

              {/* Editable Summary Toggle */}
              <div
                className={`p-4 rounded-[14px] border transition-colors space-y-3 ${
                  fields.summary
                    ? 'bg-[#0E1A2B] border-[#243B55]'
                    : 'bg-[#0B1522] border-[#1D3148] opacity-65'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5 text-[#2DD4BF]" />
                      Editable Context Summary
                    </p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      Edit any wording so it feels accurate and comfortable to share.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={fields.summary}
                    aria-label="Toggle sharing Editable Context Summary"
                    onClick={() => toggleField('summary')}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      fields.summary ? 'bg-[#168B8A]' : 'bg-[#2C4666]'
                    }`}
                  >
                    <motion.span
                      layout
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                      className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ${
                        fields.summary ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {fields.summary && (
                  <textarea
                    rows={3}
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                    aria-label="Edit handoff summary"
                    className="w-full p-3 rounded-[11px] border border-[#2C4666] bg-[#122033] text-sm text-[#F1F5F9] focus:border-[#2DD4BF] focus:outline-none"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Final Shared Preview */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <div className="cc-card p-6 border border-[#2C4666] space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
                <Eye className="w-4 h-4" />
                Live Coordinator Preview
              </span>
              <Badge variant="navy">Receiving Team</Badge>
            </div>

            <div className="p-3.5 rounded-[12px] bg-[#133840]/60 border border-[#1F5E66]">
              <p className="text-xs text-[#94A3B8]">Primary Receiving Department</p>
              <p className="text-base font-bold text-[#F1F5F9]">
                {receivingDept.name}
              </p>
              {additionalDepts.length > 0 && (
                <p className="text-xs text-[#CBD5E1] mt-1">
                  Separate requests also prepared for:{' '}
                  <strong className="text-[#5EEAD4]">
                    {additionalDepts.map((d) => d.name).join(', ')}
                  </strong>
                </p>
              )}
            </div>

            <div className="space-y-2.5 text-sm border-t border-[#243B55] pt-3">
              <div className="flex justify-between gap-2">
                <span className="text-xs text-[#94A3B8]">Student</span>
                <span className="text-xs font-semibold text-[#F1F5F9]">
                  {fields.studentName ? student.name : 'Withheld (Confidential)'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-xs text-[#94A3B8]">Primary concern</span>
                <span className="text-xs font-semibold text-[#F1F5F9] text-right">
                  {fields.primaryNeed ? primaryNeed : 'Withheld'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-xs text-[#94A3B8]">Additional context</span>
                <span className="text-xs font-medium text-[#CBD5E1] text-right">
                  {fields.additionalContext && additionalNeeds.length > 0
                    ? additionalNeeds.join(', ')
                    : 'Not shared'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-xs text-[#94A3B8]">Preferred contact</span>
                <span className="text-xs font-semibold text-[#5EEAD4]">
                  {fields.preferredContact ? preferredContact : 'Portal message only'}
                </span>
              </div>
              <div className="pt-2 border-t border-[#243B55]">
                <span className="text-xs text-[#94A3B8] block mb-1">
                  Shared summary
                </span>
                <p className="text-xs text-[#E2E8F0] bg-[#0E1A2B] p-3 rounded-[10px] border border-[#243B55] leading-relaxed">
                  {fields.summary
                    ? summaryText || '—'
                    : 'Summary excluded by student.'}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-[11px] bg-[#0E1A2B] border border-[#243B55] flex items-start gap-2 text-xs text-[#94A3B8]">
              <Lock className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
              <span>
                Only the information you approve will be shared with the selected support team.
              </span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Button type="submit" variant="teal" size="lg" className="w-full">
                <ShieldCheck className="w-4 h-4" />
                Approve &amp; Share Support Passport
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => navigate('/app/student/mapping')}
                className="w-full"
              >
                Cancel &amp; Adjust Pathway
              </Button>
            </div>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
