import { isValidPhoneNumber } from "libphonenumber-js";
import { z } from "zod";
import { BLOOD_GROUPS, FUND_CAUSES, FUND_KINDS, REQUEST_STATUSES, URGENCY_LEVELS } from "@/lib/constants";

const phone = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .refine((value) => isValidPhoneNumber(value), {
    message: "Enter a valid phone number, including the country code",
  });

const optionalText = z
  .string()
  .trim()
  .max(2000)
  .nullish()
  .transform((value) => (value ? value : null));

const optionalDate = z
  .string()
  .trim()
  .nullish()
  .refine((value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), {
    message: "Use a valid date",
  })
  .transform((value) => (value ? value : null));

const optionalPincode = z
  .string()
  .trim()
  .nullish()
  .refine((value) => !value || /^\d{4,10}$/.test(value), {
    message: "Enter a valid postal code",
  })
  .transform((value) => (value ? value : null));

export const donorSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  age: z
    .number({ message: "Enter your age" })
    .int("Enter your age in whole years")
    .min(19, "You must be 19 or older to register as a donor")
    .max(120, "Enter a valid age"),
  phone,
  blood_group: z.enum(BLOOD_GROUPS),
  city: z.string().trim().min(2, "Enter your city").max(120),
  pincode: optionalPincode,
  last_donation_date: optionalDate,
  is_available: z.boolean(),
  consent: z.boolean().refine((value) => value === true, {
    message: "Please confirm that admins may contact you about donations",
  }),
});

export type DonorInput = z.input<typeof donorSchema>;
export type DonorValues = z.output<typeof donorSchema>;

export const volunteerSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  age: z
    .number({ message: "Enter your age" })
    .int("Enter your age in whole years")
    .min(19, "You must be 19 or older to register as a volunteer")
    .max(120, "Enter a valid age"),
  phone,
  city: z.string().trim().min(2, "Enter your city").max(120),
  area_of_interest: optionalText,
  availability: optionalText,
  message: optionalText,
  consent: z.boolean().refine((value) => value === true, {
    message: "Please confirm that admins may contact you about volunteering",
  }),
});

export type VolunteerInput = z.input<typeof volunteerSchema>;
export type VolunteerValues = z.output<typeof volunteerSchema>;

export const bloodRequestSchema = z.object({
  patient_name: z.string().trim().min(2, "Enter the patient name").max(120),
  patient_age: z
    .number({ message: "Enter the patient's age" })
    .int()
    .min(0, "Age cannot be negative")
    .max(120, "Enter a valid age"),
  blood_group: z.enum(BLOOD_GROUPS),
  units_needed: z
    .number({ message: "Enter the number of units" })
    .int()
    .min(1, "At least one unit is required")
    .max(20, "Contact the hospital for large requests"),
  hospital_name: z.string().trim().min(2, "Enter the hospital name").max(200),
  city: z.string().trim().min(2, "Enter the city").max(120),
  contact_phone: phone,
  needed_by: optionalDate,
  urgency: z.enum(URGENCY_LEVELS),
  notes: optionalText,
});

export type BloodRequestInput = z.input<typeof bloodRequestSchema>;
export type BloodRequestValues = z.output<typeof bloodRequestSchema>;

export const galleryImageSchema = z.object({
  title: z
    .string()
    .trim()
    .max(160)
    .nullish()
    .transform((value) => (value ? value : null)),
  alt_text: z
    .string()
    .trim()
    .min(3, "Describe the image for screen readers")
    .max(200),
  image_url: z.string().url("Upload the image first"),
  public_id: z.string().trim().min(1, "Upload the image first").max(400),
  width: z.number().int().positive().nullish(),
  height: z.number().int().positive().nullish(),
  sort_order: z.number().int().min(0).max(9999).optional(),
});

export type GalleryImageInput = z.input<typeof galleryImageSchema>;
export type GalleryImageValues = z.output<typeof galleryImageSchema>;

export const blogPostSchema = z.object({
  title: z.string().trim().min(3, "Enter a title").max(200),
  slug: z
    .string()
    .trim()
    .max(80)
    .nullish()
    .transform((value) => (value ? value : null)),
  excerpt: z
    .string()
    .trim()
    .max(500)
    .nullish()
    .transform((value) => (value ? value : null)),
  content_html: z.string().trim().min(1, "Write some content before saving"),
  cover_image_url: z
    .string()
    .url()
    .nullish()
    .transform((value) => value ?? null),
  cover_public_id: z
    .string()
    .trim()
    .max(400)
    .nullish()
    .transform((value) => (value ? value : null)),
  status: z.enum(["draft", "published"]),
});

export type BlogPostInput = z.input<typeof blogPostSchema>;
export type BlogPostValues = z.output<typeof blogPostSchema>;

export const fundTransactionSchema = z.object({
  entry_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  kind: z.enum(FUND_KINDS),
  cause: z.enum(FUND_CAUSES),
  amount: z.coerce
    .number({ message: "Enter the amount in rupees" })
    .positive("Amount must be greater than zero")
    .max(100_000_000, "Enter a realistic amount"),
  title: z.string().trim().min(3, "Enter a short title").max(200),
  description: optionalText,
  donor_label: z
    .string()
    .trim()
    .max(120)
    .nullish()
    .transform((value) => (value ? value : null)),
  receipt_url: z
    .string()
    .url()
    .nullish()
    .transform((value) => value ?? null),
  receipt_public_id: z
    .string()
    .trim()
    .max(400)
    .nullish()
    .transform((value) => (value ? value : null)),
  is_published: z.boolean().default(false),
});

export type FundTransactionInput = z.input<typeof fundTransactionSchema>;
export type FundTransactionValues = z.output<typeof fundTransactionSchema>;

export const requestStatusSchema = z.object({
  status: z.enum(REQUEST_STATUSES),
  note: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((value) => (value ? value : null)),
});

export type AdminStatusInput = z.input<typeof requestStatusSchema>;
