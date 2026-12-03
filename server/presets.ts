import type { FounderInput } from './types.js';

export interface FounderPreset {
  id: string;
  badge: string;
  title: string;
  description: string;
  input: FounderInput;
}

export const FOUNDER_PRESETS: FounderPreset[] = [
  {
    id: 'finops-seed',
    badge: 'B2B DevTools / FinOps',
    title: 'CloudLedger — AWS Spend Anomaly Co-Pilot',
    description: 'Pre-launch Seed SaaS targeting 10–60 person engineering teams struggling with surprise cloud bills.',
    input: {
      startupName: 'CloudLedger',
      oneLiner:
        'Automated PR-level cloud cost guardrails and 5-minute Slack anomaly root-cause alerts built specifically for Seed-to-Series A engineering teams.',
      targetIcp: 'CTOs and Founding Engineers at 10–60 person SaaS startups spending $8k–$60k/month on AWS.',
      coreHypothesis:
        'Enterprise FinOps suites are too complex and expensive for small teams; founders will pay $149/mo for zero-config Slack alerts tied directly to the Git commit that caused a bill spike.',
      competitorUrls: [
        'https://www.vantage.sh',
        'https://www.infracost.io',
        'https://www.kubecost.com',
      ],
      founderNotes: 'We have 4 design partners on AWS ECS + RDS, no Kubernetes support yet, solo technical founder + GTM co-founder.',
    },
  },
  {
    id: 'legal-eu',
    badge: 'EU B2B LegalTech',
    title: 'ClauseCheck — Founder MSA & DPA Redliner',
    description: 'AI contract risk checklist for European B2B SaaS founders closing their first enterprise deals without in-house counsel.',
    input: {
      startupName: 'ClauseCheck',
      oneLiner:
        'Plain-English B2B SaaS contract redline checker that flags toxic liability, IP, and GDPR clauses for European founders before they spend €1,500 on outside counsel.',
      targetIcp: 'First-time B2B SaaS founders in France & EU (pre-seed to Seed) closing €15k–€80k ACV deals.',
      coreHypothesis:
        'Founders delay closing deals by 2 weeks waiting on lawyers for standard MSA/DPA clauses; a transparent clause-by-clause risk checklist with human lawyer handoff beats full CLM platforms.',
      competitorUrls: [
        'https://www.juro.com',
        'https://www.pandadoc.com',
        'https://www.ironcladapp.com',
      ],
      founderNotes: 'Focused on EU GDPR + SaaS MSA playbooks; explicitly NOT replacing lawyers for final legal sign-off.',
    },
  },
  {
    id: 'churn-saas',
    badge: 'SaaS Growth & Retention',
    title: 'TallyPulse — Indie SaaS Churn Early-Warning',
    description: 'Lightweight revenue & usage drop alert agent for bootstrapped B2B SaaS founders.',
    input: {
      startupName: 'TallyPulse',
      oneLiner:
        'Connects Stripe billing with lightweight product-usage signals to flag accounts likely to churn 21 days before renewal, drafting personalized founder check-in notes.',
      targetIcp: 'Bootstrapped B2B SaaS founders ($10k–$100k MRR) without a dedicated Customer Success Manager.',
      coreHypothesis:
        'Subscription analytics tools show churn only after it happens; indie founders want a 3-minute Monday morning action list of the 5 accounts most likely to cancel this month.',
      competitorUrls: [
        'https://chartmogul.com',
        'https://baremetrics.com',
        'https://www.churnzero.com',
      ],
      founderNotes: 'Stripe-only integration at launch; targeting $79/mo flat pricing.',
    },
  },
];
