import type { ZodError } from "zod";

export type ActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

const FIELD_LABELS: Record<string, string> = {
  full_name: "full name",
  age: "age",
  phone: "mobile number",
  blood_group: "blood group",
  city: "city",
  pincode: "postal code",
  last_donation_date: "last donation date",
  is_available: "availability",
  consent: "consent",
  patient_name: "patient name",
  patient_age: "patient age",
  units_needed: "number of units",
  hospital_name: "hospital name",
  contact_phone: "contact number",
  needed_by: "date needed",
  urgency: "urgency",
  notes: "notes",
  title: "title",
  slug: "link address",
  excerpt: "summary",
  content_html: "post content",
  alt_text: "image description",
  image_url: "image",
  entry_date: "entry date",
  amount: "amount",
  cause: "cause",
  kind: "entry type",
  description: "description",
  donor_label: "donor label",
  status: "status",
  note: "note",
};

export function validationErrorMessage(
  error: ZodError,
  fallback: string,
): string {
  const issue = error.issues[0];
  if (!issue) return fallback;

  const field = FIELD_LABELS[String(issue.path[0])] ?? "this field";
  const code = String(issue.code);

  if (code === "invalid_type" || issue.message.startsWith("Invalid input:")) {
    if (issue.message && !issue.message.startsWith("Invalid input:")) {
      return issue.message;
    }
    return `Please check the ${field} and try again.`;
  }
  if (issue.message.startsWith("Too big:")) {
    return `The ${field} is too long. Please shorten it.`;
  }
  if (issue.message.startsWith("Too small:")) {
    return `Please enter a valid ${field}.`;
  }

  return issue.message || fallback;
}

export function databaseErrorMessage(
  error: { code?: string; message?: string },
  fallback: string,
): string {
  switch (error.code) {
    case "23505":
      return "This information is already in use. Please review your details.";
    case "23503":
      return "This item is linked to other records and cannot be changed right now.";
    case "23514":
    case "22P02":
      return "Some details are invalid. Please review the form and try again.";
    case "42501":
      return "You don’t have permission to do that.";
    case "PGRST116":
      return "We couldn’t find that item. It may have already been removed.";
    default:
      return fallback;
  }
}

export function actionError(_error: unknown, fallback: string): ActionResult {
  return { ok: false, error: fallback };
}
