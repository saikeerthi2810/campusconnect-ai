import { analyzeConcerns, checkFixedSafetyRules } from './routingService';

/**
 * CampusConnect Assistant (Rules-First, AI-Second Architecture)
 * Operates deterministically in demo mode with no exposed API keys.
 * Never diagnoses, provides therapy, or bypasses fixed safety rules.
 */

export const AI_MODE_INFO = {
  isDemoMode: true,
  label: 'Demo Mode • Rules-First Deterministic Engine',
  disclaimer:
    'CampusConnect Assistant helps identify support options and draft neutral summaries. It does not diagnose, provide therapy, or replace emergency care.',
};

export function interpretStudentMessage(message) {
  const trimmed = String(message || '').trim();
  if (!trimmed) {
    return {
      status: 'empty',
      reply: 'Please share a few words about what has been going on—even if you are not sure where to start.',
      analysis: null,
    };
  }

  // 1. Fixed safety rules always execute before any interpretation
  const safety = checkFixedSafetyRules(trimmed);
  if (safety.isUrgent) {
    return {
      status: 'urgent',
      isUrgent: true,
      reply:
        'Thank you for sharing this. Because your message indicates an immediate safety concern, standard routing has been paused so you can connect directly with human crisis and campus safety support right away.',
      analysis: analyzeConcerns({ freeText: trimmed }),
    };
  }

  // 2. Check if student expresses uncertainty without clear domain keywords
  const normalized = trimmed.replace(/[\u2018\u2019]/g, "'");
  const unsurePhrase =
    /\b(don't know|do not know|not sure|unsure|not feeling okay|exhausted|confused|lost|no idea|where to start)\b/i.test(
      normalized
    );
  const analysis = analyzeConcerns({ freeText: trimmed });

  if (unsurePhrase && analysis.recommendations.length <= 1) {
    return {
      status: 'needs_discovery',
      isUrgent: false,
      reply:
        "It makes complete sense not to have all the answers right now. Let's take a gentle step-by-step look together—or connect you directly with a human Support Navigator.",
      analysis,
      suggestGuidedDiscovery: true,
    };
  }

  if (analysis.lane === 'C') {
    const top = analysis.recommendations[0];
    return {
      status: 'lane_c',
      isUrgent: false,
      reply: `This looks well suited for Lane C (Start Now) — ${top.department.name} offers immediate self-help guides, workshops, or peer support without waiting in a formal queue. You can also switch to human support anytime.`,
      analysis,
      suggestGuidedDiscovery: false,
    };
  }

  if (analysis.recommendations.length > 1) {
    const names = analysis.recommendations.map((r) => r.department.name).join(', ');
    return {
      status: 'multi_need',
      isUrgent: false,
      reply: `It sounds like a few connected things are happening at once. Based on what you shared, we mapped options across ${names}. You stay in control of which teams you want to involve.`,
      analysis,
      suggestGuidedDiscovery: false,
    };
  }

  const top = analysis.recommendations[0];
  return {
    status: 'mapped',
    isUrgent: false,
    reply: `Based on what you shared, ${top.department.name} (Lane ${analysis.lane}) looks like a relevant place to start. You can review the pathway, adjust what is shared, or explore other options.`,
    analysis,
    suggestGuidedDiscovery: false,
  };
}

export function generateNeutralSummary({
  primaryNeed,
  additionalNeeds = [],
  freeText = '',
  discoveryAnswers = null,
}) {
  const parts = [];

  if (freeText && freeText.trim().length > 0) {
    const cleaned = freeText.trim().replace(/\s+/g, ' ');
    parts.push(
      `Student shared: "${cleaned.length > 220 ? cleaned.slice(0, 217) + '...' : cleaned}"`
    );
  } else if (discoveryAnswers) {
    const topic = discoveryAnswers.topic && discoveryAnswers.topic !== 'Skipped'
      ? discoveryAnswers.topic
      : null;
    const impact = discoveryAnswers.impact && discoveryAnswers.impact !== 'Skipped'
      ? discoveryAnswers.impact
      : null;
    if (topic) parts.push(`Primary area noted: ${topic}.`);
    if (impact) parts.push(`Current impact: ${impact}.`);
  }

  if (parts.length === 0) {
    parts.push(`Requesting support regarding ${primaryNeed || 'student support needs'}.`);
  }

  if (additionalNeeds.length > 0) {
    parts.push(`Connected context noted: ${additionalNeeds.join(', ')}.`);
  }

  return parts.join(' ');
}
