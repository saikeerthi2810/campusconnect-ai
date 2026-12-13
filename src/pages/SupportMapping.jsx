import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  Trash2,
  UserCheck,
  Calendar,
  BookOpen,
  MessageSquare,
  Phone,
  Users,
  Compass,
  Sparkles,
  AlertCircle,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, DEPARTMENT_BY_ID } from '../data/departments';
import { CONTACT_PREFERENCES, analyzeConcerns } from '../services/routingService';
import { Badge, Button, Modal } from '../components/ui/Primitives';
import { UrgentSafetyScreen } from '../components/common/UrgentSafetyScreen';
import { WhileYouWaitCard } from '../components/student/WhileYouWaitCard';
import {
  PeerSupportModal,
  BreathingExerciseModal,
  OverwhelmWorkbookModal,
} from '../components/student/WhileYouWaitModals';

const LANE_C_SHARED_RESOURCES = [
  {
    title: 'Peer Support Listening Drop-In',
    type: 'Peer Support',
    duration: 'Today 5:00 – 8:00 PM',
    summary:
      'Confidential, non-clinical drop-in conversation with trained student peer listeners at The Hearth Lounge or private chat.',
  },
  {
    title: 'Guided Grounding and Breathing Audio',
    type: 'Self-help',
    duration: '5 mins',
    summary:
      '4-7-8 paced breathing and 5-4-3-2-1 sensory grounding exercise designed for high study or life stress moments.',
  },
  {
    title: 'Academic and Life Overwhelm Workbook',
    type: 'Workbook',
    duration: '10 mins',
    summary:
      'Step-by-step worksheet to separate urgent deadlines, break tasks into 20-minute blocks, and identify campus support options.',
  },
];

