import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Compass,
  CheckSquare,
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS } from '../data/departments';
import { analyzeConcerns } from '../services/routingService';
import { Badge, Button, Modal } from '../components/ui/Primitives';
import { CampusConnectChat } from '../components/student/CampusConnectChat';

export function StudentHome() {
  const navigate = useNavigate();
  const { student, studentRequests, startNewJourney, pendingStudentTransfers } = useApp();
  const [deptPickerOpen, setDeptPickerOpen] = useState(false);

  const handleStartGuidedDiscovery = () => {
    startNewJourney();
    navigate('/app/student/discovery');
  };

  const handleSelectKnownDepartment = (deptId) => {
    const analysis = analyzeConcerns({ selectedDepartmentId: deptId });
    startNewJourney({
      analysis,
      selectedDepartmentId: deptId,
      additionalDepartmentIds: [],
    });
    setDeptPickerOpen(false);
    navigate('/app/student/mapping');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      {/* Hero Section */}
      <section className="cc-card p-6 sm:p-10 bg-gradient-to-br from-[#122033] via-[#122033] to-[#133840]/60 relative overflow-hidden">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#133840] border border-[#1F5E66] text-xs font-semibold text-[#5EEAD4]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Private • Student-controlled • Human support available
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#F1F5F9] tracking-tight leading-tight">
            Hello, {student.firstName}.
            <br />
            <span className="text-[#CBD5E1] font-semibold">
              Whatever you’re going through, you don’t have to figure it out alone.
            </span>
          </h1>

          <p className="text-base text-[#94A3B8] leading-relaxed">
            Tell us what’s happening. We’ll help you find the right support.
          </p>

          {/* Two Prominent Entry Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              onClick={() => setDeptPickerOpen(true)}
              className="text-left p-5 rounded-[16px] bg-[#0E1A2B] border border-[#243B55] hover:border-[#3E618A] shadow-sm transition-all flex flex-col justify-between gap-4 cursor-pointer group"
            >
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#172940] text-[#E2E8F0] flex items-center justify-center border border-[#2C4666]">
                  <CheckSquare className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#F1F5F9]">
                  I know what kind of help I need.
                </h2>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  Choose directly from the 12 university support teams, pick how you want to connect, and review what is shared.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5EEAD4] group-hover:translate-x-0.5 transition-transform">
                Browse &amp; select a service <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </motion.button>

            {/* CARD 2: PROMINENT */}
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              onClick={handleStartGuidedDiscovery}
              className="text-left p-5 rounded-[16px] bg-gradient-to-br from-[#164E63]/65 via-[#133840] to-[#122033] text-white shadow-md hover:shadow-xl transition-all flex flex-col justify-between gap-4 cursor-pointer group ring-1 ring-[#2DD4BF]/50 border border-[#2DD4BF]/40"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#168B8A] text-white flex items-center justify-center">
                    <Compass className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0E1A2B]/80 border border-[#2DD4BF]/30 text-[#5EEAD4] text-[11px] font-semibold">
                    <Sparkles className="w-3 h-3" /> Recommended if unsure
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#F1F5F9]">
                  I’m not sure what kind of help I need.
                </h2>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  Answer a few gentle, optional questions. We’ll help work out which teams fit—without guessing or rushing.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5EEAD4] group-hover:translate-x-0.5 transition-transform">
                Start Guided Discovery <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </motion.button>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
            <HeartHandshake className="w-4 h-4 text-[#2DD4BF] shrink-0" />
            <span>
              Your information stays under your control. A person is always available to help.
            </span>
          </div>
        </div>
      </section>

      {/* Conversational Assistant Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <div className="mb-3">
            <h2 className="text-lg font-bold text-[#F1F5F9]">
              Or simply explain what’s going on
            </h2>
            <p className="text-xs text-[#94A3B8]">
              CampusConnect Assistant detects connected needs across departments or pauses immediately if urgent human care is needed.
            </p>
          </div>
          <CampusConnectChat />
        </div>

        {/* Right Column: Recent Requests + Human Navigator */}
        <div className="space-y-4">
          <div className="cc-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F1F5F9]">Your Active Requests</h3>
              <Link
                to="/app/student/requests"
                className="text-xs font-semibold text-[#2DD4BF] hover:underline"
              >
                View all ({studentRequests.length})
              </Link>
            </div>

            {pendingStudentTransfers.length > 0 && (
              <Link
                to="/app/student/requests"
                className="block p-3 rounded-[12px] bg-[#33250B] border border-[#6B4C12] text-xs text-[#FDE68A]"
              >
                <strong>Action needed:</strong> Review warm handoff transfer for{' '}
                {pendingStudentTransfers[0].id}
              </Link>
            )}

            <div className="space-y-2">
              {studentRequests.slice(0, 3).map((req) => (
                <Link
                  key={req.id}
                  to="/app/student/requests"
                  className="block p-3 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] hover:border-[#36567A] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F1F5F9]">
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
                  </div>
                  <p className="text-xs text-[#CBD5E1] mt-1 truncate">
                    {req.primaryNeed}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="cc-card p-5 bg-[#133840]/45 border-[#1F5E66] space-y-2.5">
            <div className="flex items-center gap-2 text-[#5EEAD4] font-semibold text-sm">
              <Clock className="w-4 h-4 text-[#2DD4BF]" />
              Prefer a human right away?
            </div>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              You can browse all 12 departments without sharing personal details, or request a Human Support Navigator directly.
            </p>
            <div className="flex gap-2 pt-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/app/student/support')}
              >
                Explore 12 Services
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/app/student/help')}
              >
                Urgent Help
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Department Picker Modal for "I know what kind of help I need" */}
      <Modal
        isOpen={deptPickerOpen}
        onClose={() => setDeptPickerOpen(false)}
        title="Select a Support Team"
        subtitle="Pick the service you'd like to connect with. You can still add other teams on the next step."
        maxWidth="max-w-2xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => handleSelectKnownDepartment(dept.id)}
              className="text-left p-3.5 rounded-[14px] border border-[#243B55] bg-[#0E1A2B] hover:border-[#2DD4BF] hover:bg-[#133840]/40 transition-all flex items-start justify-between gap-2 cursor-pointer group"
            >
              <div>
                <p className="text-sm font-semibold text-[#F1F5F9] group-hover:text-[#5EEAD4]">
                  {dept.name}
                </p>
                <p className="text-xs text-[#94A3B8] mt-0.5 line-clamp-2">
                  {dept.description}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0 mt-1" />
            </button>
          ))}
        </div>
      </Modal>
    </motion.div>
  );
}
