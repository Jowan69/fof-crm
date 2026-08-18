export type ActivityType =
  | 'event attended'
  | 'forum post'
  | 'DM reply'
  | 'course completed'
  | 'webinar'
  | 'referral mentioned'
  | 'other';

export const ACTIVITY_TYPES: ActivityType[] = [
  'event attended',
  'forum post',
  'DM reply',
  'course completed',
  'webinar',
  'referral mentioned',
  'other',
];

export interface ActivityEntry {
  id: string;
  date: string; // ISO date-time string
  type: ActivityType;
  note: string;
}

export interface CommercialSignal {
  flagged: boolean;
  note: string;
  updatedAt: string | null;
}

export interface Member {
  id: string;
  name: string;
  joinDate: string; // ISO date-time string
  communitySpaces: string[];
  owner: string;
  activityLog: ActivityEntry[];
  nextAction: string;
  nextActionDueDate: string | null; // ISO date string
  commercialSignal: CommercialSignal;
}

export type Status = 'Newly joined' | 'Highly active' | 'Active' | 'At risk' | 'Dormant';

export interface StatusResult {
  status: Status;
  reason: string;
}

export const COMMUNITY_SPACES = [
  'Budgeting Circle',
  'Investing 101 Webinars',
  'FIRE Discussion Forum',
  'Real Estate Meetup',
  'Career & Income Growth Group',
  'Monthly Advisor AMA',
] as const;

export const COMMUNITY_MANAGERS = ['Dana Whitfield', 'Marcus Reyes', 'Priya Anand'] as const;
