import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  SkipForward,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { analyzeConcerns } from '../services/routingService';
import { Badge, Button } from '../components/ui/Primitives';
import { UrgentSafetyScreen } from '../components/common/UrgentSafetyScreen';

const QUESTIONS = [
  {
    key: 'topic',
    title: 'What has been bothering you recently?',
    subtitle: 'Pick whatever feels closest—or skip if you’re not ready to say.',
    essential: false,
    options: [
      'Studies and academic pressure',
      'Financial difficulties',
      'Personal or family matters',
      'Emotional wellbeing',
      'Relationships and loneliness',
      'Accommodation or housing',
      'Something else',
      'I’m not comfortable saying yet',
    ],
  },
  {
    key: 'impact',
    title: 'How has this been affecting you?',
    subtitle: 'This helps us gauge whether you need a person soon or immediate resources.',
    essential: false,
    options: [
      'It has been difficult to focus',
      'It is affecting my daily routine',
      'It is affecting my studies',
      'I feel overwhelmed',
      'I’m not sure',
    ],
  },
  {
    key: 'comfort',
    title: 'What kind of support would feel comfortable?',
    subtitle: 'You can change how you connect at any time.',
    essential: false,
    options: [
      'Speak with someone',
      'Chat privately',
      'Submit a written request',
      'Explore resources first',
      'Help me decide',
    ],
  },
];

const COMFORT_TO_CONTACT = {
  'Speak with someone': 'Speak with someone',
  'Chat privately': 'Private written request',
  'Submit a written request': 'Private written request',
  'Explore resources first': 'Explore resources first',
  'Help me decide': 'Private written request',
};

export function GuidedDiscovery() {
  const navigate = useNavigate();
  const { activeJourney, updateJourney } = useApp();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(() => ({
    topic: activeJourney.discoveryAnswers?.topic || null,
    impact: activeJourney.discoveryAnswers?.impact || null,
    comfort: activeJourney.discoveryAnswers?.comfort || null,
    notes: activeJourney.discoveryAnswers?.notes || activeJourney.freeText || '',
  }));
  const [urgentSafety, setUrgentSafety] = useState(null);

  const totalSteps = 4;
  const progressPct = Math.round(((step + 1) / totalSteps) * 100);
  const currentQ = QUESTIONS[step];

  const handleSelectOption = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
      return;
    }
    finishDiscovery(answers);
  };

  const handleSkip = () => {
    if (currentQ) {
      setAnswers((prev) => ({ ...prev, [currentQ.key]: 'Skipped' }));
    }
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
    } else {
      finishDiscovery(answers);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep((s) => s - 1);
    } else {
      navigate('/app/student');
    }
  };

  const finishDiscovery = (finalAnswers) => {
    const analysis = analyzeConcerns({
      freeText: finalAnswers.notes,
      discoveryAnswers: finalAnswers,
    });

    if (analysis.isUrgent) {
      setUrgentSafety(analysis.safety);
      return;
    }

    const preferredContact =
      COMFORT_TO_CONTACT[finalAnswers.comfort] || 'Private written request';

    updateJourney({
      freeText: finalAnswers.notes,
      discoveryAnswers: finalAnswers,
      analysis,
      selectedDepartmentId: analysis.recommendations[0]?.departmentId || 'welfare',
      additionalDepartmentIds: analysis.recommendations
        .slice(1)
        .map((r) => r.departmentId),
      preferredContact,
    });

    navigate('/app/student/mapping');
  };

  const handleDirectNavigator = () => {
    const finalAnswers = {
      ...answers,
      comfort: answers.comfort || 'Help me decide',
    };
    const analysis = analyzeConcerns({
      freeText: finalAnswers.notes,
      discoveryAnswers: { ...finalAnswers, topic: "I’m not comfortable saying yet" },
    });
    updateJourney({
      freeText: finalAnswers.notes,
      discoveryAnswers: finalAnswers,
      analysis,
      selectedDepartmentId: 'welfare',
      additionalDepartmentIds: [],
      preferredContact: 'Private written request',
    });
    navigate('/app/student/mapping');
  };

  if (urgentSafety) {
    return (
      <UrgentSafetyScreen
        safetyInfo={urgentSafety}
        onReturnHome={() => {
          setUrgentSafety(null);
          navigate('/app/student');
        }}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      {/* Opening Reassurance */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="teal">Guided Discovery • No department guesswork</Badge>
          <span className="text-xs font-medium text-[#94A3B8]">
            Step {step + 1} of {totalSteps}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9] leading-snug">
          That’s completely okay. You don’t need to know exactly what’s wrong.
        </h1>
        <p className="text-sm text-[#94A3B8]">
          Let’s work out what kind of support might help. You can go back, skip any question, or talk to a human navigator anytime.
        </p>
      </div>

      {/* Animated Progress Bar */}
      <div className="w-full h-2 bg-[#172940] rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-[#2DD4BF] rounded-full"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        />
      </div>

      {/* Question Card */}
      <div className="cc-card p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {step < 3 ? (
            <motion.div
              key={currentQ.key}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div>
                <h2 className="text-xl font-bold text-[#F1F5F9]">
                  {currentQ.title}
                </h2>
                <p className="text-sm text-[#94A3B8] mt-1">{currentQ.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQ.options.map((opt) => {
                  const selected = answers[currentQ.key] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectOption(currentQ.key, opt)}
                      className={`text-left px-4 py-3.5 rounded-[12px] border text-sm font-medium transition-all flex items-center justify-between gap-2 cursor-pointer ${
                        selected
                          ? 'bg-[#133840] border-[#2DD4BF] text-[#5EEAD4] shadow-xs'
                          : 'bg-[#0E1A2B] border-[#243B55] text-[#E2E8F0] hover:border-[#3E618A] hover:bg-[#172940]'
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && (
                        <span className="w-5 h-5 rounded-full bg-[#168B8A] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="optional-notes"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div>
                <h2 className="text-xl font-bold text-[#F1F5F9]">
                  Anything else you’d like to share in your own words?
                </h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Optional. Even a single sentence helps if multiple things are connected (e.g., fees, sleep, or coursework).
                </p>
              </div>

              <textarea
                rows={4}
                value={answers.notes}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Optional: Tell us what feels heaviest right now..."
                aria-label="Optional context in your own words"
                className="w-full p-4 rounded-[14px] border border-[#243B55] bg-[#0E1A2B] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#2DD4BF] focus:outline-none"
              />

              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <ShieldCheck className="w-4 h-4 text-[#2DD4BF] shrink-0" />
                Nothing is sent to any department until you review and approve your Support Passport.
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Controls */}
        <div className="mt-8 pt-5 border-t border-[#243B55] flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          <div className="flex items-center gap-2.5">
            {step < 3 && (
              <Button variant="secondary" onClick={handleSkip}>
                <SkipForward className="w-4 h-4" />
                Skip question
              </Button>
            )}
            <Button variant="teal" onClick={handleNext}>
              {step === 3 ? 'See Support Options' : 'Continue'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Always-available Human Navigator Escapehatch */}
      <div className="cc-card p-4 bg-[#133840]/50 border-[#1F5E66] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#168B8A] text-white flex items-center justify-center shrink-0">
            <UserCheck className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F1F5F9]">
              Still unsure or prefer not to answer questions?
            </p>
            <p className="text-xs text-[#CBD5E1]">
              Connect directly with a Human Support Navigator who can listen and coordinate for you.
            </p>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={handleDirectNavigator}>
          Talk to a Navigator
        </Button>
      </div>
    </motion.div>
  );
}
