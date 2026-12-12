import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, ShieldCheck, RotateCcw, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CONTACT_PREFERENCES } from '../services/routingService';
import { Badge, Button } from '../components/ui/Primitives';

export function StudentProfile() {
  const { student, updateStudentProfile, resetAllDemoData } = useApp();
  const [preferredContact, setPreferredContact] = useState(student.preferredContact);
  const [simpleLanguage, setSimpleLanguage] = useState(
    Boolean(student.accessibilityPrefs?.simpleLanguage)
  );
  const [highContrastFocus, setHighContrastFocus] = useState(
    Boolean(student.accessibilityPrefs?.highContrastFocus)
  );

  const handleSave = (e) => {
    e.preventDefault();
    updateStudentProfile({
      preferredContact,
      accessibilityPrefs: {
        simpleLanguage,
        highContrastFocus,
      },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      <div className="space-y-1">
        <Badge variant="demo">Demo Student Profile</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
          Profile &amp; Accessibility Preferences
        </h1>
        <p className="text-sm text-[#94A3B8]">
          Customize how university teams reach out to you. These preferences carry forward into every Support Passport.
        </p>
      </div>

      <div className="cc-card p-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#168B8A] text-white text-xl font-bold flex items-center justify-center shrink-0">
          {student.firstName[0]}
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#F1F5F9]">{student.name}</h2>
          <p className="text-xs text-[#94A3B8]">
            {student.id} • {student.year}
          </p>
          <p className="text-xs text-[#5EEAD4] mt-0.5">{student.email}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="cc-card p-6 space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="pref-contact"
            className="text-sm font-semibold text-[#F1F5F9] flex items-center gap-2"
          >
            <User className="w-4 h-4 text-[#2DD4BF]" />
            Default Preferred Contact Method
          </label>
          <select
            id="pref-contact"
            value={preferredContact}
            onChange={(e) => setPreferredContact(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-[11px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
          >
            {CONTACT_PREFERENCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#243B55]">
          <p className="text-sm font-semibold text-[#F1F5F9] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2DD4BF]" />
            Communication &amp; Accessibility Options
          </p>

          <label className="flex items-center justify-between p-3 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#F1F5F9]">
                Clear &amp; simple language summaries
              </p>
              <p className="text-xs text-[#94A3B8]">
                Keep coordinator notes and notifications concise and jargon-free.
              </p>
            </div>
            <input
              type="checkbox"
              checked={simpleLanguage}
              onChange={(e) => setSimpleLanguage(e.target.checked)}
              className="w-4 h-4 accent-[#2DD4BF]"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#F1F5F9]">
                Enhanced keyboard focus indicators
              </p>
              <p className="text-xs text-[#94A3B8]">
                Maintain visible teal outlines for keyboard and screen-reader navigation.
              </p>
            </div>
            <input
              type="checkbox"
              checked={highContrastFocus}
              onChange={(e) => setHighContrastFocus(e.target.checked)}
              className="w-4 h-4 accent-[#2DD4BF]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button type="button" variant="ghost" size="sm" onClick={resetAllDemoData}>
            <RotateCcw className="w-4 h-4" />
            Reset Demo Environment
          </Button>
          <Button type="submit" variant="teal">
            <Save className="w-4 h-4" />
            Save Preferences
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
