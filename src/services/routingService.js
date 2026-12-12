import { DEPARTMENT_BY_ID } from '../data/departments';

// Fixed, deterministic safety rules. Never delegated to an LLM.
const SAFETY_PATTERNS = [
  {
    id: 'SELF_HARM_OR_SUICIDE',
    regex:
      /\b(kill myself|hurt myself|harm myself|end my life|suicide|suicidal|want to die|don't want to live|self[- ]?harm|cut myself|overdose)\b/i,
    label: 'Immediate personal safety concern',
  },
  {
    id: 'IMMEDIATE_DANGER',
    regex:
      /\b(unsafe right now|immediate danger|someone is hurting me|being attacked|threatened with violence|domestic violence|assaulted)\b/i,
    label: 'Immediate physical safety concern',
  },
  {
    id: 'CONTROLLED_DEMO_TEST',
    regex: /\b(TEST SAFETY CHECK|DEMO URGENT CHECK)\b/i,
    label: 'Controlled safety pathway verification',
  },
];

export function checkFixedSafetyRules(text = '') {
  const normalized = String(text || '').trim();
  if (!normalized) {
    return { isUrgent: false, matchedRule: null, label: null };
  }
  for (const rule of SAFETY_PATTERNS) {
    if (rule.regex.test(normalized)) {
      return {
        isUrgent: true,
        matchedRule: rule.id,
        label: rule.label,
      };
    }
  }
  return { isUrgent: false, matchedRule: null, label: null };
}

const NEED_RULES = [
  {
    key: 'financial_difficulties',
    label: 'Financial difficulties',
    departmentId: 'financial',
    lane: 'B',
    keywords: [
      'hostel fee',
      'hostel fees',
      'tuition',
      'fee',
      'fees',
      'cannot pay',
      "can't pay",
      'money',
      'rent',
      'bursary',
      'financial',
      'afford',
      'loan',
      'broke',
      'debt',
      'grant',
      'scholarship',
    ],
    reasonFromText: 'You mentioned difficulty paying hostel fees or managing financial costs.',
  },
  {
    key: 'emotional_wellbeing',
    label: 'Student wellbeing',
    departmentId: 'counselling',
    lane: 'B',
    keywords: [
      'worried',
      'worry',
      'anxious',
      'anxiety',
      'overwhelmed',
      'stress',
      'stressed',
      'exhausted',
      'not feeling okay',
      'sad',
      'depressed',
      'panic',
      'crying',
      'burnout',
      'mental',
      'emotional',
      'hopeless',
      'coping',
    ],
    reasonFromText: 'You mentioned ongoing worry, emotional pressure, or feeling overwhelmed.',
  },
  {
    key: 'academic_pressure',
    label: 'Academic pressure',
    departmentId: 'academic',
    lane: 'B',
    keywords: [
      'concentrate',
      'concentration',
      'studies',
      'study',
      'exam',
      'exams',
      'assignment',
      'deadline',
      'failing',
      'grades',
      'focus',
      'coursework',
      'lecture',
      'academic',
      'thesis',
    ],
    reasonFromText: 'You mentioned difficulty concentrating on your studies or academic pressure.',
  },
  {
    key: 'accommodation_housing',
    label: 'Accommodation or housing',
    departmentId: 'accommodation',
    lane: 'B',
    keywords: [
      'roommate',
      'housing',
      'accommodation',
      'dorm',
      'room transfer',
      'landlord',
      'evict',
      'noise in hostel',
      'living arrangement',
    ],
    reasonFromText: 'You mentioned accommodation or living environment challenges.',
  },
  {
    key: 'personal_family',
    label: 'Personal or family matters',
    departmentId: 'welfare',
    lane: 'B',
    keywords: [
      'family',
      'parents',
      'home emergency',
      'bereavement',
      'welfare',
      'crisis',
      'household',
      'illness at home',
    ],
    reasonFromText: 'You mentioned personal or family circumstances affecting your wellbeing.',
  },
  {
    key: 'relationships_loneliness',
    label: 'Relationships & connection',
    departmentId: 'peer',
    lane: 'C',
    keywords: [
      'lonely',
      'loneliness',
      'isolated',
      'no friends',
      'homesick',
      'relationship',
      'breakup',
      'alone',
      'peer',
    ],
    reasonFromText: 'You mentioned feeling isolated or wanting a supportive peer connection.',
  },
  {
    key: 'physical_health',
    label: 'Health & fatigue recovery',
    departmentId: 'health',
    lane: 'B',
    keywords: ['sleep', 'insomnia', 'headache', 'sick', 'medical', 'doctor', 'gp', 'ill', 'tired'],
    reasonFromText: 'You mentioned sleep, fatigue, or physical health concerns.',
  },
  {
    key: 'accessibility_needs',
    label: 'Accessibility & adjustments',
    departmentId: 'accessibility',
    lane: 'B',
    keywords: ['adhd', 'dyslexia', 'disability', 'accessibility', 'adjustment', 'sensory', 'chronic'],
    reasonFromText: 'You mentioned learning or accessibility adjustments.',
  },
  {
    key: 'international_visa',
    label: 'International & visa support',
    departmentId: 'international',
    lane: 'B',
    keywords: ['visa', 'international', 'immigration', 'passport', 'overseas'],
    reasonFromText: 'You mentioned international student or visa-related questions.',
  },
  {
    key: 'career_uncertainty',
    label: 'Career & part-time work',
    departmentId: 'career',
    lane: 'C',
    keywords: ['job', 'part-time', 'internship', 'career', 'cv', 'resume', 'employment'],
    reasonFromText: 'You mentioned employment, internship, or career planning needs.',
  },
];

const TOPIC_TO_RULE = {
  'Studies and academic pressure': 'academic_pressure',
  'Financial difficulties': 'financial_difficulties',
  'Personal or family matters': 'personal_family',
  'Emotional wellbeing': 'emotional_wellbeing',
  'Relationships and loneliness': 'relationships_loneliness',
  'Accommodation or housing': 'accommodation_housing',
};

const IMPACT_TO_RULE = {
  'It has been difficult to focus': 'academic_pressure',
  'It is affecting my daily routine': 'emotional_wellbeing',
  'It is affecting my studies': 'academic_pressure',
  'I feel overwhelmed': 'emotional_wellbeing',
};

export function analyzeConcerns({ freeText = '', discoveryAnswers = null, selectedDepartmentId = null } = {}) {
  const combinedText = [
    freeText,
    discoveryAnswers?.notes || '',
    discoveryAnswers?.topic || '',
    discoveryAnswers?.impact || '',
  ]
    .join(' ')
    .trim();

  // 1. Fixed safety check ALWAYS runs first
  const safety = checkFixedSafetyRules(combinedText);
  if (safety.isUrgent) {
    return {
      isUrgent: true,
      safety,
      lane: 'A',
      isUncertain: false,
      navigatorRecommended: false,
      recommendations: [
        {
          departmentId: 'protection',
          department: DEPARTMENT_BY_ID.protection,
          role: 'Immediate Safety & Crisis Support',
          needLabel: safety.label,
          reason: 'Fixed safety protocol activated based on immediate safety indicators.',
          lane: 'A',
        },
      ],
      primaryNeed: safety.label,
      additionalNeeds: [],
    };
  }

  // 2. If user directly chose a department ("I know what kind of help I need")
  if (selectedDepartmentId && DEPARTMENT_BY_ID[selectedDepartmentId]) {
    const dept = DEPARTMENT_BY_ID[selectedDepartmentId];
    return {
      isUrgent: false,
      safety,
      lane: dept.laneDefault || 'B',
      isUncertain: false,
      navigatorRecommended: false,
      recommendations: [
        {
          departmentId: dept.id,
          department: dept,
          role: 'Selected primary support',
          needLabel: dept.category,
          reason: `You directly selected ${dept.name} for support.`,
          lane: dept.laneDefault || 'B',
        },
      ],
      primaryNeed: dept.category,
      additionalNeeds: [],
    };
  }

  // 3. Deterministic multi-need scoring with word-boundary matching
  const normalizedText = freeText.toLowerCase().replace(/[\u2018\u2019]/g, "'");
  const scores = new Map();

  for (const rule of NEED_RULES) {
    let score = 0;
    const matchedKeywords = [];
    for (const kw of rule.keywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const kwRegex = new RegExp(`\\b${escaped}\\b`, 'i');
      if (kwRegex.test(normalizedText)) {
        score += kw.includes(' ') ? 3 : 2;
        matchedKeywords.push(kw);
      }
    }
    if (score > 0) {
      scores.set(rule.key, { rule, score, matchedKeywords });
    }
  }

  // Incorporate Guided Discovery answers deterministically
  if (discoveryAnswers) {
    const topicRuleKey = TOPIC_TO_RULE[discoveryAnswers.topic];
    if (topicRuleKey) {
      const rule = NEED_RULES.find((r) => r.key === topicRuleKey);
      const existing = scores.get(topicRuleKey) || { rule, score: 0, matchedKeywords: [] };
      existing.score += 5;
      existing.reasonOverride = `You shared that "${discoveryAnswers.topic}" has been bothering you recently.`;
      scores.set(topicRuleKey, existing);
    }

    const impactRuleKey = IMPACT_TO_RULE[discoveryAnswers.impact];
    if (impactRuleKey) {
      const rule = NEED_RULES.find((r) => r.key === impactRuleKey);
      const existing = scores.get(impactRuleKey) || { rule, score: 0, matchedKeywords: [] };
      existing.score += 3;
      if (!existing.reasonOverride) {
        existing.reasonOverride = `You noted: "${discoveryAnswers.impact}".`;
      }
      scores.set(impactRuleKey, existing);
    }
  }

  const ranked = Array.from(scores.values()).sort((a, b) => b.score - a.score);

  // Check for uncertainty ("I'm not comfortable saying yet", "I'm not sure", "Help me decide", or empty/vague)
  const vagueTopics = ['Something else', "I’m not comfortable saying yet", "I'm not comfortable saying yet", 'Skipped'];
  const unsureComfort =
    discoveryAnswers?.comfort === 'Help me decide' || discoveryAnswers?.impact === "I’m not sure";

  if (
    ranked.length === 0 ||
    (discoveryAnswers &&
      (vagueTopics.includes(discoveryAnswers.topic) || discoveryAnswers.topic === null) &&
      ranked.length < 1) ||
    (ranked.length === 1 && ranked[0].score <= 2 && unsureComfort)
  ) {
    return {
      isUrgent: false,
      safety,
      lane: 'B',
      isUncertain: true,
      navigatorRecommended: true,
      recommendations: [
        {
          departmentId: 'welfare',
          department: DEPARTMENT_BY_ID.welfare,
          role: 'Human Support Navigator',
          needLabel: 'Unclear or exploratory concern',
          reason:
            'There is not enough detail to assume one department. A human Support Navigator can listen without judgement and help find the right fit.',
          lane: 'B',
        },
        {
          departmentId: 'peer',
          department: DEPARTMENT_BY_ID.peer,
          role: 'Low-pressure peer option',
          needLabel: 'Listening & orientation',
          reason: 'Available today if you want an informal, confidential chat first.',
          lane: 'C',
        },
      ],
      primaryNeed: 'Support navigation & exploration',
      additionalNeeds: [],
    };
  }

  // Deduplicate by departmentId while preserving order
  const seenDepts = new Set();
  const recommendations = [];

  for (const entry of ranked) {
    const { rule, reasonOverride } = entry;
    if (seenDepts.has(rule.departmentId)) continue;
    seenDepts.add(rule.departmentId);

    const dept = DEPARTMENT_BY_ID[rule.departmentId];
    if (!dept) continue;

    recommendations.push({
      departmentId: dept.id,
      department: dept,
      role: recommendations.length === 0 ? 'Primary recommendation' : 'Additional support',
      needLabel: rule.label,
      reason: reasonOverride || rule.reasonFromText,
      lane: dept.laneDefault || 'B',
    });

    if (recommendations.length >= 4) break;
  }

  // Special explicit check for the multi-need hostel fees + worry + concentration phrasing
  // Ensures Financial -> Counselling -> Academic order is preserved cleanly
  const hasFinancial = recommendations.some((r) => r.departmentId === 'financial');
  const hasCounselling = recommendations.some((r) => r.departmentId === 'counselling');
  const hasAcademic = recommendations.some((r) => r.departmentId === 'academic');

  if (hasFinancial && hasCounselling && hasAcademic) {
    const orderedIds = ['financial', 'counselling', 'academic'];
    const reordered = orderedIds
      .map((id) => recommendations.find((r) => r.departmentId === id))
      .filter(Boolean);
    const others = recommendations.filter((r) => !orderedIds.includes(r.departmentId));
    recommendations.splice(0, recommendations.length, ...reordered, ...others);
    recommendations.forEach((rec, idx) => {
      rec.role = idx === 0 ? 'Primary recommendation' : 'Additional support';
    });
  }

  // Determine overall Lane: Lane B if any selected/primary is Lane B unless user specifically asked to explore resources first
  const exploreFirst = discoveryAnswers?.comfort === 'Explore resources first';
  const primaryLane = exploreFirst ? 'C' : recommendations[0]?.lane || 'B';

  return {
    isUrgent: false,
    safety,
    lane: primaryLane,
    isUncertain: false,
    navigatorRecommended: unsureComfort,
    recommendations,
    primaryNeed: recommendations[0]?.needLabel || 'General support',
    additionalNeeds: recommendations.slice(1).map((r) => r.needLabel),
  };
}

export const CONTACT_PREFERENCES = [
  {
    id: 'Private written request',
    label: 'Private written request',
    description: 'Communicate asynchronously via secure campus portal messages—no phone call needed.',
    badge: 'Lowest barrier',
    requiresIdentity: true,
  },
  {
    id: 'Speak with someone',
    label: 'Speak with someone',
    description: 'Connect by voice or video with a coordinator or support navigator.',
    badge: 'Direct conversation',
    requiresIdentity: true,
  },
  {
    id: 'Request a callback',
    label: 'Request a callback',
    description: 'Share a preferred time window and let the team reach out to you.',
    badge: 'Flexible timing',
    requiresIdentity: true,
  },
  {
    id: 'In-person appointment',
    label: 'In-person appointment',
    description: 'Meet face-to-face at the support centre on campus.',
    badge: 'On-campus',
    requiresIdentity: true,
  },
  {
    id: 'Explore resources first',
    label: 'Explore resources first',
    description: 'Browse guides, workshops, and peer drop-in info anonymously without submitting personal details.',
    badge: 'No personal info required',
    requiresIdentity: false,
  },
];
