import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, ShieldAlert, ArrowRight, Bot, User } from 'lucide-react';
import { AI_MODE_INFO, interpretStudentMessage } from '../../services/aiService';
import { useApp } from '../../context/AppContext';
import { Badge, Button } from '../ui/Primitives';
import { UrgentSafetyScreen } from '../common/UrgentSafetyScreen';

const QUICK_PROMPTS = [
  {
    label: 'Unsure & exhausted',
    text: 'I’m not feeling okay. I don’t know what’s wrong. I just feel exhausted.',
  },
  {
    label: 'Hostel fees + worry + studies',
    text: 'I cannot pay my hostel fees. I’m constantly worried and unable to concentrate on studies.',
  },
  {
    label: 'Test safety gate',
    text: 'TEST SAFETY CHECK: I feel unsafe right now and I am worried I might hurt myself.',
  },
];

export function CampusConnectChat() {
  const navigate = useNavigate();
  const { startNewJourney } = useApp();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Hi Ananya. Tell me in your own words what has been happening—whether it’s one clear issue or several things tangled together.',
    },
  ]);
  const [urgentSafety, setUrgentSafety] = useState(null);
  const [latestResult, setLatestResult] = useState(null);

  const handleAnalyze = (textToRun) => {
    const msg = (textToRun ?? input).trim();
    if (!msg) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: msg };
    const result = interpretStudentMessage(msg);

    if (result.isUrgent) {
      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: `a-${Date.now()}`, sender: 'assistant', text: result.reply, isUrgent: true },
      ]);
      setUrgentSafety(result.analysis?.safety);
      setInput('');
      return;
    }

    const botMsg = {
      id: `a-${Date.now()}`,
      sender: 'assistant',
      text: result.reply,
      result,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setLatestResult({ text: msg, ...result });
    setInput('');
  };

  const handleProceed = (resObj) => {
    if (!resObj) return;
    if (resObj.suggestGuidedDiscovery) {
      startNewJourney({
        freeText: resObj.text,
        discoveryAnswers: { topic: null, impact: null, comfort: null, notes: resObj.text },
      });
      navigate('/app/student/discovery');
    } else {
      const recs = resObj.analysis?.recommendations || [];
      startNewJourney({
        freeText: resObj.text,
        analysis: resObj.analysis,
        selectedDepartmentId: recs[0]?.departmentId || null,
        additionalDepartmentIds: recs.slice(1).map((r) => r.departmentId),
      });
      navigate('/app/student/mapping');
    }
  };

  if (urgentSafety) {
    return (
      <UrgentSafetyScreen
        safetyInfo={urgentSafety}
        onReturnHome={() => {
          setUrgentSafety(null);
          setLatestResult(null);
        }}
      />
    );
  }

  return (
    <div className="cc-card overflow-hidden">
      <div className="px-5 py-3.5 bg-[#0E1A2B] border-b border-[#243B55] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#168B8A] text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F1F5F9]">
              CampusConnect Assistant
            </p>
          </div>
        </div>
        <Badge variant="demo">{AI_MODE_INFO.label}</Badge>
      </div>

      {/* Messages */}
      <div className="p-5 space-y-3 max-h-72 overflow-y-auto bg-[#122033]">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className={`flex items-start gap-2.5 ${
                m.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-[#133840] text-[#5EEAD4] border border-[#1F5E66] flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-[14px] px-3.5 py-2.5 text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[#1E3A5F] text-white border border-[#335C8E]'
                    : m.isUrgent
                    ? 'bg-[#3B1519] text-[#F87171] border border-[#7F2930]'
                    : 'bg-[#0E1A2B] text-[#E2E8F0] border border-[#243B55]'
                }`}
              >
                {m.text}
              </div>
              {m.sender === 'user' && (
                <div className="w-7 h-7 rounded-full bg-[#168B8A] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Action CTA when mapped */}
      {latestResult && (
        <div className="px-5 py-3 bg-[#133840]/60 border-t border-[#1F5E66] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#5EEAD4]">
            {latestResult.suggestGuidedDiscovery
              ? 'Recommended next step: Guided Discovery (no pressure to pick a department)'
              : `Mapped ${latestResult.analysis?.recommendations?.length || 1} support pathway(s) for your review`}
          </span>
          <Button
            variant="teal"
            size="sm"
            onClick={() => handleProceed(latestResult)}
          >
            {latestResult.suggestGuidedDiscovery
              ? 'Start Guided Discovery'
              : 'View My Support Pathway'}
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}

      {/* Quick Demo Prompts + Input */}
      <div className="p-4 bg-[#0E1A2B] border-t border-[#243B55] space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-[#94A3B8] mr-1">
            Try a demo prompt:
          </span>
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp.label}
              type="button"
              onClick={() => handleAnalyze(qp.text)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                qp.label.includes('safety')
                  ? 'bg-[#3B1519]/60 border-[#7F2930] text-[#F87171] hover:bg-[#3B1519]'
                  : 'bg-[#122033] border-[#243B55] text-[#CBD5E1] hover:border-[#2DD4BF] hover:text-[#5EEAD4]'
              }`}
            >
              {qp.label.includes('safety') && (
                <ShieldAlert className="w-3 h-3 inline mr-1" />
              )}
              {qp.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAnalyze();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe what's happening in your own words..."
            aria-label="Describe what's happening"
            className="flex-1 px-3.5 py-2.5 rounded-[11px] bg-[#122033] border border-[#243B55] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#2DD4BF] focus:outline-none"
          />
          <Button type="submit" variant="teal" size="md" disabled={!input.trim()}>
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Understand Needs</span>
          </Button>
        </form>
        <p className="text-[11px] text-[#94A3B8]">{AI_MODE_INFO.disclaimer}</p>
      </div>
    </div>
  );
}
