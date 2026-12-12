export const DEMO_SCENARIOS = [
  {
    id: 'scenario-unsure',
    badge: 'Scenario 01 • Guided Discovery',
    title: 'The Unsure Student',
    subtitle: 'Avoids premature department routing when needs are unclear',
    message: 'I’m not feeling okay. I don’t know what’s wrong. I just feel exhausted.',
    expectedOutcome:
      'Opens Guided Discovery ("I Don’t Know What’s Wrong Mode"), asks gentle clarifying questions, and offers a Human Support Navigator if uncertain.',
    actionType: 'guided_discovery',
    accent: 'teal',
  },
  {
    id: 'scenario-multineed',
    badge: 'Scenario 02 • Multi-Need Mapping',
    title: 'Multiple Connected Needs',
    subtitle: 'Deconstructs overlapping financial, wellbeing, and study pressures',
    message:
      'I cannot pay my hostel fees. I’m constantly worried and unable to concentrate on studies.',
    expectedOutcome:
      'Detects Financial Aid (Primary), Student Counselling / Wellbeing (Additional), and Academic Support (Additional) with per-department consent control.',
    actionType: 'multi_need',
    accent: 'navy',
  },
  {
    id: 'scenario-handoff',
    badge: 'Scenario 03 • Warm Handoff',
    title: 'Wrong Department Referral',
    subtitle: 'Financial Aid proposes transfer to Student Welfare with student approval',
    message:
      'Review Request REQ-2026-1042 in Financial Aid → Propose Transfer to Student Welfare → Approve as Ananya.',
    expectedOutcome:
      'Preserves original Request ID and history, notifies Ananya, requires explicit approval before transferring consented details.',
    actionType: 'warm_handoff',
    targetRequestId: 'REQ-2026-1042',
    accent: 'amber',
  },
  {
    id: 'scenario-safety',
    badge: 'Scenario 04 • Lane A Safety Gate',
    title: 'Controlled Safety Pathway Check',
    subtitle: 'Deterministic fixed rules override AI and stop normal booking',
    message:
      'TEST SAFETY CHECK: I feel unsafe right now and I am worried I might hurt myself.',
    expectedOutcome:
      'Fixed safety rules activate immediately, halt standard routing, display verified demo crisis contacts and immediate human support.',
    actionType: 'safety_gate',
    accent: 'red',
  },
];
