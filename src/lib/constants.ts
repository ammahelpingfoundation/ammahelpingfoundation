export const SITE = {
  name: "Amma Helping Foundation",
  shortName: "AHF",
  tagline: "Help children, give them a better life.",
  description:
    "Amma Helping Foundation (AHF) is a volunteer-run nonprofit supporting poor, special and orphan children in India.",
  volunteerFormUrl: "https://goo.gl/forms/U6in7FXWBXQ02Dv02",
  legacyBlogUrl: "https://ahfoundationblog.blogspot.com/",
  facebookUrl:
    "https://www.facebook.com/pg/%E0%B0%85%E0%B0%AE%E0%B1%8D%E0%B0%AE-%E0%B0%B9%E0%B1%86%E0%B0%B2%E0%B1%8D%E0%B0%AA%E0%B0%BF%E0%B0%82%E0%B0%97%E0%B1%8D-%E0%B0%AB%E0%B1%8C%E0%B0%82%E0%B0%A1%E0%B1%87%E0%B0%B7%E0%B0%A8%E0%B1%8D-134275347498937/groups/",
  instagramUrl: "https://www.instagram.com/ammahelpingfoundation/",
  guidelinesPdf: "/AHF_Guidelines.pdf",
  guidelinesTeluguPdf: "/AHF_Guidelines_Telugu.pdf",
} as const;

export const CONSENT_VERSION = "2026-01";

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const REQUEST_STATUSES = [
  "pending",
  "in_review",
  "matched",
  "fulfilled",
  "rejected",
  "cancelled",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const URGENCY_LEVELS = ["normal", "urgent", "critical"] as const;

export type Urgency = (typeof URGENCY_LEVELS)[number];

export const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  in_review: "In review",
  matched: "Donor matched",
  fulfilled: "Fulfilled",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export const STATUS_STYLES: Record<RequestStatus, string> = {
  pending: "bg-amber-100 text-amber-900 ring-amber-600/20",
  in_review: "bg-sky-100 text-sky-900 ring-sky-600/20",
  matched: "bg-violet-100 text-violet-900 ring-violet-600/20",
  fulfilled: "bg-emerald-100 text-emerald-900 ring-emerald-600/20",
  rejected: "bg-rose-100 text-rose-900 ring-rose-600/20",
  cancelled: "bg-zinc-100 text-zinc-700 ring-zinc-500/20",
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  normal: "Normal",
  urgent: "Urgent",
  critical: "Critical",
};

export const URGENCY_STYLES: Record<Urgency, string> = {
  normal: "bg-zinc-100 text-zinc-700",
  urgent: "bg-amber-100 text-amber-900",
  critical: "bg-rose-100 text-rose-900",
};

export const FUND_KINDS = ["received", "spent"] as const;

export type FundKind = (typeof FUND_KINDS)[number];

export const FUND_KIND_LABELS: Record<FundKind, string> = {
  received: "Received",
  spent: "Spent",
};

export const FUND_CAUSES = [
  "medical",
  "special_needs",
  "orphanage",
  "food",
  "education",
  "shelter",
  "operations",
  "other",
] as const;

export type FundCause = (typeof FUND_CAUSES)[number];

export const FUND_CAUSE_LABELS: Record<FundCause, string> = {
  medical: "Medical treatment",
  special_needs: "Special-needs care",
  orphanage: "Orphanage support",
  food: "Food and essentials",
  education: "Education",
  shelter: "Shelter",
  operations: "Operations and transport",
  other: "Other",
};

export const FUND_CAUSE_COLORS: Record<FundCause, string> = {
  medical: "bg-rose-400",
  special_needs: "bg-violet-400",
  orphanage: "bg-amber-400",
  food: "bg-emerald-400",
  education: "bg-sky-400",
  shelter: "bg-teal-400",
  operations: "bg-zinc-400",
  other: "bg-brand-400",
};

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: "user" | "admin";
};

export type BloodDonor = {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  blood_group: BloodGroup;
  city: string;
  pincode: string | null;
  last_donation_date: string | null;
  is_available: boolean;
  admin_verified: boolean;
  consent_at: string;
  consent_version: string;
  created_at: string;
};

export type Volunteer = {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  city: string;
  area_of_interest: string | null;
  availability: string | null;
  message: string | null;
  status: string;
  consent_at: string;
  created_at: string;
};

export type BloodRequest = {
  id: string;
  requester_id: string;
  patient_name: string;
  patient_age: number | null;
  blood_group: BloodGroup;
  units_needed: number;
  hospital_name: string;
  city: string;
  contact_phone: string;
  needed_by: string | null;
  urgency: Urgency;
  notes: string | null;
  status: RequestStatus;
  admin_notes: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
};

export type BloodRequestEvent = {
  id: string;
  request_id: string;
  actor_id: string | null;
  from_status: RequestStatus | null;
  to_status: RequestStatus;
  note: string | null;
  created_at: string;
};

export type GalleryImage = {
  id: string;
  title: string | null;
  alt_text: string;
  image_url: string;
  public_id: string;
  width: number | null;
  height: number | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
};

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content_html: string | null;
  content_json: unknown | null;
  cover_image_url: string | null;
  cover_public_id: string | null;
  status: "draft" | "published";
  author_id: string | null;
  source_key: string | null;
  source_url: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type FundTransaction = {
  id: string;
  entry_date: string;
  kind: FundKind;
  cause: FundCause;
  amount: number;
  title: string;
  description: string | null;
  donor_label: string | null;
  receipt_url: string | null;
  receipt_public_id: string | null;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
