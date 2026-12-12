import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  Building2,
  Compass,
  GitBranch,
  FileKey2,
  RefreshCw,
  Accessibility,
  Play,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { Badge, Button } from '../components/ui/Primitives';
import { DEMO_SCENARIOS } from '../data/scenarios';
import { useApp } from '../context/AppContext';
import { analyzeConcerns } from '../services/routingService';

export function LandingPage() {
  const navigate = useNavigate();
  const { switchRole, startNewJourney } = useApp();

  const handleEnterStudent = () => {
    switchRole('student');
    navigate('/app/student');
  };

  const handleEnterCoordinator = () => {
    switchRole('coordinator');
    navigate('/app/staff');
  };

  const handleRunScenario = (scenario) => {
    if (scenario.actionType === 'guided_discovery') {
      switchRole('student');
      startNewJourney({
        freeText: scenario.message,
        discoveryAnswers: { topic: null, impact: null, comfort: null, notes: scenario.message },
      });
      navigate('/app/student/discovery');
      return;
    }

    if (scenario.actionType === 'multi_need') {
      switchRole('student');
      const analysis = analyzeConcerns({ freeText: scenario.message });
      startNewJourney({
        freeText: scenario.message,
        analysis,
        selectedDepartmentId: analysis.recommendations[0]?.departmentId || 'financial',
        additionalDepartmentIds: analysis.recommendations.slice(1).map((r) => r.departmentId),
      });
      navigate('/app/student/mapping');
      return;
    }

    if (scenario.actionType === 'warm_handoff') {
      switchRole('coordinator');
      navigate(`/app/staff/requests?highlight=${scenario.targetRequestId}`);
      return;
    }

    if (scenario.actionType === 'safety_gate') {
      switchRole('student');
      const analysis = analyzeConcerns({ freeText: scenario.message });
      startNewJourney({
        freeText: scenario.message,
        analysis,
      });
      navigate('/app/student/mapping');
    }
  };

  const innovations = [
    {
      icon: Compass,
      title: "I Don't Know What's Wrong Mode",
      desc: 'Gentle, step-by-step discovery without forcing students to guess university department names.',
    },
    {
      icon: GitBranch,
      title: 'Multi-Need Support Mapping',
      desc: 'Separates overlapping financial, wellbeing, and academic needs with transparent reasoning.',
    },
    {
      icon: FileKey2,
      title: 'Support Handoff Passport',
      desc: 'Granular field-by-field consent toggles so students control exactly what each team receives.',
    },
    {
      icon: RefreshCw,
      title: 'Warm Handoff Acceptance',
      desc: 'When a referral changes, history is preserved and students approve transfers before sharing.',
    },
    {
      icon: Accessibility,
      title: 'Invisible Barrier & 3-Lane Engine',
      desc: 'Deterministic safety rules, wait-bridge care, and low-barrier written or anonymous pathways.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B1522] text-[#F1F5F9]">
      {/* Top Bar */}
      <header className="bg-[#0E1A2B]/90 backdrop-blur-md border-b border-[#243B55] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Back to CampusConnect AI introduction">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-2.5">
            <Badge variant="teal" className="hidden sm:inline-flex">
              ServiceNow Virtual Co-Innovation Day • Track 01
            </Badge>
            <Button variant="secondary" size="sm" onClick={handleEnterCoordinator}>
              Coordinator Login
            </Button>
            <Button variant="teal" size="sm" onClick={handleEnterStudent}>
              Student Login
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-center max-w-3xl mx-auto space-y-5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#133840] border border-[#1F5E66] text-xs font-semibold text-[#5EEAD4]">
            <Sparkles className="w-3.5 h-3.5" />
            Track 01: Student Triage &amp; Intelligent Routing Prototype
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#F1F5F9] tracking-tight leading-[1.12]">
            The right support.
            <span className="text-[#2DD4BF]"> Without the confusion.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#94A3B8] leading-relaxed">
            Students shouldn’t need to understand a 12-department university org chart just to ask for help.
            CampusConnect AI turns messy, multi-layered concerns into calm, consent-controlled, warm-handoff pathways.
          </p>

          {/* Dual Demo Entry Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-left">
            <motion.div
              whileHover={{ y: -3 }}
              className="cc-card p-6 border-2 border-[#2DD4BF]/35 hover:border-[#2DD4BF] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#133840] border border-[#1F5E66] text-[#5EEAD4] flex items-center justify-center">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <Badge variant="teal">Demo Student: Ananya</Badge>
                </div>
                <h2 className="text-lg font-bold text-[#F1F5F9]">
                  Continue as Student
                </h2>
                <p className="text-sm text-[#94A3B8] mt-1 leading-relaxed">
                  Experience Guided Discovery, Multi-Need Support Mapping, Support Passport consent controls, and live request tracking.
                </p>
              </div>
              <Button
                variant="teal"
                size="lg"
                className="w-full mt-5"
                onClick={handleEnterStudent}
              >
                Enter Student Portal
                <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              className="cc-card p-6 border border-[#243B55] hover:border-[#3E618A] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#1E3A5F] border border-[#335C8E] text-[#E2E8F0] flex items-center justify-center">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <Badge variant="demo">Demo Coordinator</Badge>
                </div>
                <h2 className="text-lg font-bold text-[#F1F5F9]">
                  Continue as Support Coordinator
                </h2>
                <p className="text-sm text-[#94A3B8] mt-1 leading-relaxed">
                  Review incoming consented summaries, inspect 12-department capacity analytics, and initiate warm handoffs with student approval.
                </p>
              </div>
              <Button
                variant="primary"
                size="lg"
                className="w-full mt-5"
                onClick={handleEnterCoordinator}
              >
                Enter Support Console
                <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Interactive Demo Scenarios Launcher */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="cc-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <Badge variant="navy">One-Click Judge Walkthroughs</Badge>
              <h2 className="text-xl font-bold text-[#F1F5F9] mt-2">
                Interactive Demo Scenarios
              </h2>
              <p className="text-sm text-[#94A3B8]">
                Jump straight into any of the four core Track 01 innovation scenarios.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <ShieldCheck className="w-4 h-4 text-[#34D399]" />
              No real credentials required • Persisted in localStorage
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEMO_SCENARIOS.map((sc) => {
              const badgeVariant =
                sc.accent === 'red'
                  ? 'red'
                  : sc.accent === 'amber'
                  ? 'amber'
                  : sc.accent === 'navy'
                  ? 'navy'
                  : 'teal';
              return (
                <div
                  key={sc.id}
                  className="rounded-[14px] border border-[#243B55] bg-[#0E1A2B] p-4 flex flex-col justify-between gap-3 hover:bg-[#15253B] hover:border-[#36567A] transition-all"
                >
                  <div className="space-y-2">
                    <Badge variant={badgeVariant}>{sc.badge}</Badge>
                    <h3 className="text-base font-semibold text-[#F1F5F9]">
                      {sc.title}
                    </h3>
                    <p className="text-xs text-[#94A3B8]">{sc.subtitle}</p>
                    <div className="p-2.5 rounded-lg bg-[#122033] border border-[#243B55] text-xs text-[#E2E8F0] italic">
                      “{sc.message}”
                    </div>
                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                      <strong className="text-[#5EEAD4]">Outcome:</strong> {sc.expectedOutcome}
                    </p>
                  </div>
                  <Button
                    variant={sc.accent === 'red' ? 'danger' : 'secondary'}
                    size="sm"
                    onClick={() => handleRunScenario(sc)}
                    className="self-start"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Launch Scenario
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architecture & Innovations Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-16">
        <div className="text-center mb-6">
          <h2 className="text-lg font-bold text-[#F1F5F9]">
            Designed Around Student Trust &amp; Zero-Drop Referrals
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Rules first, AI second — deterministic safety gates, privacy passports, and warm handoffs.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {innovations.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="cc-card p-4 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#133840] border border-[#1F5E66] text-[#5EEAD4] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-[#F1F5F9] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
