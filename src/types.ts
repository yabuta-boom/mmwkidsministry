import { ClassGroupLabel } from './ageGroups';

export type GoalType = 'children' | 'school_build' | 'classroom_renovation' | 'sunday_school';

export type MembershipPlanType = 'monthly_partner' | 'covenant_builder';

export interface MemberUser {
  id: string;
  name: string;
  email: string;
  plan: MembershipPlanType;
  monthlyPledge: number;
  joinedDate: string;
  status: 'active' | 'paused';
  totalContributed: number;
  badge: string;
  phone?: string;
  location?: string;
}

export interface Donation {
  id: string;
  name: string;
  amount: number;
  goal: GoalType;
  message?: string;
  timestamp: string; // ISO string
  isAnonymous: boolean;
  paymentMethod?: string;
  paymentCurrency?: string;
}

export interface PaymentProof {
  id: string;
  donorName: string;
  amount: number;
  goal: GoalType;
  message?: string;
  channel: string;
  screenshot: string; // base64 data URL
  timestamp: string; // ISO string
  status: 'received' | 'verified';
  currency?: string;
  // True once the admin pressed "+" to credit this screenshot to Total Raised.
  countedInTotal?: boolean;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  note?: string;
  timestamp: string; // ISO string
}

export interface FinanceIncomeEntry {
  id: string;
  monthKey: string;
  title: string;
  amount: number;
  note?: string;
}

export interface MembershipRequest {
  id: string;
  memberType: 'person' | 'organization';
  name: string;
  phone: string;
  email?: string;
  amount: number;
  currency: 'ETB' | 'USD';
  frequency: 'monthly' | 'yearly' | 'three_months';
  givingLocation: 'ethiopia' | 'foreign';
  bank: 'awash' | 'berhan';
  screenshot?: string; // base64 data URL of the bank transfer proof
  timestamp: string; // ISO string
  status: 'new' | 'contacted';
  // Recurring giving the member submitted from their dashboard, one entry per cycle.
  givingLog?: {
    cycleKey: string;
    amount: number;
    currency: 'ETB' | 'USD';
    screenshot?: string;
    timestamp: string;
  }[];
  // Amount the member set at registration; the dashboard offers it as the suggested gift.
  monthlyPledge?: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  email_sent?: number;
  created_at: string;
}

export interface SentMessage {
  id: number;
  recipient: string;
  subject: string;
  message: string;
  attachment_name?: string;
  attachment_type?: string;
  attachment_size?: number;
  related_contact_id?: number | null;
  sent_by?: string;
  created_at: string;
}

export interface MemberActivity {
  id: number;
  member_id: string;
  email: string;
  name: string;
  event_type: 'signup' | 'login';
  created_at: string;
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  grade: string;
  classCategory: ClassGroupLabel;
  dream: string;
  favoriteVerse: string;
  hobby: string;
  story: string;
  avatarSeed: string; // seed for picsum or avatar URL
  photoUrl?: string; // custom image or photo URL
  sponsoredMonthly: boolean;
  sponsorName?: string;
  needs: string[];
  // Optional Amharic translations of the profile text (fall back to the English fields)
  gradeAm?: string;
  dreamAm?: string;
  favoriteVerseAm?: string;
  hobbyAm?: string;
  storyAm?: string;
  needsAm?: string[];
}

export interface CampaignGoal {
  id: GoalType;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  targetAmount: number;
  currentRaised: number;
  keyNeeds: { item: string; cost: number; period: string }[];
}

export interface PrayerPost {
  id: string;
  author: string;
  location: string;
  message: string;
  timestamp: string;
  likes: number;
  sticker: 'heart' | 'pray' | 'star' | 'cross' | 'sun';
  // Optional Amharic translations (fall back to the English fields)
  messageAm?: string;
  locationAm?: string;
  authorAm?: string;
}
