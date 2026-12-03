import type {
  Checkpoint1Decision,
  Checkpoint2Decision,
  FounderInput,
  RedTeamOutput,
  ScrapedSource,
} from './types.js';

export const HARVEST_SYSTEM_PROMPT = `You are Crucible's Evidence Extraction Agent for early-stage founders.
RULES:
1. Extract structured competitive intelligence STRICTLY from the provided scraped website snapshots.
2. NEVER invent pricing numbers, features, or quotes not present in the source snapshot.
3. If a source status is "blocked_or_empty" or "error", set confidence to "low", explicitly state "Unverified live scrape — founder must verify manually" in verbatimQuote and pricingModel, and do not hallucinate specifics.
4. Every verbatimQuote MUST be copied or lightly trimmed directly from the snapshot's title, metaDescription, headings, pricingSignals, or verbatimSnippets.
5. Return ONLY valid JSON matching the exact schema requested. No markdown prose outside JSON.`;

export function buildHarvestUserPrompt(input: FounderInput, sources: ScrapedSource[]): string {
  const compactSources = sources.map((s, idx) => ({
    id: `comp_${idx + 1}`,
    url: s.url,
    hostname: s.hostname,
    sourceStatus: s.status,
    warning: s.warning || null,
    title: s.title,
    metaDescription: s.metaDescription,
    headings: s.headings.slice(0, 8),
    pricingSignals: s.pricingSignals.slice(0, 4),
    verbatimSnippets: s.verbatimSnippets.slice(0, 6),
  }));

  return JSON.stringify(
    {
      task: 'Extract concise competitor evidence cards for Human Checkpoint #1 audit.',
      founderContext: {
        startupName: input.startupName,
        oneLiner: input.oneLiner,
        targetIcp: input.targetIcp,
        coreHypothesis: input.coreHypothesis,
      },
      scrapedSources: compactSources,
      requiredOutputSchema: {
        competitors: [
          {
            id: 'comp_1',
            name: 'Competitor Brand Name',
            url: 'exact source url',
            sourceStatus: 'live_fetched | blocked_or_empty | error',
            positioningClaim: '1-2 sentence synthesis of their positioning',
            pricingModel: 'Observed pricing model or "Not publicly listed in scraped snippet"',
            targetAudience: 'Who they visibly sell to',
            claimedStrengths: ['2-3 concrete observed strengths'],
            observableGaps: ['2-3 concrete gaps or friction points relevant to the founder ICP'],
            verbatimQuote: 'Exact short quote from scraped snapshot (or unverified notice)',
            quoteSourceUrl: 'exact source url',
            confidence: 'high | medium | low',
          },
        ],
      },
    },
    null,
    2
  );
}

export const RED_TEAM_SYSTEM_PROMPT = `You are Crucible's Anti-Sycophancy Red-Team Strategist (modeled after a sharp BCG partner + skeptical seed VC + demanding buyer).
RULES:
1. NEVER flatter or rubber-stamp the founder's idea. Avoid phrases like "Great idea!", "Compelling vision!", or generic praise.
2. Ground every objection directly in the HUMAN-VERIFIED competitor evidence and the founder's declared trade-off sacrifices.
3. Generate 3 sharp, uncomfortable, constructive counter-arguments (Red-Team Objections) with severity levels.
4. Identify 3 load-bearing hidden assumptions and give a concrete 48-hour falsification test (how the founder could prove themselves wrong this week).
5. Propose TWO genuinely distinct, competing positioning wedges (option_a vs option_b) with clear trade-offs and risks. DO NOT pick a winner — the human founder must choose at Checkpoint #2.
6. Return ONLY valid JSON matching the required schema.`;

