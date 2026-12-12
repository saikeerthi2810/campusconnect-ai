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
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, DEPARTMENT_BY_ID } from '../data/departments';
import { CONTACT_PREFERENCES, analyzeConcerns } from '../services/routingService';
import { getAppointmentsByDepartment } from '../services/appointmentService';
import { Badge, Button, Modal } from '../components/ui/Primitives';
import { UrgentSafetyScreen } from '../components/common/UrgentSafetyScreen';
import { WhileYouWaitCard } from '../components/student/WhileYouWaitCard';

export function SupportMapping() {
  const navigate = useNavigate();
  const { activeJourney, updateJourney, addToast } = useApp();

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

  if (analysis.isUrgent) {
    return (
      <UrgentSafetyScreen
        safetyInfo={analysis.safety}
        onReturnHome={() => navigate('/app/student')}
      />
    );
  }

  const primaryDept = DEPARTMENT_BY_ID[primaryDeptId] || DEPARTMENT_BY_ID.welfare;
  const deptSlots = getAppointmentsByDepartment(primaryDeptId).filter(
    (s) => s.bookingStatus === 'available'
  );

  const isExploringOnly = preferredContact === 'Explore resources first';
  const effectiveLane = isExploringOnly ? 'C' : primaryDept.laneDefault || analysis.lane;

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
    updateJourney({
      analysis,
      selectedDepartmentId: primaryDeptId,
      additionalDepartmentIds: includeAdditionalIds,
      preferredContact,
      selectedAppointmentId: selectedSlotId,
    });
    navigate('/app/student/passport');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <Badge variant={analysis.isUncertain ? 'amber' : 'teal'}>
              {analysis.isUncertain
                ? 'Human Navigator Recommended'
                : 'Multi-Need Support Mapping'}
            </Badge>
            <Badge variant="demo">
              Lane {effectiveLane} •{' '}
              {effectiveLane === 'C' ? 'Start Now' : 'Needs a Person Soon'}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
            {analysis.isUncertain
              ? 'Let’s connect you with a human support navigator.'
              : 'Based on what you’ve shared, here are some support options that may help.'}
          </h1>
          <p className="text-sm text-[#94A3B8]">
            {analysis.isUncertain
              ? 'We never force a department when there is limited detail. A Support Navigator can help explore options together.'
              : 'Review our suggested pathway below. You can change the primary team, add or remove options, and control what each team sees.'}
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
                onClick={() => setPreferredContact(pref.id)}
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

      {/* Lane B Appointment Options OR Lane C Explore Resources */}
      {isExploringOnly ? (
        <section className="cc-card p-6 bg-[#133840]/40 border-[#1F5E66] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge variant="emerald">Lane C • Start Now (No Personal Details Required)</Badge>
              <h2 className="text-lg font-bold text-[#F1F5F9] mt-1.5">
                Explore {primaryDept.name} Resources Anonymously
              </h2>
              <p className="text-sm text-[#CBD5E1]">
                No login details or request submission needed to browse these guides. Identification is only requested if you decide to submit a personalised request.
              </p>
            </div>
            <Button variant="teal" onClick={() => navigate('/app/student/support')}>
              <BookOpen className="w-4 h-4" />
              Browse All Department Guides
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {primaryDept.resources.map((res) => (
              <div
                key={res.title}
                className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-[#F1F5F9]">{res.title}</p>
                  <p className="text-xs text-[#94A3B8]">
                    {res.type} • {res.duration}
                  </p>
                </div>
                <Badge variant="teal">Open guide</Badge>
              </div>
            ))}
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

      {/* Sticky Bottom CTA */}
      <div className="cc-card p-5 bg-gradient-to-r from-[#133840] to-[#172940] border-[#1F5E66] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#F1F5F9]">
            Next: Review &amp; control what is shared with {primaryDept.name}
            {includeAdditionalIds.length > 0
              ? ` (+${includeAdditionalIds.length} additional team${
                  includeAdditionalIds.length > 1 ? 's' : ''
                })`
              : ''}
          </p>
          <p className="text-xs text-[#CBD5E1] mt-0.5">
            {isExploringOnly
              ? 'Identity is only required if you choose to submit a personalised request on the Support Passport.'
              : 'You can toggle every field and edit your summary before sending.'}
          </p>
        </div>
        <Button variant="teal" size="lg" onClick={handleContinueToPassport}>
          Open Your Support Passport
          <ArrowRight className="w-4 h-4" />
        </Button>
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
    </motion.div>
  );
}
