import type { ActivityEntry, ActivityType, Member } from '../types';

/**
 * All dates in this file are computed relative to `new Date()` at the moment
 * the app loads, so "42 days ago" is always 42 days before whenever this
 * link is opened - never a fixed calendar date. This keeps every member's
 * computed status correct no matter when the app is viewed.
 */
const NOW = new Date();

/** ISO date-time string `offsetDays` days from now. Negative = past, positive = future, 0 = today. */
function iso(offsetDays: number): string {
  const d = new Date(NOW);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

let activityCounter = 0;
function activity(offsetDays: number, type: ActivityType, note: string): ActivityEntry {
  activityCounter += 1;
  return { id: `act-${activityCounter}`, date: iso(offsetDays), type, note };
}

const BC = 'Budgeting Circle';
const INV = 'Investing 101 Webinars';
const FIRE = 'FIRE Discussion Forum';
const RE = 'Real Estate Meetup';
const CAREER = 'Career & Income Growth Group';
const AMA = 'Monthly Advisor AMA';

const DANA = 'Dana Whitfield';
const MARCUS = 'Marcus Reyes';
const PRIYA = 'Priya Anand';

function noSignal() {
  return { flagged: false, note: '', updatedAt: null };
}

export const SEED_MEMBERS: Member[] = [
  // ---- Newly joined (4) ----
  {
    id: 'm01',
    name: 'Baby Joseph',
    joinDate: iso(-3),
    communitySpaces: [BC, AMA],
    owner: DANA,
    activityLog: [activity(-2, 'forum post', 'Introduced self in welcome thread; asked about emergency fund sizing.')],
    nextAction: 'Send personalized welcome DM with budgeting template',
    nextActionDueDate: iso(0),
    commercialSignal: noSignal(),
  },
  {
    id: 'm02',
    name: 'Jeejo Sebastian',
    joinDate: iso(-7),
    communitySpaces: [INV, CAREER],
    owner: MARCUS,
    activityLog: [activity(-5, 'event attended', 'Attended Investing 101 kickoff webinar.')],
    nextAction: 'Check in after first webinar, gauge interest in a 1:1 portfolio review',
    nextActionDueDate: iso(2),
    commercialSignal: noSignal(),
  },
  {
    id: 'm03',
    name: 'George Alexander',
    joinDate: iso(-12),
    communitySpaces: [FIRE, BC],
    owner: PRIYA,
    activityLog: [
      activity(-10, 'forum post', 'Posted about target FIRE number and safe withdrawal rate.'),
      activity(-6, 'DM reply', 'Replied to a peer thread about savings rate benchmarks.'),
    ],
    nextAction: 'Invite to Monthly Advisor AMA',
    nextActionDueDate: iso(-3),
    commercialSignal: noSignal(),
  },
  {
    id: 'm04',
    name: 'Philip Jacob',
    joinDate: iso(-18),
    communitySpaces: [RE, BC],
    owner: DANA,
    activityLog: [
      activity(-15, 'forum post', 'Asked about house-hacking a duplex as a first property.'),
      activity(-9, 'event attended', 'Attended Real Estate Meetup intro session.'),
      activity(-2, 'DM reply', 'Thanked a member for mortgage rate comparison tips.'),
    ],
    nextAction: 'Send onboarding checklist for Real Estate Meetup',
    nextActionDueDate: iso(5),
    commercialSignal: noSignal(),
  },

  // ---- Highly active (5) ----
  {
    id: 'm05',
    name: 'Teacher Johnson',
    joinDate: iso(-210),
    communitySpaces: [BC, CAREER, AMA],
    owner: MARCUS,
    activityLog: [
      activity(-2, 'forum post', 'Shared a zero-based budgeting spreadsheet template.'),
      activity(-9, 'DM reply', "Helped a new member debug their budget categories."),
      activity(-15, 'webinar', 'Attended Monthly Advisor AMA and asked about Roth conversions.'),
      activity(-22, 'course completed', 'Completed "Budgeting Fundamentals" course.'),
      activity(-40, 'forum post', 'Posted a debt payoff progress update.'),
    ],
    nextAction: 'Ask if willing to co-host the next Budgeting Circle session',
    nextActionDueDate: iso(4),
    commercialSignal: noSignal(),
  },
  {
    id: 'm06',
    name: 'Mary Vinita',
    joinDate: iso(-150),
    communitySpaces: [INV, FIRE],
    owner: PRIYA,
    activityLog: [
      activity(-1, 'forum post', 'Posted quarterly portfolio rebalancing notes.'),
      activity(-6, 'DM reply', 'Answered a question on index fund expense ratios.'),
      activity(-11, 'event attended', 'Attended Investing 101 advanced session.'),
      activity(-19, 'referral mentioned', 'Mentioned she referred a coworker to the community.'),
    ],
    nextAction: 'Thank for the referral mention, send referral program link',
    nextActionDueDate: iso(-1),
    commercialSignal: {
      flagged: true,
      note: 'Asked in a DM whether the community offers paid 1:1 coaching - interested in premium tier. Flagged for advisor follow-up (human-reviewed).',
      updatedAt: iso(-1),
    },
  },
  {
    id: 'm07',
    name: 'Alexa Johnson',
    joinDate: iso(-95),
    communitySpaces: [FIRE, CAREER, AMA],
    owner: DANA,
    activityLog: [
      activity(-3, 'webinar', 'Attended Monthly Advisor AMA on early-retirement healthcare costs.'),
      activity(-8, 'forum post', 'Shared a FIRE progress update: 42% to goal.'),
      activity(-14, 'DM reply', 'Replied to a member asking about side-income ideas.'),
      activity(-27, 'course completed', 'Completed "Career Negotiation Basics" course.'),
    ],
    nextAction: 'Invite to speak on the upcoming FIRE panel',
    nextActionDueDate: iso(10),
    commercialSignal: noSignal(),
  },
  {
    id: 'm08',
    name: 'Philippus Chaco',
    joinDate: iso(-300),
    communitySpaces: [BC, RE],
    owner: MARCUS,
    activityLog: [
      activity(-4, 'event attended', 'Attended Real Estate Meetup on rental cash-flow analysis.'),
      activity(-10, 'forum post', 'Posted a rental property underwriting spreadsheet.'),
      activity(-17, 'DM reply', 'Helped a member run numbers on a duplex deal.'),
      activity(-25, 'other', 'Left feedback on the new forum layout.'),
    ],
    nextAction: 'Ask to mentor a newly joined Real Estate Meetup member',
    nextActionDueDate: iso(0),
    commercialSignal: noSignal(),
  },
  {
    id: 'm09',
    name: 'George Bo Simon',
    joinDate: iso(-60),
    communitySpaces: [CAREER, INV],
    owner: PRIYA,
    activityLog: [
      activity(-5, 'forum post', 'Asked about negotiating a signing bonus.'),
      activity(-12, 'DM reply', 'Replied with resume tips for a finance-role career switch.'),
      activity(-20, 'webinar', 'Attended Investing 101 webinar on tax-advantaged accounts.'),
    ],
    nextAction: 'Share the salary negotiation guide',
    nextActionDueDate: iso(1),
    commercialSignal: noSignal(),
  },

  // ---- Active (4) ----
  {
    id: 'm10',
    name: 'Basania Simon Vazdev',
    joinDate: iso(-180),
    communitySpaces: [BC],
    owner: DANA,
    activityLog: [activity(-10, 'forum post', 'Asked about sinking funds for irregular expenses.')],
    nextAction: 'Follow up on the sinking-fund question, share template',
    nextActionDueDate: iso(-2),
    commercialSignal: noSignal(),
  },
  {
    id: 'm11',
    name: 'Aati Harris',
    joinDate: iso(-130),
    communitySpaces: [FIRE, AMA],
    owner: MARCUS,
    activityLog: [
      activity(-6, 'DM reply', 'Replied to a thread about lean vs. fat FIRE.'),
      activity(-18, 'webinar', 'Attended Monthly Advisor AMA session.'),
    ],
    nextAction: 'Check in on FIRE plan progress',
    nextActionDueDate: iso(7),
    commercialSignal: noSignal(),
  },
  {
    id: 'm12',
    name: 'Akhil',
    joinDate: iso(-220),
    communitySpaces: [INV, CAREER],
    owner: PRIYA,
    activityLog: [
      activity(-25, 'forum post', 'Posted about diversifying into international index funds.'),
      activity(-42, 'event attended', 'Attended an Investing 101 webinar.'),
      activity(-55, 'course completed', 'Completed "Intro to Index Investing" course.'),
    ],
    nextAction: 'Ask for a testimonial about the investing course',
    nextActionDueDate: iso(3),
    commercialSignal: {
      flagged: true,
      note: 'Mentioned managing a sizeable 401k rollover and asked about vetted financial-advisor referrals. Flagged for advisor team follow-up (human-reviewed).',
      updatedAt: iso(-25),
    },
  },
  {
    id: 'm13',
    name: 'Ajay Kumar',
    joinDate: iso(-260),
    communitySpaces: [BC, CAREER],
    owner: DANA,
    activityLog: [
      activity(-20, 'DM reply', 'Replied about the outcome of a salary negotiation.'),
      activity(-38, 'forum post', 'Shared a budgeting win after 6 months in the program.'),
      activity(-52, 'webinar', 'Attended a Career & Income Growth Group session.'),
    ],
    nextAction: 'Congratulate on the budgeting win, ask to share the story publicly',
    nextActionDueDate: iso(0),
    commercialSignal: noSignal(),
  },

  // ---- At risk (4) ----
  {
    id: 'm14',
    name: 'Suprathiv',
    joinDate: iso(-150),
    communitySpaces: [FIRE, INV],
    owner: MARCUS,
    activityLog: [
      activity(-35, 'forum post', 'Posted about a market downturn concern.'),
      activity(-70, 'webinar', 'Attended an Investing 101 webinar.'),
    ],
    nextAction: 'Re-engage after 5 weeks of quiet, share the market-update FAQ',
    nextActionDueDate: iso(-4),
    commercialSignal: noSignal(),
  },
  {
    id: 'm15',
    name: 'Ragav Kaitarpal',
    joinDate: iso(-200),
    communitySpaces: [RE, BC],
    owner: PRIYA,
    activityLog: [activity(-41, 'DM reply', 'Replied about a mortgage refinance question.')],
    nextAction: 'Check whether the refinance question was resolved',
    nextActionDueDate: iso(-1),
    commercialSignal: noSignal(),
  },
  {
    id: 'm16',
    name: 'Ishita Batra',
    joinDate: iso(-110),
    communitySpaces: [CAREER, AMA],
    owner: DANA,
    activityLog: [
      activity(-50, 'event attended', 'Attended a Monthly Advisor AMA.'),
      activity(-80, 'forum post', 'Posted about a job-offer negotiation.'),
    ],
    nextAction: 'Send a "we miss you" nudge with the recent AMA recap',
    nextActionDueDate: iso(0),
    commercialSignal: noSignal(),
  },
  {
    id: 'm17',
    name: 'Manjot Saini',
    joinDate: iso(-90),
    communitySpaces: [BC, FIRE],
    owner: MARCUS,
    activityLog: [activity(-58, 'course completed', 'Completed "Budgeting Fundamentals" course.')],
    nextAction: 'Recommend a next course based on the one just completed',
    nextActionDueDate: iso(6),
    commercialSignal: noSignal(),
  },

  // ---- Dormant (4) ----
  {
    id: 'm18',
    name: 'Rachel',
    joinDate: iso(-400),
    communitySpaces: [BC],
    owner: PRIYA,
    activityLog: [activity(-95, 'forum post', 'Posted a question about high-yield savings accounts.')],
    nextAction: 'Send a re-engagement email with recent community highlights',
    nextActionDueDate: iso(-10),
    commercialSignal: noSignal(),
  },
  {
    id: 'm19',
    name: 'Tony Thomas',
    joinDate: iso(-500),
    communitySpaces: [INV, RE],
    owner: DANA,
    activityLog: [
      activity(-120, 'event attended', 'Attended a Real Estate Meetup.'),
      activity(-150, 'forum post', 'Shared a property cash-flow analysis.'),
    ],
    nextAction: 'Survey for churn risk / interest in returning',
    nextActionDueDate: iso(-20),
    commercialSignal: noSignal(),
  },
  {
    id: 'm20',
    name: 'Paul Bobby',
    joinDate: iso(-75),
    communitySpaces: [CAREER],
    owner: MARCUS,
    activityLog: [],
    nextAction: 'First outreach - has never logged activity since joining',
    nextActionDueDate: iso(-1),
    commercialSignal: noSignal(),
  },
  {
    id: 'm21',
    name: 'Joe Alexander',
    joinDate: iso(-140),
    communitySpaces: [AMA, BC],
    owner: PRIYA,
    activityLog: [],
    nextAction: 'Send a re-invite with an easy first step (join the next AMA)',
    nextActionDueDate: iso(2),
    commercialSignal: noSignal(),
  },
];