export function SupportMapping() {
  const navigate = useNavigate();
  const {
    activeJourney,
    updateJourney,
    addToast,
    appointments,
    scheduleLaneCCheckBack,
    laneStaffConfig,
  } = useApp();

  const analysis = useMemo(() => {
    if (activeJourney.analysis) return activeJourney.analysis;
    return analyzeConcerns({
      freeText: activeJourney.freeText,
      discoveryAnswers: activeJourney.discoveryAnswers,
      selectedDepartmentId: activeJourney.selectedDepartmentId,
    });
  }, [activeJourney]);

  const [recommendations, setRecommendations] = useState(() => {
    return analysis.recommendations || [];
  });

  const [primaryDeptId, setPrimaryDeptId] = useState(
    () =>
      activeJourney.selectedDepartmentId ||
      analysis.recommendations?.[0]?.departmentId ||
      'welfare'
  );

  const [includeAdditionalIds, setIncludeAdditionalIds] = useState(() => {
    if (activeJourney.additionalDepartmentIds?.length) {
      return activeJourney.additionalDepartmentIds;
    }
    return (analysis.recommendations || []).slice(1).map((r) => r.departmentId);
  });

  const [preferredContact, setPreferredContact] = useState(
    () => activeJourney.preferredContact || 'Private written request'
  );

  const [selectedSlotId, setSelectedSlotId] = useState(
    () => activeJourney.selectedAppointmentId || null
  );

  const [addDeptModalOpen, setAddDeptModalOpen] = useState(false);
  const [forceLaneB, setForceLaneB] = useState(false);
  const [activeResource, setActiveResource] = useState(null);
  const [laneCPeerOpen, setLaneCPeerOpen] = useState(false);
  const [laneCBreathingOpen, setLaneCBreathingOpen] = useState(false);
  const [laneCWorkbookOpen, setLaneCWorkbookOpen] = useState(false);
  const [checkBackSaved, setCheckBackSaved] = useState(false);

  const handleOpenLaneCResource = (res) => {
    const t = String(res?.title || '').toLowerCase();
    if (t.includes('peer')) {
      setLaneCPeerOpen(true);
    } else if (t.includes('breathing') || t.includes('grounding')) {
      setLaneCBreathingOpen(true);
    } else if (t.includes('workbook') || t.includes('overwhelm')) {
      setLaneCWorkbookOpen(true);
    } else {
      setActiveResource(res);
    }
  };

  if (analysis.isUrgent) {
    return (
      <UrgentSafetyScreen
        safetyInfo={analysis.safety}
        onReturnHome={() => navigate('/app/student')}
      />
    );
  }

  const primaryDept = DEPARTMENT_BY_ID[primaryDeptId] || DEPARTMENT_BY_ID.welfare;
  const deptSlots = appointments.filter(
    (s) => s.departmentId === primaryDeptId && s.bookingStatus === 'available'
  );

  const isExploringOnly = preferredContact === 'Explore resources first';
  const effectiveLane = forceLaneB
    ? 'B'
    : isExploringOnly || analysis.lane === 'C'
    ? 'C'
    : primaryDept.laneDefault || analysis.lane || 'B';

  const handleSetPrimary = (deptId) => {
    setPrimaryDeptId(deptId);
    setSelectedSlotId(null);
    setIncludeAdditionalIds((prev) => prev.filter((id) => id !== deptId));
    addToast({
      title: `${DEPARTMENT_BY_ID[deptId]?.name} set as primary support`,
      description: 'You remain in full control of what is shared.',
      type: 'info',
    });
  };

  const handleRemoveRecommendation = (deptId) => {
    const remaining = recommendations.filter((r) => r.departmentId !== deptId);
    if (remaining.length === 0) {
      addToast({
        title: 'Keep at least one pathway or talk to a navigator',
        type: 'warning',
      });
      return;
    }
    setRecommendations(remaining);
    setIncludeAdditionalIds((prev) => prev.filter((id) => id !== deptId));
    if (primaryDeptId === deptId) {
      setPrimaryDeptId(remaining[0].departmentId);
    }
  };

  const handleAddDepartment = (dept) => {
    const exists = recommendations.some((r) => r.departmentId === dept.id);
    if (!exists) {
      setRecommendations((prev) => [
        ...prev,
        {
          departmentId: dept.id,
          department: dept,
          role: 'Added by you',
          needLabel: dept.category,
          reason: `Added manually by you to cover ${dept.category.toLowerCase()}.`,
          lane: dept.laneDefault,
        },
      ]);
      setIncludeAdditionalIds((prev) => [...prev, dept.id]);
    }
    setAddDeptModalOpen(false);
  };

  const handleToggleAdditional = (deptId) => {
    setIncludeAdditionalIds((prev) =>
      prev.includes(deptId) ? prev.filter((id) => id !== deptId) : [...prev, deptId]
    );
  };

  const handleRequestAllRelevant = () => {
    const extras = recommendations
      .map((r) => r.departmentId)
      .filter((id) => id !== primaryDeptId);
    setIncludeAdditionalIds(extras);
    addToast({
      title: 'All relevant teams included',
      description: 'You will review separate consent fields before anything is shared.',
    });
  };

  const handleNavigatorFallback = () => {
    updateJourney({
      analysis: {
        ...analysis,
        primaryNeed: 'Human Support Navigator consultation',
        navigatorRecommended: true,
      },
      selectedDepartmentId: 'welfare',
      additionalDepartmentIds: [],
      preferredContact,
      selectedAppointmentId: null,
    });
    navigate('/app/student/passport');
  };

  const handleContinueToPassport = () => {
    const finalAnalysis =
      forceLaneB && analysis.lane === 'C'
        ? {
            ...analysis,
            lane: 'B',
            urgencyLevel: analysis.urgencyLevel === 'Low' ? 'Medium' : analysis.urgencyLevel,
            laneReason:
              'Student started in Lane C and requested human assistance (transitioned to Lane B).',
            recommendedAction: `Coordinator review and human consultation scheduling with ${primaryDept.name}.`,
          }
        : {
            ...analysis,
            lane: effectiveLane,
          };

    updateJourney({
      analysis: finalAnalysis,
      selectedDepartmentId: primaryDeptId,
      additionalDepartmentIds: includeAdditionalIds,
      preferredContact,
      selectedAppointmentId: selectedSlotId,
    });
    navigate('/app/student/passport');
  };

  const handleMoveToLaneB = () => {
    setForceLaneB(true);
    if (preferredContact === 'Explore resources first') {
      setPreferredContact('Private written request');
    }
    addToast({
      title: 'Switched to Lane B (Human Support)',
      description: 'You can now review appointment options and submit a Support Passport.',
      type: 'info',
    });
  };

  const laneCResources = [
    ...(primaryDept.resources || []).map((r) => ({
      ...r,
      summary: `Direct ${primaryDept.name} resource (${r.type}) available immediately without waiting in an appointment queue.`,
    })),
    ...LANE_C_SHARED_RESOURCES,
  ].filter(
    (item, idx, arr) => arr.findIndex((x) => x.title === item.title) === idx
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={analysis.isUncertain ? 'amber' : 'teal'}>
              {analysis.isUncertain
                ? 'Human Navigator Recommended'
                : 'Stepped-Care Support Mapping'}
            </Badge>
            <Badge variant={effectiveLane === 'C' ? 'emerald' : 'navy'}>
              Lane {effectiveLane} •{' '}
              {effectiveLane === 'C' ? 'Start Now (Self-Service)' : 'Needs a Person Soon'}
            </Badge>
            {analysis.urgencyLevel && (
              <Badge variant="demo">Urgency: {analysis.urgencyLevel}</Badge>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
            {analysis.isUncertain
              ? 'Let’s connect you with a human support navigator.'
              : effectiveLane === 'C'
              ? 'You can start right now with immediate resources and peer support.'
              : 'Based on what you’ve shared, here are some support options that may help.'}
          </h1>
          <p className="text-sm text-[#94A3B8]">
            {analysis.laneReason ||
              'Review our suggested pathway below. You stay in control of what is shared.'}
          </p>
        </div>

        <Button variant="ghost" size="sm" onClick={() => navigate('/app/student')}>
          <ArrowLeft className="w-4 h-4" />
          Start over
        </Button>
      </div>

      {/* Visual Support Pathway Map */}
      <section className="cc-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#243B55] pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2DD4BF]">
              Your Support Pathway
            </span>
            <h2 className="text-lg font-bold text-[#F1F5F9] mt-0.5">
              Identified Support Teams ({recommendations.length})
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {recommendations.length > 1 && (
              <Button variant="secondary" size="sm" onClick={handleRequestAllRelevant}>
                <Sparkles className="w-3.5 h-3.5 text-[#2DD4BF]" />
                Include all relevant teams
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAddDeptModalOpen(true)}
            >
              <Plus className="w-3.5 h-3.5" />
              Add support team
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec, index) => {
            const isPrimary = rec.departmentId === primaryDeptId;
            const isIncludedExtra = includeAdditionalIds.includes(rec.departmentId);

            return (
              <motion.div
                key={rec.departmentId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.07 }}
                className={`rounded-[16px] p-5 border-2 flex flex-col justify-between gap-4 transition-all ${
                  isPrimary
                    ? 'border-[#2DD4BF] bg-[#133840]/45 shadow-sm'
                    : isIncludedExtra
                    ? 'border-[#38BDF8]/50 bg-[#0E1A2B]'
                    : 'border-[#243B55] bg-[#0E1A2B]/60'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant={isPrimary ? 'teal' : 'neutral'}>
                      {isPrimary ? 'Primary recommendation' : 'Additional support'}
                    </Badge>
                    {recommendations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRecommendation(rec.departmentId)}
                        aria-label={`Remove ${rec.department.name}`}
                        className="text-[#94A3B8] hover:text-[#F87171] p-1 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#F1F5F9]">
                      {index + 1}. {rec.department.name}
                    </h3>
                    <p className="text-xs font-medium text-[#5EEAD4] mt-0.5">
                      {rec.needLabel}
                    </p>
                  </div>

                  <div className="p-3 rounded-[11px] bg-[#122033] border border-[#243B55] text-xs text-[#CBD5E1] leading-relaxed">
                    <span className="font-semibold text-[#94A3B8] block mb-0.5">
                      Why this fits:
                    </span>
                    {rec.reason}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#243B55] flex flex-wrap gap-2">
                  {!isPrimary ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(rec.departmentId)}
                        className="flex-1 px-3 py-1.5 rounded-[9px] text-xs font-semibold border border-[#2C4666] bg-[#122033] hover:border-[#2DD4BF] text-[#F1F5F9] cursor-pointer"
                      >
                        Make Primary
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleAdditional(rec.departmentId)}
                        className={`flex-1 px-3 py-1.5 rounded-[9px] text-xs font-semibold border cursor-pointer flex items-center justify-center gap-1 ${
                          isIncludedExtra
                            ? 'bg-[#168B8A] text-white border-[#2DD4BF]/40'
                            : 'bg-[#122033] text-[#94A3B8] border-[#243B55]'
                        }`}
                      >
                        {isIncludedExtra && <Check className="w-3 h-3" />}
                        {isIncludedExtra ? 'Included' : 'Include'}
                      </button>
                    </>
                  ) : (
                    <div className="w-full text-center py-1 text-xs font-semibold text-[#5EEAD4] flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4" /> Selected as primary support
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#94A3B8]">
          <span className="flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-[#2DD4BF]" />
            Each department only receives the specific information you approve on the next screen.
          </span>
          <button
            type="button"
            onClick={handleNavigatorFallback}
            className="inline-flex items-center gap-1.5 font-semibold text-[#E2E8F0] hover:text-[#5EEAD4] cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            Prefer to speak with a Human Navigator instead?
          </button>
        </div>
      </section>

      {/* Signature Feature 05: Invisible Barrier Detection */}
      <section className="cc-card p-6 space-y-4">
        <div>
          <Badge variant="navy">Invisible Barrier Detection</Badge>
          <h2 className="text-lg font-bold text-[#F1F5F9] mt-2">
            How would you prefer to receive support?
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Choose the format that feels easiest right now. You never have to start with a phone call if writing feels safer.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {CONTACT_PREFERENCES.map((pref) => {
            const active = preferredContact === pref.id;
            const Icon =
              pref.id === 'Private written request'
                ? MessageSquare
                : pref.id === 'Speak with someone'
                ? Users
                : pref.id === 'Request a callback'
                ? Phone
                : pref.id === 'In-person appointment'
                ? Calendar
                : Compass;

            return (
              <button
                key={pref.id}
                type="button"
                onClick={() => {
                  setPreferredContact(pref.id);
                  if (pref.id !== 'Explore resources first' && analysis.lane !== 'C') {
                    setForceLaneB(false);
                  }
                }}
                className={`text-left p-4 rounded-[14px] border-2 transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                  active
                    ? 'border-[#2DD4BF] bg-[#133840]/55 shadow-xs'
                    : 'border-[#243B55] bg-[#0E1A2B] hover:border-[#3E618A]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Icon
                      className={`w-5 h-5 ${
                        active ? 'text-[#5EEAD4]' : 'text-[#94A3B8]'
                      }`}
                    />
                    {active && (
                      <span className="w-5 h-5 rounded-full bg-[#168B8A] text-white flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#F1F5F9]">
                    {pref.label}
                  </p>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    {pref.description}
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#5EEAD4]">
                  {pref.badge}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Lane C Start Now OR Lane B Appointment Options */}
      {effectiveLane === 'C' ? (
        <section className="cc-card p-6 bg-[#133840]/40 border-[#1F5E66] space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <Badge variant="emerald">
                Lane C • Start Now (Immediate Self-Service &amp; Peer Support)
              </Badge>
              <h2 className="text-lg font-bold text-[#F1F5F9] mt-1">
                Immediate {primaryDept.name} &amp; Campus Resources
              </h2>
              <p className="text-sm text-[#CBD5E1]">
                Access these resources immediately without entering the formal counselling queue. No personal details are required unless you choose human support.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => navigate('/app/student/support')}>
              <BookOpen className="w-4 h-4" />
              All 12 Services
            </Button>
          </div>

          {/* Lane C Configured Resource Coordinator (Non-clinical) */}
          <div className="p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#34D399]">
                Lane C Resource &amp; Peer Oversight (Demo)
              </span>
              <p className="text-sm font-semibold text-[#F1F5F9]">
                {laneStaffConfig?.C?.name || 'Ms. Kavya Sharma'} —{' '}
                <span className="text-[#5EEAD4]">
                  {laneStaffConfig?.C?.role || 'Student Support & Peer Resource Coordinator'}
                </span>
              </p>
              <p className="text-[#94A3B8]">
                Oversees workshops, peer resources, and optional 48-hour check-ins. No clinical counselling slot is auto-booked in Lane C.
              </p>
            </div>
            <Badge variant="demo">{laneStaffConfig?.C?.contactNumber || 'Peer & Resource Desk (Demo)'}</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {laneCResources.slice(0, 4).map((res) => (
              <button
                key={res.title}
                type="button"
                onClick={() => handleOpenLaneCResource(res)}
                className="text-left p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] hover:border-[#2DD4BF] transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-semibold text-[#F1F5F9]">{res.title}</p>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    {res.type} • {res.duration}
                  </p>
                </div>
                <Badge variant="teal">Open now</Badge>
              </button>
            ))}
          </div>

          {/* 48-hour check-back + Move to Lane B escape hatch */}
          <div className="pt-4 border-t border-[#1F5E66] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {checkBackSaved ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] bg-[#10332A] border border-[#1D6B53] text-xs font-semibold text-[#34D399]">
                  <ShieldCheck className="w-4 h-4" />
                  Optional 48-hour check-back saved (Demo)
                </div>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    scheduleLaneCCheckBack({
                      departmentId: primaryDeptId,
                      topic: analysis.primaryNeed,
                    });
                    setCheckBackSaved(true);
                  }}
                >
                  <Clock className="w-4 h-4 text-[#2DD4BF]" />
                  Optional: Check back in ~48 hours
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs text-[#CBD5E1]">Need human support instead?</span>
              <Button variant="teal" size="sm" onClick={handleMoveToLaneB}>
                <UserCheck className="w-4 h-4" />
                Request Human Assistance (Move to Lane B)
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <section className="cc-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="navy">Lane B • Simulated Availability</Badge>
                <Badge variant="demo">DEMO DATA – NOT LIVE CAPACITY</Badge>
              </div>
              <h2 className="text-lg font-bold text-[#F1F5F9] mt-1.5">
                Optional: Reserve a demo appointment slot with {primaryDept.name}
              </h2>
              <p className="text-xs text-[#94A3B8]">
                If no slot fits or none are listed, you can still submit your Support Passport directly and a coordinator will follow up via {preferredContact}.
              </p>
            </div>
          </div>

          {deptSlots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {deptSlots.map((slot) => {
                const chosen = selectedSlotId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() =>
                      setSelectedSlotId(chosen ? null : slot.id)
                    }
                    className={`text-left p-4 rounded-[14px] border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      chosen
                        ? 'border-[#2DD4BF] bg-[#133840]/55'
                        : 'border-[#243B55] bg-[#0E1A2B] hover:border-[#3E618A]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F1F5F9]">
                        {slot.title}
                      </p>
                      <p className="text-xs text-[#CBD5E1] mt-0.5">
                        {slot.date} • {slot.time} • {slot.format}
                      </p>
                      <span className="inline-block text-[11px] text-[#5EEAD4] font-medium mt-1">
                        {slot.availability}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        chosen
                          ? 'bg-[#168B8A] text-white'
                          : 'bg-[#172940] text-[#E2E8F0]'
                      }`}
                    >
                      {chosen ? 'Selected' : 'Select'}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-[14px] bg-[#0E1A2B] border border-[#243B55] text-sm text-[#94A3B8]">
              No open simulated appointment slots are currently listed for {primaryDept.name} (typical wait: {primaryDept.avgWaitLabel}). Submitting a Support Passport puts your request straight into their coordinator queue.
            </div>
          )}
        </section>
      )}

      {/* While You Wait Support Bridge */}
      <WhileYouWaitCard
        departmentId={primaryDeptId}
        appointmentId={selectedSlotId}
      />

      {/* Sticky Bottom CTA for Lane B (or optional switch from Lane C) */}
      <div className="cc-card p-5 bg-gradient-to-r from-[#133840] to-[#172940] border-[#1F5E66] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#F1F5F9]">
            {effectiveLane === 'C'
              ? `Prefer to submit a human support request to ${primaryDept.name}?`
              : `Next: Review & control what is shared with ${primaryDept.name}${
                  includeAdditionalIds.length > 0
                    ? ` (+${includeAdditionalIds.length} additional team${
                        includeAdditionalIds.length > 1 ? 's' : ''
                      })`
                    : ''
                }`}
          </p>
          <p className="text-xs text-[#CBD5E1] mt-0.5">
            {effectiveLane === 'C'
              ? 'You can stay in Lane C self-service, or switch to Lane B and share only what you choose in Your Support Passport.'
              : 'You can toggle every field and edit your summary before sending.'}
          </p>
        </div>
        {effectiveLane === 'C' ? (
          <Button variant="secondary" size="lg" onClick={handleMoveToLaneB}>
            Request Human Support (Lane B)
            <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button variant="teal" size="lg" onClick={handleContinueToPassport}>
            Open Your Support Passport
            <ArrowRight className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Add Department Modal */}
      <Modal
        isOpen={addDeptModalOpen}
        onClose={() => setAddDeptModalOpen(false)}
        title="Add Another Support Department"
        subtitle="Include any additional university service relevant to your situation."
      >
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {DEPARTMENTS.map((d) => {
            const already = recommendations.some((r) => r.departmentId === d.id);
            return (
              <button
                key={d.id}
                type="button"
                disabled={already}
                onClick={() => handleAddDepartment(d)}
                className="w-full text-left p-3 rounded-[12px] border border-[#243B55] bg-[#0E1A2B] hover:border-[#2DD4BF] disabled:opacity-50 flex items-center justify-between gap-2 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-semibold text-[#F1F5F9]">{d.name}</p>
                  <p className="text-xs text-[#94A3B8]">{d.category}</p>
                </div>
                <span className="text-xs font-semibold text-[#5EEAD4]">
                  {already ? 'In pathway' : '+ Add'}
                </span>
              </button>
            );
          })}
        </div>
      </Modal>

      {/* Lane C Resource Reader Modal */}
      <Modal
        isOpen={Boolean(activeResource)}
        onClose={() => setActiveResource(null)}
        title={activeResource?.title || 'Self-Service Resource'}
        subtitle={`${activeResource?.type || 'Guide'} • ${activeResource?.duration || ''}`}
      >
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] text-sm text-[#E2E8F0] leading-relaxed">
            {activeResource?.summary}
          </div>
          <p className="text-[#94A3B8]">
            This self-service resource is available immediately (Lane C) without joining a waiting list. If you decide you would like to speak with a coordinator, click <strong>Request Human Assistance</strong>.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setActiveResource(null)}>
              Close
            </Button>
            <Button
              variant="teal"
              onClick={() => {
                setActiveResource(null);
                handleMoveToLaneB();
              }}
            >
              Need Human Support (Lane B)
            </Button>
          </div>
        </div>
      </Modal>
      {/* Interactive Lane C Resource Modals */}
      <PeerSupportModal
        isOpen={laneCPeerOpen}
        onClose={() => setLaneCPeerOpen(false)}
      />
      <BreathingExerciseModal
        isOpen={laneCBreathingOpen}
        onClose={() => setLaneCBreathingOpen(false)}
      />
      <OverwhelmWorkbookModal
        isOpen={laneCWorkbookOpen}
        onClose={() => setLaneCWorkbookOpen(false)}
      />
    </motion.div>
  );
}
