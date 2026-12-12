import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PhoneCall, ShieldAlert, Lock, UserCheck, HelpCircle } from 'lucide-react';
import { CRISIS_CONTACTS } from '../data/departments';
import { Badge, Button } from '../components/ui/Primitives';
import { UrgentSafetyScreen } from '../components/common/UrgentSafetyScreen';

export function HelpPage() {
  const navigate = useNavigate();
  const [showSafetyTest, setShowSafetyTest] = useState(false);

  if (showSafetyTest) {
    return (
      <UrgentSafetyScreen
        safetyInfo={{ label: 'Controlled safety pathway verification' }}
        onReturnHome={() => setShowSafetyTest(false)}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="space-y-1.5">
        <Badge variant="red">Urgent Help &amp; How CampusConnect Works</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
          Immediate Human Support &amp; Safety Resources
        </h1>
        <p className="text-sm text-[#94A3B8]">
          You never need to go through an AI form to reach urgent human care.
        </p>
      </div>

      {/* Urgent Contacts */}
      <div className="cc-card p-6 border-2 border-[#7F2930] space-y-4">
        <div className="flex items-center gap-2 text-[#F87171] font-bold">
          <ShieldAlert className="w-5 h-5" />
          <h2>24/7 Urgent &amp; Crisis Contacts (Demo Configuration)</h2>
        </div>
        <div className="grid gap-3">
          {CRISIS_CONTACTS.map((c) => (
            <div
              key={c.name}
              className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-semibold text-[#F1F5F9]">{c.name}</p>
                <p className="text-xs text-[#94A3B8]">{c.note}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3B1519] text-[#F87171] border border-[#7F2930] text-sm font-bold shrink-0">
                <PhoneCall className="w-4 h-4" />
                {c.detail}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Principles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="cc-card p-5 space-y-2">
          <Lock className="w-5 h-5 text-[#2DD4BF]" />
          <h3 className="text-sm font-bold text-[#F1F5F9]">Student-Controlled Privacy</h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Your Support Passport shows every field before it leaves your screen. Departments never silently swap your sensitive context without your approval.
          </p>
        </div>
        <div className="cc-card p-5 space-y-2">
          <UserCheck className="w-5 h-5 text-[#2DD4BF]" />
          <h3 className="text-sm font-bold text-[#F1F5F9]">Human-in-the-Loop</h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            AI only helps interpret messy descriptions and draft neutral summaries. It never diagnoses, offers therapy, or replaces human coordinators.
          </p>
        </div>
        <div className="cc-card p-5 space-y-2">
          <HelpCircle className="w-5 h-5 text-[#2DD4BF]" />
          <h3 className="text-sm font-bold text-[#F1F5F9]">Verify Safety Gate (Demo)</h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Inspect how fixed deterministic rules immediately halt normal routing during urgent situations.
          </p>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowSafetyTest(true)}
            className="mt-2"
          >
            Preview Lane A Safety Screen
          </Button>
        </div>
      </div>

      <div>
        <Button variant="secondary" onClick={() => navigate('/app/student')}>
          Return to Student Home
        </Button>
      </div>
    </motion.div>
  );
}
