import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Wind,
  Play,
  Pause,
  Square,
  RotateCcw,
  Download,
  Printer,
  CheckCircle2,
  Trash2,
  Plus,
  BookOpen,
  Clock,
  LifeBuoy,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';
import {
  PEER_SUPPORT_SESSIONS,
  RESOURCE_DIRECTORY_CATEGORIES,
  DEPARTMENTS,
} from '../../data/departments';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Modal } from '../ui/Primitives';
import { UrgentSafetyScreen } from '../common/UrgentSafetyScreen';

/* -------------------------------------------------------
 * FEATURE A: Peer Support Listening Drop-In Modal
 * ----------------------------------------------------- */
export function PeerSupportModal({ isOpen, onClose }) {
  const { student, peerRegistrations, registerPeerSession, cancelPeerSession } = useApp();

  const myRegs = peerRegistrations.filter(
    (r) => r.studentId === student.id && r.status === 'Registered'
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Peer Support Listening Drop-In"
      subtitle="Judgement-free listening with trained student peer mentors (Demo)"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4 text-xs">
        <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-2 leading-relaxed">
          <p className="text-sm font-semibold text-[#F1F5F9]">What peer support is &amp; what to expect</p>
          <p className="text-[#CBD5E1]">
            Trained upper-year student peer listeners offer a warm, low-pressure conversation to help you feel less alone, talk through everyday university pressures, and explore campus options.
          </p>
          <p className="text-[#FBBF24] font-medium pt-1">
            Important boundary: Peer support is non-clinical and is not a replacement for professional counselling or medical care.
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="font-semibold uppercase tracking-wider text-[#94A3B8]">
            Available Sessions &amp; Modes (Demo Schedule)
          </p>
          {PEER_SUPPORT_SESSIONS.map((sess) => {
            const existing = myRegs.find((r) => r.sessionId === sess.id);
            return (
              <div
                key={sess.id}
                className="p-3.5 rounded-[12px] bg-[#172940] border border-[#243B55] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#F1F5F9]">{sess.title}</span>
                    {existing && <Badge variant="emerald">Registered</Badge>}
                  </div>
                  <p className="text-[#5EEAD4] font-medium">
                    {sess.date} • {sess.timing}
                  </p>
                  <p className="text-[#CBD5E1]">Mode / Location: {sess.mode}</p>
                  <p className="text-[#94A3B8]">
                    Facilitator: {sess.facilitator} • {sess.spotsNote}
                  </p>
                </div>

                <div className="shrink-0">
                  {existing ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => cancelPeerSession(existing.id)}
                      className="text-[#F87171] border border-[#7F2930]"
                    >
                      Cancel Registration
                    </Button>
                  ) : (
                    <Button
                      variant="teal"
                      size="sm"
                      onClick={() => registerPeerSession(sess)}
                    >
                      <Users className="w-3.5 h-3.5" />
                      Register
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-2 border-t border-[#243B55]">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/* -------------------------------------------------------
 * FEATURE B: 5-Minute Guided Grounding & Breathing Modal
 * ----------------------------------------------------- */
const BREATH_PHASES = [
  { label: 'Breathe in slowly', seconds: 4, scale: 1.25 },
  { label: 'Hold briefly if comfortable', seconds: 4, scale: 1.25 },
  { label: 'Breathe out slowly', seconds: 6, scale: 0.92 },
];

export function BreathingExerciseModal({ isOpen, onClose }) {
  const TOTAL_SECONDS = 300;
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [status, setStatus] = useState('idle'); // idle | running | paused | completed

  useEffect(() => {
    if (status !== 'running') return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setStatus('completed');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  const handleStop = () => {
    setStatus('idle');
    setSecondsLeft(TOTAL_SECONDS);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const cycleSec = (TOTAL_SECONDS - secondsLeft) % 14;
  const activePhase =
    cycleSec < 4
      ? BREATH_PHASES[0]
      : cycleSec < 8
      ? BREATH_PHASES[1]
      : BREATH_PHASES[2];

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        handleStop();
        onClose();
      }}
      title="Guided Grounding & Breathing Exercise"
      subtitle="5-minute paced breathing guide — Pause or stop anytime"
      maxWidth="max-w-lg"
    >
      <div className="space-y-5 text-xs">
        <div className="p-5 rounded-[16px] bg-[#0E1A2B] border border-[#243B55] flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="teal">5-Minute Timer</Badge>
            <span className="font-mono text-lg font-bold text-[#F1F5F9]" data-testid="breathing-timer">
              {mins}:{secs}
            </span>
          </div>

          <div className="relative w-40 h-40 flex items-center justify-center">
            <motion.div
              animate={{
                scale: status === 'running' ? activePhase.scale : 1,
                opacity: status === 'running' ? 0.9 : 0.45,
              }}
              transition={{ duration: 1.6, ease: 'easeInOut' }}
              className="w-28 h-28 rounded-full bg-gradient-to-br from-[#168B8A]/50 to-[#2DD4BF]/25 border-2 border-[#2DD4BF] flex items-center justify-center shadow-lg"
            >
              <Wind className="w-8 h-8 text-[#5EEAD4]" />
            </motion.div>
          </div>

          <div className="space-y-1">
            <p className="text-base font-bold text-[#5EEAD4]" data-testid="breathing-instruction">
              {status === 'completed'
                ? 'Exercise complete — take a gentle moment before moving on.'
                : status === 'idle'
                ? 'Press Start when you feel ready.'
                : status === 'paused'
                ? `Paused (${activePhase.label})`
                : activePhase.label}
            </p>
            <p className="text-[#94A3B8]">
              1. Breathe in slowly (4s) • 2. Hold briefly if comfortable (4s) • 3. Breathe out slowly (6s)
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {status === 'idle' || status === 'completed' ? (
              <Button
                variant="teal"
                size="sm"
                onClick={() => {
                  if (status === 'completed') {
                    setSecondsLeft(TOTAL_SECONDS);
                  }
                  setStatus('running');
                }}
              >
                <Play className="w-3.5 h-3.5" />
                Start Exercise
              </Button>
            ) : status === 'running' ? (
              <Button variant="secondary" size="sm" onClick={() => setStatus('paused')}>
                <Pause className="w-3.5 h-3.5" />
                Pause
              </Button>
            ) : (
              <Button variant="teal" size="sm" onClick={() => setStatus('running')}>
                <Play className="w-3.5 h-3.5" />
                Resume
              </Button>
            )}

            <Button variant="ghost" size="sm" onClick={handleStop} className="text-[#F87171]">
              <Square className="w-3.5 h-3.5" />
              Stop
            </Button>
          </div>
        </div>

        <div className="p-3 rounded-[12px] bg-[#133840]/40 border border-[#1F5E66] text-[#CBD5E1]">
          Grounding cue: Notice 3 things you can see around you, 2 things you can touch right now, and 1 steady exhale.
        </div>
      </div>
    </Modal>
  );
}

/* -------------------------------------------------------
 * FEATURE C: Academic & Life Overwhelm Workbook Modal
 * ----------------------------------------------------- */
export function OverwhelmWorkbookModal({ isOpen, onClose }) {
  const { workbookData, saveWorkbook, resetWorkbook } = useApp();
  const [draft, setDraft] = useState(() => workbookData);
  const [newTaskText, setNewTaskText] = useState('');

  const handleReset = () => {
    resetWorkbook();
    setDraft({
      overwhelmedBy: '',
      tasks: [
        { id: 't-1', text: '', priority: 'High', done: false },
        { id: 't-2', text: '', priority: 'Medium', done: false },
      ],
      breakdownSteps: '',
      nextAction: '',
      updatedAt: null,
    });
  };

  const handleAddTask = () => {
    if (!newTaskText.trim()) return;
    setDraft((prev) => ({
      ...prev,
      tasks: [
        ...(prev.tasks || []),
        { id: `t-${Date.now()}`, text: newTaskText.trim(), priority: 'Medium', done: false },
      ],
    }));
    setNewTaskText('');
  };

  const handleCyclePriority = (taskId) => {
    const order = ['High', 'Medium', 'Low'];
    setDraft((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? { ...t, priority: order[(order.indexOf(t.priority) + 1) % order.length] }
          : t
      ),
    }));
  };

  const handleDownload = () => {
    const lines = [
      'CAMPUSCONNECT AI — ACADEMIC & LIFE OVERWHELM WORKBOOK (DEMO)',
      `Saved: ${new Date().toLocaleString()}`,
      '',
      '1. What feels most overwhelming right now:',
      draft.overwhelmedBy || '(Not entered)',
      '',
      '2. Priority Task List:',
      ...(draft.tasks || [])
        .filter((t) => t.text.trim())
        .map((t, i) => `  ${i + 1}. [${t.priority}] ${t.done ? '(Done) ' : ''}${t.text}`),
      '',
      '3. Breaking large tasks into smaller actions:',
      draft.breakdownSteps || '(Not entered)',
      '',
      '4. Next achievable action (15-min step):',
      draft.nextAction || '(Not entered)',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campusconnect-overwhelm-workbook.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Academic & Life Overwhelm Workbook"
      subtitle="Step-by-step triage saved locally in your browser"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4 text-xs">
        <div className="space-y-1">
          <label htmlFor="wb-overwhelmed" className="font-semibold text-[#F1F5F9] block">
            1. What is feeling most overwhelming right now?
          </label>
          <textarea
            id="wb-overwhelmed"
            rows={2}
            value={draft.overwhelmedBy || ''}
            onChange={(e) => setDraft((d) => ({ ...d, overwhelmedBy: e.target.value }))}
            placeholder="e.g., Three assignments due Friday and worrying about hostel balance..."
            className="w-full p-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
          />
        </div>

        <div className="space-y-2">
          <label className="font-semibold text-[#F1F5F9] block">
            2. List &amp; prioritize your most important tasks (click priority pill to cycle)
          </label>
          <div className="space-y-2">
            {(draft.tasks || []).map((t, idx) => (
              <div key={t.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={t.text}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      tasks: d.tasks.map((x) =>
                        x.id === t.id ? { ...x, text: e.target.value } : x
                      ),
                    }))
                  }
                  placeholder={`Priority task ${idx + 1}...`}
                  className="flex-1 px-3 py-2 rounded-[9px] border border-[#2C4666] bg-[#0E1A2B] text-xs text-[#F1F5F9]"
                />
                <button
                  type="button"
                  onClick={() => handleCyclePriority(t.id)}
                  className={`px-2.5 py-1.5 rounded-lg font-semibold border cursor-pointer ${
                    t.priority === 'High'
                      ? 'bg-[#3B1519] text-[#F87171] border-[#7F2930]'
                      : t.priority === 'Medium'
                      ? 'bg-[#33250B] text-[#FBBF24] border-[#6B4C12]'
                      : 'bg-[#133840] text-[#5EEAD4] border-[#1F5E66]'
                  }`}
                >
                  {t.priority}
                </button>
                <button
                  type="button"
                  aria-label="Remove task"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      tasks: d.tasks.filter((x) => x.id !== t.id),
                    }))
                  }
                  className="p-1.5 text-[#94A3B8] hover:text-[#F87171] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add another task..."
              className="flex-1 px-3 py-1.5 rounded-[9px] border border-[#2C4666] bg-[#0E1A2B] text-xs text-[#F1F5F9]"
            />
            <Button variant="secondary" size="sm" onClick={handleAddTask}>
              <Plus className="w-3.5 h-3.5" /> Add Task
            </Button>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="wb-breakdown" className="font-semibold text-[#F1F5F9] block">
            3. Break one large task into tiny 15-minute sub-steps
          </label>
          <textarea
            id="wb-breakdown"
            rows={2}
            value={draft.breakdownSteps || ''}
            onChange={(e) => setDraft((d) => ({ ...d, breakdownSteps: e.target.value }))}
            placeholder="Step 1: Open rubric & create outline headings. Step 2: Write 150 words without editing..."
            className="w-full p-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="wb-next" className="font-semibold text-[#5EEAD4] block">
            4. Next single achievable action (right after closing this workbook)
          </label>
          <input
            id="wb-next"
            type="text"
            value={draft.nextAction || ''}
            onChange={(e) => setDraft((d) => ({ ...d, nextAction: e.target.value }))}
            placeholder="e.g., Email Dr. Rao / write 10-minute outline at 4:00 PM"
            className="w-full px-3 py-2 rounded-[10px] border border-[#2DD4BF]/50 bg-[#133840]/30 text-sm text-[#F1F5F9]"
          />
        </div>

        {workbookData.updatedAt && (
          <p className="text-[11px] text-[#34D399] flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Last saved locally: {new Date(workbookData.updatedAt).toLocaleString()}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#243B55]">
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={handleReset} className="text-[#94A3B8]">
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </Button>
            <Button variant="secondary" size="sm" onClick={handleDownload}>
              <Download className="w-3.5 h-3.5" /> Download
            </Button>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" /> Print
            </Button>
          </div>
          <Button
            variant="teal"
            size="sm"
            onClick={() => {
              saveWorkbook(draft);
            }}
          >
            Save Progress
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/* -------------------------------------------------------
 * FEATURE D: Need Help Sooner? (Safety-First Human Review)
 * ----------------------------------------------------- */
export function NeedHelpSoonerModal({
  isOpen,
  onClose,
  linkedRequestId = null,
  departmentId = 'welfare',
}) {
  const { submitNeedHelpSooner } = useApp();
  const [situationWorse, setSituationWorse] = useState('Yes');
  const [speakSooner, setSpeakSooner] = useState('Yes');
  const [supportType, setSupportType] = useState('Emotional wellbeing');
  const [targetDeptId, setTargetDeptId] = useState(
    departmentId === 'peer' ? 'welfare' : departmentId
  );
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = submitNeedHelpSooner({
      linkedRequestId,
      departmentId: targetDeptId,
      situationWorse,
      speakSooner,
      supportType,
      message,
    });
    setResult(res);
  };

  const resetAndClose = () => {
    setResult(null);
    setMessage('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetAndClose}
      title="Need Help Sooner?"
      subtitle="Safety checks run first — request faster human review or immediate safety help"
      maxWidth="max-w-xl"
    >
      {result?.laneOverride === 'A' ? (
        <div className="space-y-4">
          <div className="p-3 rounded-[11px] bg-[#3B1519]/80 border border-[#7F2930] text-xs text-[#FCA5A5] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              <strong>Lane A Safety Override Activated:</strong> Routine scheduling was stopped because immediate safety concerns were indicated.
            </span>
          </div>
          <UrgentSafetyScreen safetyInfo={result.safety} onReturnHome={resetAndClose} />
        </div>
      ) : result?.laneOverride === 'B' ? (
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-[14px] bg-[#10332A]/70 border border-[#1D6B53] space-y-2">
            <p className="text-sm font-bold text-[#34D399] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Request Flagged for Priority Human Review
            </p>
            <p className="text-[#CBD5E1] leading-relaxed">
              Your request (<strong>{result.request?.id}</strong>) passed deterministic safety screening and is now flagged in Lane B for a human coordinator to review.
            </p>
            <p className="text-[#94A3B8]">
              Note: A notification has been logged in the Coordinator Console for this browser session. If you begin feeling unsafe, use Crisis Support anytime.
            </p>
          </div>
          <div className="flex justify-end">
            <Button variant="teal" size="sm" onClick={resetAndClose}>
              Return to Portal
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-[#F1F5F9] block">
              Has your situation become more difficult?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Yes', 'Somewhat', 'No'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSituationWorse(opt)}
                  className={`py-2 px-3 rounded-[9px] border font-semibold cursor-pointer ${
                    situationWorse === opt
                      ? 'border-[#2DD4BF] bg-[#133840] text-[#5EEAD4]'
                      : 'border-[#243B55] bg-[#0E1A2B] text-[#94A3B8]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#F1F5F9] block">
              Do you need to speak with someone sooner?
            </label>
            <select
              value={speakSooner}
              onChange={(e) => setSpeakSooner(e.target.value)}
              className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            >
              <option value="Yes">Yes — request human navigator or callback sooner</option>
              <option value="Prefer written update first">Prefer written message first</option>
              <option value="Urgent — need immediate safety help">
                Urgent — I do not feel safe / need immediate human safety help
              </option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-[#F1F5F9] block">
                What kind of support do you need?
              </label>
              <select
                value={supportType}
                onChange={(e) => setSupportType(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-xs text-[#F1F5F9]"
              >
                <option value="Emotional wellbeing">Emotional wellbeing</option>
                <option value="Financial or hardship support">Financial or hardship support</option>
                <option value="Academic extension or workload">Academic extension or workload</option>
                <option value="Housing urgency">Housing urgency</option>
                <option value="Immediate safety concern">Immediate safety concern</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-[#F1F5F9] block">
                Suggested Support Team
              </label>
              <select
                value={targetDeptId}
                onChange={(e) => setTargetDeptId(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-xs text-[#F1F5F9]"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#F1F5F9] block">
              Additional message (optional)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share what changed or what would help right now..."
              className="w-full p-2.5 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#243B55]">
            <Button type="button" variant="ghost" size="sm" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" variant="teal" size="sm">
              <LifeBuoy className="w-3.5 h-3.5" />
              Submit Human Review Request
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

/* -------------------------------------------------------
 * FEATURE E: Support Resource Directory Modal
 * ----------------------------------------------------- */
export function ResourceDirectoryModal({ isOpen, onClose }) {
  const [selectedCatId, setSelectedCatId] = useState('emotional');
  const [selectedItem, setSelectedItem] = useState(null);

  const activeCategory =
    RESOURCE_DIRECTORY_CATEGORIES.find((c) => c.id === selectedCatId) ||
    RESOURCE_DIRECTORY_CATEGORIES[0];

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setSelectedItem(null);
        onClose();
      }}
      title="University Support Resource Directory"
      subtitle="Simulated Institutional Information (Demo) — Browse anonymously without logging details"
      maxWidth="max-w-2xl"
    >
      {selectedItem ? (
        <div className="space-y-4 text-xs">
          <button
            type="button"
            onClick={() => setSelectedItem(null)}
            className="inline-flex items-center gap-1.5 font-semibold text-[#5EEAD4] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {activeCategory.title}
          </button>

          <div className="p-4 rounded-[14px] bg-[#0E1A2B] border border-[#243B55] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="demo">Simulated Institutional Resource</Badge>
              <span className="text-[#94A3B8]">
                {selectedItem.format} • {selectedItem.duration}
              </span>
            </div>
            <h3 className="text-base font-bold text-[#F1F5F9]">{selectedItem.title}</h3>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">{selectedItem.body}</p>
            <div className="pt-2 border-t border-[#243B55] text-[#5EEAD4]">
              Demo Contact / Venue: {selectedItem.contact}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {RESOURCE_DIRECTORY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatId(cat.id)}
                className={`px-3 py-1.5 rounded-full font-semibold border cursor-pointer transition-colors ${
                  selectedCatId === cat.id
                    ? 'bg-[#168B8A] text-white border-[#2DD4BF]'
                    : 'bg-[#0E1A2B] text-[#94A3B8] border-[#243B55] hover:text-[#F1F5F9]'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#F1F5F9]">{activeCategory.title}</span>
              <Badge variant="demo">{activeCategory.badge}</Badge>
            </div>
            {activeCategory.items.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setSelectedItem(item)}
                className="w-full text-left p-3.5 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] hover:border-[#2DD4BF] transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-semibold text-[#F1F5F9]">{item.title}</p>
                  <p className="text-[#94A3B8] mt-0.5">
                    {item.format} • {item.duration}
                  </p>
                </div>
                <Badge variant="teal">
                  <BookOpen className="w-3 h-3" /> Read Guide
                </Badge>
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

/* -------------------------------------------------------
 * FEATURE F: 48-Hour Check-In Modal
 * ----------------------------------------------------- */
export function CheckIn48Modal({
  isOpen,
  onClose,
  departmentId = 'peer',
  linkedRequestId = null,
}) {
  const {
    student,
    checkBacks,
    scheduleLaneCCheckBack,
    cancelCheckBack,
    completeCheckBack,
  } = useApp();
  const [reminderPref, setReminderPref] = useState('In-app portal reminder (Demo)');
  const [activeCheckId, setActiveCheckId] = useState(null);
  const [improving, setImproving] = useState('Yes');
  const [stillNeeds, setStillNeeds] = useState('No');
  const [wantsHuman, setWantsHuman] = useState('No');
  const [notes, setNotes] = useState('');
  const [completionRes, setCompletionRes] = useState(null);

  const scheduled = checkBacks.filter(
    (c) => c.studentId === student.id && c.status === 'Scheduled'
  );

  const handleCompleteSubmit = (e) => {
    e.preventDefault();
    const res = completeCheckBack(activeCheckId, {
      improving,
      stillNeedsSupport: stillNeeds,
      wantsHumanSupport: wantsHuman,
      notes,
    });
    setCompletionRes(res);
    setActiveCheckId(null);
    setNotes('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setCompletionRes(null);
        setActiveCheckId(null);
        onClose();
      }}
      title="48-Hour Supportive Check-In"
      subtitle="Optional simulated in-app follow-up — cancel or escalate to a human anytime"
      maxWidth="max-w-lg"
    >
      {completionRes?.laneOverride === 'A' ? (
        <UrgentSafetyScreen
          safetyInfo={completionRes.safety}
          onReturnHome={() => {
            setCompletionRes(null);
            onClose();
          }}
        />
      ) : (
        <div className="space-y-4 text-xs">
          {completionRes?.laneOverride === 'B' && (
            <div className="p-3.5 rounded-[12px] bg-[#10332A] border border-[#1D6B53] text-[#CBD5E1]">
              <strong className="text-[#34D399] block">Transitioned to Lane B Human Support</strong>
              Request <strong>{completionRes.request?.id}</strong> was created for coordinator review.
            </div>
          )}

          {activeCheckId ? (
            <form onSubmit={handleCompleteSubmit} className="space-y-3 p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55]">
              <p className="text-sm font-bold text-[#5EEAD4]">Complete Check-In Now</p>
              <div>
                <label className="font-semibold text-[#F1F5F9] block mb-1">
                  Is your situation improving?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Yes', 'Same', 'No'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setImproving(opt)}
                      className={`py-1.5 rounded-lg border font-semibold cursor-pointer ${
                        improving === opt
                          ? 'border-[#2DD4BF] bg-[#133840] text-[#5EEAD4]'
                          : 'border-[#243B55] text-[#94A3B8]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#F1F5F9] block mb-1">
                    Do you still need support?
                  </label>
                  <select
                    value={stillNeeds}
                    onChange={(e) => setStillNeeds(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#2C4666] bg-[#122033] text-[#F1F5F9]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#F1F5F9] block mb-1">
                    Would you like to speak with someone?
                  </label>
                  <select
                    value={wantsHuman}
                    onChange={(e) => setWantsHuman(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#2C4666] bg-[#122033] text-[#F1F5F9]"
                  >
                    <option value="No">No, self-service is enough</option>
                    <option value="Yes">Yes, move to Lane B human support</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-[#F1F5F9] block mb-1">
                  Notes (checked deterministically for safety concerns)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="How are things going today?"
                  className="w-full p-2 rounded-lg border border-[#2C4666] bg-[#122033] text-[#F1F5F9]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setActiveCheckId(null)}>
                  Back
                </Button>
                <Button type="submit" variant="teal" size="sm">
                  Submit Check-In
                </Button>
              </div>
            </form>
          ) : (
            <>
              <div className="p-4 rounded-[12px] bg-[#0E1A2B] border border-[#243B55] space-y-3">
                <p className="font-semibold text-[#F1F5F9]">Schedule New 48-Hour Check-In</p>
                <div>
                  <label className="text-[#94A3B8] block mb-1">Reminder preference</label>
                  <select
                    value={reminderPref}
                    onChange={(e) => setReminderPref(e.target.value)}
                    className="w-full px-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#122033] text-[#F1F5F9]"
                  >
                    <option value="In-app portal reminder (Demo)">
                      In-app portal &amp; notification bell reminder (Demo)
                    </option>
                    <option value="My Requests activity banner (Demo)">
                      My Requests activity banner (Demo)
                    </option>
                  </select>
                </div>
                <p className="text-[11px] text-[#94A3B8]">
                  Prototype note: Check-ins are saved as local in-app reminders. No external SMS or email is dispatched.
                </p>
                <Button
                  variant="teal"
                  size="sm"
                  onClick={() =>
                    scheduleLaneCCheckBack({
                      departmentId,
                      topic: '48-hour supportive check-in',
                      reminderPreference: reminderPref,
                      linkedRequestId,
                    })
                  }
                >
                  <Clock className="w-3.5 h-3.5" />
                  Save 48-Hour Check-In
                </Button>
              </div>

              {scheduled.length > 0 && (
                <div className="space-y-2">
                  <p className="font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Your Scheduled Check-Ins ({scheduled.length})
                  </p>
                  {scheduled.map((chk) => (
                    <div
                      key={chk.id}
                      className="p-3 rounded-[11px] bg-[#172940] border border-[#243B55] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#F1F5F9]">{chk.topic}</span>
                        <Badge variant="teal">Scheduled (Demo)</Badge>
                      </div>
                      <p className="text-[#94A3B8]">
                        Due: {new Date(chk.checkBackAt).toLocaleString()} • {chk.reminderPreference}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setActiveCheckId(chk.id)}
                        >
                          Complete Check-In Now
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => cancelCheckBack(chk.id)}
                          className="text-[#F87171]"
                        >
                          Cancel Check-In
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
