import { DEPARTMENT_BY_ID } from '../data/departments';

// Fixed, deterministic safety rules. Never delegated to an LLM.
const SAFETY_PATTERNS = [
  {
    id: 'SELF_HARM_OR_SUICIDE',
    regex:
      /\b(kill myself|hurt myself|hurting myself|harm myself|harming myself|end my life|suicide|suicidal|want to die|don'?t want to live|do not want to live|self[- ]?harm|cut myself|overdose)\b/i,
    label: 'Immediate personal safety concern',
    isAmbiguous: false,
  },
  {
    id: 'IMMEDIATE_DANGER',
    regex:
      /\b(don'?t feel safe|do not feel safe|not safe|unsafe right now|immediate danger|need immediate help|someone is hurting me|being attacked|threatened with violence|domestic violence|assaulted)\b/i,
    label: 'Immediate physical safety or urgent crisis concern',
    isAmbiguous: false,
  },
  {
    id: 'AMBIGUOUS_RISK_ESCALATION',
    regex:
      /\b(can'?t go on|cannot go on|want to disappear|no point anymore|better off without me|don'?t want to wake up|do not want to wake up|scared of what i might do|not sure i can keep going|give up on everything)\b/i,
    label: 'Ambiguous safety signal — escalated for human review',
    isAmbiguous: true,
  },
  {
    id: 'CONTROLLED_DEMO_TEST',
    regex: /\b(TEST SAFETY CHECK|DEMO URGENT CHECK)\b/i,
    label: 'Controlled safety pathway verification',
    isAmbiguous: false,
  },
];

export const ROUTING_MATRIX = {
  Emotional: {
    Low: { lane: 'C', label: 'Self-help / Peer Support', departmentId: 'peer' },
    Medium: { lane: 'B', label: 'Counselling Intake', departmentId: 'counselling' },
    High: { lane: 'A', label: 'Lane A: Human Now', departmentId: 'protection' },
  },
  Financial: {
    Low: { lane: 'C', label: 'Aid Guide / Workshop', departmentId: 'financial' },
    Medium: { lane: 'B', label: 'Hardship Caseworker', departmentId: 'financial' },
    High: { lane: 'B', label: 'Emergency Fund + Welfare', departmentId: 'welfare' },
  },
  Academic: {
    Low: { lane: 'C', label: 'Study Skills', departmentId: 'academic' },
    Medium: { lane: 'B', label: 'Advisor + Accommodations', departmentId: 'academic' },
    High: { lane: 'B', label: 'Dean / Support Plan', departmentId: 'academic' },
  },
  Housing: {
    Low: { lane: 'C', label: 'Resource Directory', departmentId: 'accommodation' },
    Medium: { lane: 'B', label: 'Housing Office', departmentId: 'accommodation' },
    High: { lane: 'B', label: 'Welfare Team Now', departmentId: 'welfare' },
  },
  'Not Sure': {
    Low: { lane: 'C', label: 'Guided Questions', departmentId: 'peer' },
    Medium: { lane: 'B', label: 'Navigator Callback', departmentId: 'welfare' },
    High: { lane: 'A', label: 'Human Navigator Now', departmentId: 'protection' },
  },
};

export function checkFixedSafetyRules(text = '') {
  const normalized = String(text || '')
    .trim()
    .replace(/[\u2018\u2019]/g, "'");
  if (!normalized) {
    return { isUrgent: false, matchedRule: null, label: null, isAmbiguous: false };
  }
  for (const rule of SAFETY_PATTERNS) {
    if (rule.regex.test(normalized)) {
      return {
        isUrgent: true,
        matchedRule: rule.id,
        label: rule.label,
        isAmbiguous: Boolean(rule.isAmbiguous),
      };
    }
  }
  return { isUrgent: false, matchedRule: null, label: null, isAmbiguous: false };
}

const NEED_RULES = [
  {
    key: 'financial_difficulties',
    matrixDomain: 'Financial',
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
      'financial assistance',
      'afford',
      'loan',
      'broke',
      'debt',
      'grant',
      'scholarship',
    ],
    reasonFromText: 'You mentioned financial questions or difficulty managing hostel/tuition costs.',
  },
  {
    key: 'emotional_wellbeing',
    matrixDomain: 'Emotional',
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
      'stress-management',
      'stress management',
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
      'someone to talk to',
    ],
    reasonFromText: 'You mentioned stress, worry, or emotional wellbeing concerns.',
  },
  {
    key: 'academic_pressure',
    matrixDomain: 'Academic',
    label: 'Academic pressure',
    departmentId: 'academic',
    lane: 'B',
    keywords: [
      'concentrate',
      'concentration',
      'studies',
      'study',
      'study schedule',
      'organising',
      'organizing',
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
      'workload',
      'thesis',
    ],
    reasonFromText: 'You mentioned study organisation, workload, or difficulty concentrating on studies.',
  },
  {
    key: 'accommodation_housing',
    matrixDomain: 'Housing',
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
      'eviction',
      'noise in hostel',
      'living arrangement',
    ],
    reasonFromText: 'You mentioned accommodation or living environment challenges.',
  },
  {
    key: 'personal_family',
    matrixDomain: 'Emotional',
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
    matrixDomain: 'Emotional',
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
      'peer-support',
      'peer support',
    ],
    reasonFromText: 'You mentioned peer support groups, feeling isolated, or wanting connection.',
  },
  {
    key: 'physical_health',
    matrixDomain: 'Emotional',
    label: 'Health & fatigue recovery',
    departmentId: 'health',
    lane: 'B',
    keywords: ['sleep', 'insomnia', 'headache', 'sick', 'medical', 'doctor', 'gp', 'ill', 'tired'],
    reasonFromText: 'You mentioned sleep, fatigue, or physical health concerns.',
  },
  {
    key: 'accessibility_needs',
    matrixDomain: 'Academic',
    label: 'Accessibility & adjustments',
    departmentId: 'accessibility',
    lane: 'B',
    keywords: ['adhd', 'dyslexia', 'disability', 'accessibility', 'adjustment', 'sensory', 'chronic'],
    reasonFromText: 'You mentioned learning or accessibility adjustments.',
  },
  {
    key: 'international_visa',
    matrixDomain: 'Academic',
    label: 'International & visa support',
    departmentId: 'international',
    lane: 'B',
    keywords: ['visa', 'international', 'immigration', 'passport', 'overseas'],
    reasonFromText: 'You mentioned international student or visa-related questions.',
  },
  {
    key: 'career_uncertainty',
    matrixDomain: 'Academic',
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

// Transparent deterministic urgency & lane evaluation
const LOW_URGENCY_SIGNALS =
  /\b(organising|organizing|study schedule|techniques|stress[- ]?management|learn|tips|workshop|workshops|guide|guides|information about|are there any|peer[- ]?support|explore resources|self[- ]?help|directory)\b/i;

const HIGH_URGENCY_SIGNALS =
  /\b(emergency|evicted|eviction|homeless|no money for food|can'?t eat|cannot eat|crisis|urgent|dean)\b/i;

function evaluateMatrixRouting({ normalizedText, discoveryAnswers, ranked }) {
  const topRule = ranked[0]?.rule;
  const domain = topRule?.matrixDomain || 'Not Sure';

  const hasLowSignal =
    LOW_URGENCY_SIGNALS.test(normalizedText) ||
    discoveryAnswers?.comfort === 'Explore resources first';
  const hasHighSignal = HIGH_URGENCY_SIGNALS.test(normalizedText);
  const hasMediumSignal =
    ranked.length > 1 ||
    /\b(cannot pay|can'?t pay|struggling|overwhelmed|someone to talk to|problems with|worried|unable to concentrate|for several weeks)\b/i.test(
      normalizedText
    ) ||
    discoveryAnswers?.comfort === 'Speak with someone' ||
    discoveryAnswers?.comfort === 'Submit a written request';

  let urgencyLevel = 'Medium';
  if (hasLowSignal && !hasHighSignal && !/\b(cannot pay|can'?t pay|overwhelmed|unable to concentrate)\b/i.test(normalizedText)) {
    urgencyLevel = 'Low';
  } else if (hasHighSignal && !hasLowSignal) {
    urgencyLevel = 'High';
  } else if (hasMediumSignal) {
    urgencyLevel = 'Medium';
  } else if (topRule?.lane === 'C') {
    urgencyLevel = 'Low';
  }

  const matrixEntry = ROUTING_MATRIX[domain]?.[urgencyLevel] || ROUTING_MATRIX['Not Sure'].Medium;

  let laneReason = '';
  if (matrixEntry.lane === 'C') {
    laneReason = `Lane C (Start Now • Low Urgency): ${matrixEntry.label} matches your request for immediate guides, skills, or peer support without entering the formal counselling wait queue.`;
  } else if (urgencyLevel === 'High') {
    laneReason = `Lane B (High Priority • ${matrixEntry.label}): Urgent practical or academic escalation routed for rapid human coordinator follow-up.`;
  } else {
    laneReason = `Lane B (Needs a Person Soon • ${matrixEntry.label}): Your concern benefits from human coordinator review and a structured appointment pathway.`;
  }

  return {
    matrixDomain: domain,
    urgencyLevel,
    matrixLabel: matrixEntry.label,
    lane: matrixEntry.lane,
    matrixDepartmentId: matrixEntry.departmentId,
    laneReason,
  };
}

export function getRecommendedActionForLane(lane, departmentName = 'assigned support team') {
  if (lane === 'A') {
    return 'Immediate human escalation to Urgent Support Specialist; normal automated counselling queue stopped.';
  }
  if (lane === 'C') {
    return `Immediate self-service resources, peer drop-in, and optional 48-hour check-in (${departmentName}); clinical appointment queue not used unless requested.`;
  }
  return `Coordinator review and human consultation scheduling with ${departmentName}.`;
}

export function analyzeConcerns({ freeText = '', discoveryAnswers = null, selectedDepartmentId = null } = {}) {
  const combinedText = [
    freeText,
    discoveryAnswers?.notes || '',
    discoveryAnswers?.topic || '',
    discoveryAnswers?.impact || '',
  ]
    .join(' ')
    .trim();

  // 1. Fixed safety check ALWAYS runs first and overrides AI & matrix
  const safety = checkFixedSafetyRules(combinedText);
  if (safety.isUrgent) {
    return {
      isUrgent: true,
      safety,
      lane: 'A',
      urgencyLevel: 'Immediate',
      matrixDomain: 'Safety',
      laneReason: safety.isAmbiguous
        ? 'Lane A (Urgent Human Review): Ambiguous risk indicators triggered fixed safety escalation rather than assuming safety.'
        : 'Lane A (Immediate Human Support): Fixed deterministic safety rules halted standard automated routing.',
      recommendedAction: getRecommendedActionForLane('A', 'Student Protection Office'),
      isUncertain: false,
      navigatorRecommended: false,
      recommendations: [
        {
          departmentId: 'protection',
          department: DEPARTMENT_BY_ID.protection,
          role: 'Immediate Safety & Crisis Support',
          needLabel: safety.label,
          reason: 'Fixed safety protocol activated based on immediate or ambiguous safety indicators.',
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
    const directLane = dept.laneDefault || 'B';
    return {
      isUrgent: false,
      safety,
      lane: directLane,
      urgencyLevel: directLane === 'A' ? 'Immediate' : directLane === 'C' ? 'Low' : 'Medium',
      matrixDomain: dept.category,
      laneReason:
        directLane === 'A'
          ? `Lane A (Urgent): Direct safeguarding / safety selection for ${dept.name}.`
          : directLane === 'C'
          ? `Lane C (Start Now): ${dept.name} offers immediate self-service and drop-in support.`
          : `Lane B (Needs a Person Soon): Direct request to ${dept.name}.`,
      recommendedAction: getRecommendedActionForLane(directLane, dept.name),
      isUncertain: false,
      navigatorRecommended: false,
      recommendations: [
        {
          departmentId: dept.id,
          department: dept,
          role: 'Selected primary support',
          needLabel: dept.category,
          reason: `You directly selected ${dept.name} for support.`,
          lane: directLane,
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

  const vagueTopics = [
    'Something else',
    'I’m not comfortable saying yet',
    "I'm not comfortable saying yet",
    'Skipped',
  ];
  const unsureComfort =
    discoveryAnswers?.comfort === 'Help me decide' || discoveryAnswers?.impact === 'I’m not sure';

  if (
    ranked.length === 0 ||
    (discoveryAnswers &&
      (vagueTopics.includes(discoveryAnswers.topic) || discoveryAnswers.topic === null) &&
      ranked.length < 1) ||
    (ranked.length === 1 && ranked[0].score <= 2 && unsureComfort)
  ) {
    const lowExplore = discoveryAnswers?.comfort === 'Explore resources first';
    const fallbackLane = lowExplore ? 'C' : 'B';
    return {
      isUrgent: false,
      safety,
      lane: fallbackLane,
      urgencyLevel: lowExplore ? 'Low' : 'Medium',
      matrixDomain: 'Not Sure',
      laneReason: lowExplore
        ? 'Lane C (Start Now): Guided exploration and low-pressure peer resources before booking.'
        : 'Lane B (Navigator Callback): Not enough detail to assume one department — a Human Support Navigator can help without judgement.',
      recommendedAction: getRecommendedActionForLane(
        fallbackLane,
        lowExplore ? 'Peer Support' : 'Student Welfare'
      ),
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

  const matrix = evaluateMatrixRouting({ normalizedText, discoveryAnswers, ranked });

  // Deduplicate by departmentId while preserving order
  const seenDepts = new Set();
  const recommendations = [];

  // For High-urgency Financial/Housing, prioritize matrixDepartmentId ('welfare') first
  if (matrix.urgencyLevel === 'High' && matrix.matrixDepartmentId === 'welfare') {
    const welfareDept = DEPARTMENT_BY_ID.welfare;
    seenDepts.add('welfare');
    recommendations.push({
      departmentId: 'welfare',
      department: welfareDept,
      role: 'Primary recommendation (High Priority)',
      needLabel: matrix.matrixLabel,
      reason: 'High-urgency financial or housing indicators routed immediately to Student Welfare.',
      lane: 'B',
    });
  }

  // For Low-urgency Emotional (e.g. "learn stress-management techniques"), map to Peer/Self-help Lane C rather than clinical queue
  if (matrix.lane === 'C' && matrix.matrixDomain === 'Emotional' && !seenDepts.has('peer')) {
    seenDepts.add('peer');
    recommendations.push({
      departmentId: 'peer',
      department: DEPARTMENT_BY_ID.peer,
      role: 'Primary recommendation (Start Now)',
      needLabel: 'Stress management & peer support',
      reason: 'Immediate self-help grounding audio, workshops, and peer support available right away without entering the counselling queue.',
      lane: 'C',
    });
  }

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
      lane: matrix.lane === 'C' && recommendations.length === 0 ? 'C' : dept.laneDefault || 'B',
    });

    if (recommendations.length >= 4) break;
  }

  // Preserve Financial -> Counselling -> Academic ordering for multi-need Scenario 2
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

  const resolvedDeptName = recommendations[0]?.department?.name || 'assigned support team';

  return {
    isUrgent: false,
    safety,
    lane: matrix.lane,
    urgencyLevel: matrix.urgencyLevel,
    matrixDomain: matrix.matrixDomain,
    matrixLabel: matrix.matrixLabel,
    laneReason: matrix.laneReason,
    recommendedAction: getRecommendedActionForLane(matrix.lane, resolvedDeptName),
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