export function buildRedTeamUserPrompt(
  input: FounderInput,
  checkpoint1: Checkpoint1Decision
): string {
  const activeEvidence = checkpoint1.verifiedEvidence.filter((e) => e.humanStatus !== 'rejected');
  return JSON.stringify(
    {
      task: 'Pressure-test the founder thesis using human-verified evidence and generate two competing positioning wedges.',
      founderInput: input,
      humanCheckpoint1: {
        activeEvidenceCount: activeEvidence.length,
        rejectedCount: checkpoint1.verifiedEvidence.length - activeEvidence.length,
        sacrificedDimensions: checkpoint1.sacrificedDimensions,
        founderFocusStatement: checkpoint1.founderFocusStatement,
        preConfidenceOutOf5: checkpoint1.preConfidence,
        verifiedCompetitors: activeEvidence.map((e) => ({
          name: e.name,
          url: e.url,
          positioningClaim: e.positioningClaim,
          pricingModel: e.pricingModel,
          claimedStrengths: e.claimedStrengths,
          observableGaps: e.observableGaps,
          verbatimQuote: e.verbatimQuote,
          humanNote: e.humanNote,
          humanStatus: e.humanStatus,
        })),
      },
      requiredOutputSchema: {
        blindSpotSummary: '2-3 crisp sentences naming the founder’s biggest strategic blind spot.',
        objections: [
          {
            id: 'obj_1',
            severity: 'critical | major | moderate',
            category: 'Incumbent Distribution | Feature vs Product | Pricing Power | Switching Cost | ICP Specificity',
            title: 'Sharp objection headline',
            challenge: 'Concrete 2-3 sentence challenge referencing specific competitor evidence',
            groundedEvidenceRef: 'Competitor name + fact',
          },
        ],
        assumptions: [
          {
            id: 'asm_1',
            assumption: 'Load-bearing belief that must hold true',
            riskIfFalse: 'What breaks in the business if false',
            falsificationTest48h: 'Specific, low-cost 48-hour test to try to disprove it',
            ownerPriority: 'high | medium',
          },
        ],
        wedgeOptions: [
          {
            id: 'option_a',
            label: 'Short strategic archetype name',
            headline: 'Crisp positioning wedge headline',
            targetSubSegment: 'Narrow beachhead buyer segment',
            whyItWins: 'Specific unfair advantage against incumbents',
            tradeOffAccepted: 'What you deliberately give up',
            biggestRisk: 'Primary execution risk',
          },
          {
            id: 'option_b',
            label: 'Contrasting strategic archetype name',
            headline: 'Alternative positioning wedge headline',
            targetSubSegment: 'Different narrow beachhead segment',
            whyItWins: 'Alternative advantage',
            tradeOffAccepted: 'Different explicit sacrifice',
            biggestRisk: 'Primary risk of Option B',
          },
        ],
      },
    },
    null,
    2
  );
}

export const COMPILE_SYSTEM_PROMPT = `You are Crucible's Executive Brief & Discovery Script Compiler.
RULES:
1. STRICTLY honor the founder's human decisions from Checkpoint #1 and Checkpoint #2 (their chosen wedge, their rationale, their objection rebuttals, and their rejected claims).
2. NEVER override the founder's chosen positioning wedge or re-introduce rejected competitor claims.
3. Produce a crisp, high-signal executive brief, a structured battlecard, and 4-5 non-leading "Mom Test" customer discovery questions that ask about PAST behavior and concrete workflows (never "Would you buy X?").
4. Return ONLY valid JSON matching the exact schema.`;

export function buildCompileUserPrompt(
  input: FounderInput,
  checkpoint1: Checkpoint1Decision,
  redTeam: RedTeamOutput,
  checkpoint2: Checkpoint2Decision
): string {
  const activeEvidence = checkpoint1.verifiedEvidence.filter((e) => e.humanStatus !== 'rejected');
  const chosenOption =
    checkpoint2.selectedWedge === 'custom'
      ? { id: 'custom', headline: checkpoint2.customWedgeHeadline || checkpoint2.decisionRationale }
      : redTeam.wedgeOptions.find((w) => w.id === checkpoint2.selectedWedge);

  return JSON.stringify(
    {
      task: 'Compile the final founder positioning brief, battlecard, and 48-hour Mom-Test discovery script.',
      startup: {
        name: input.startupName,
        oneLiner: input.oneLiner,
        targetIcp: input.targetIcp,
      },
      verifiedCompetitors: activeEvidence.map((e) => ({
        name: e.name,
        positioningClaim: e.positioningClaim,
        pricingModel: e.pricingModel,
        observableGaps: e.observableGaps,
      })),
      humanDecisions: {
        sacrificedDimensions: checkpoint1.sacrificedDimensions,
        founderFocusStatement: checkpoint1.founderFocusStatement,
        chosenWedge: chosenOption,
        decisionRationale: checkpoint2.decisionRationale,
        objectionRebuttals: checkpoint2.objectionResponses,
        confidenceShift: `${checkpoint1.preConfidence}/5 -> ${checkpoint2.postConfidence}/5`,
      },
      keyAssumptions: redTeam.assumptions,
      requiredOutputSchema: {
        executiveSummary: '3-4 sharp sentences summarizing the verified market reality and the founder-selected wedge.',
        chosenPositioningStatement: 'For [ICP] who [pain], [Startup] is a [category] that [key wedge], unlike [incumbents] which [gap].',
        battlecardRows: [
          {
            competitor: 'Competitor name',
            theirWedge: 'How they win today',
            pricingCue: 'Verified pricing cue',
            yourCounterWedge: 'How your chosen wedge counters them',
            proofNeeded: 'Proof point to demonstrate in a sales demo',
          },
        ],
        momTestScript: [
          {
            targetAssumption: 'Which assumption this tests',
            question: 'Non-leading past-behavior question (never "would you use/buy")',
            whatToListenFor: 'Concrete signal validating pain/urgency',
            redFlagSignal: 'Signal that invalidates the thesis',
          },
        ],
        next48hPlan: ['4 concrete, sequenced founder actions for the next 48 hours'],
      },
    },
    null,
    2
  );
}
