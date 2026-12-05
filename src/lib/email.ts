import { Resend } from "resend";
import { siteUrl } from "@/lib/env";
import {
  STATUS_LABELS,
  URGENCY_LABELS,
  type RequestStatus,
  type Urgency,
} from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export type BloodRequestEmailData = {
  id: string;
  patient_name: string;
  blood_group: string;
  units_needed: number;
  hospital_name: string;
  city: string;
  contact_phone: string;
  needed_by: string | null;
  urgency: Urgency;
  status: RequestStatus;
};

type Requester = {
  email?: string | null;
  name?: string | null;
};

const COLORS = {
  brand: "#166534",
  text: "#18181b",
  muted: "#52525b",
  border: "#e4e4e7",
  surface: "#f4f4f5",
} as const;

const FOOTER_HTML = `You are receiving this email because of a blood request on <a href="${siteUrl}" style="color:${COLORS.brand};">Amma Helping Foundation</a>. If you need help, please use the <a href="${siteUrl}/#contact" style="color:${COLORS.brand};">contact section</a> on our website.`;

let warnedAboutMissingConfig = false;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fromAddress() {
  const value = process.env.RESEND_FROM_EMAIL?.trim();
  if (!value) return null;
  return /<[^>]+>/.test(value) ? value : `Amma Helping Foundation <${value}>`;
}

function adminEmail() {
  return process.env.ADMIN_EMAIL?.trim().toLowerCase() || null;
}

function requesterRequestUrl(id: string) {
  return `${siteUrl}/dashboard/requests/${id}`;
}

function adminRequestUrl(id: string) {
  return `${siteUrl}/admin/requests/${id}`;
}

function detailsHtml(rows: [string, string][]) {
  const body = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:7px 0;color:${COLORS.muted};width:38%;vertical-align:top;font-size:14px;">${escapeHtml(
          label,
        )}</td><td style="padding:7px 0;color:${COLORS.text};font-weight:600;vertical-align:top;font-size:14px;">${escapeHtml(
          value,
        )}</td></tr>`,
    )
    .join("");

  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:18px 0;border-top:1px solid ${COLORS.border};border-bottom:1px solid ${COLORS.border};">${body}</table>`;
}

function buttonHtml(url: string, label: string) {
  return `<p style="margin:22px 0 0;"><a href="${escapeHtml(
    url,
  )}" style="display:inline-block;background:${COLORS.brand};color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:999px;">${escapeHtml(
    label,
  )}</a></p>`;
}

function noteHtml(note: string | null) {
  if (!note) return "";
  return `<div style="margin:18px 0;border-left:4px solid ${COLORS.brand};background:${COLORS.surface};padding:12px 16px;border-radius:0 10px 10px 0;"><p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${COLORS.muted};">Update from our team</p><p style="margin:0;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(
    note,
  )}</p></div>`;
}

function shell(heading: string, bodyHtml: string) {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body style="margin:0;padding:0;background:${COLORS.surface};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${COLORS.text};">
    <div style="padding:24px 12px;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid ${COLORS.border};border-radius:16px;padding:32px;">
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${COLORS.brand};font-weight:700;">Amma Helping Foundation</p>
        <h1 style="margin:0 0 16px;font-size:22px;line-height:1.35;color:${COLORS.text};">${escapeHtml(
          heading,
        )}</h1>
        ${bodyHtml}
        <div style="margin-top:28px;padding-top:16px;border-top:1px solid ${COLORS.border};font-size:12px;line-height:1.6;color:${COLORS.muted};">${FOOTER_HTML}</div>
      </div>
    </div>
  </body>
</html>`;
}

function requestRows(
  request: BloodRequestEmailData,
  extra: [string, string][] = [],
) {
  const rows: [string, string][] = [
    ["Patient", request.patient_name],
    ["Blood group", request.blood_group],
    ["Units needed", String(request.units_needed)],
    ["Hospital", `${request.hospital_name}, ${request.city}`],
    [
      "Needed by",
      request.needed_by ? formatDate(request.needed_by) : "Not specified",
    ],
    ["Urgency", URGENCY_LABELS[request.urgency]],
  ];

  return [...rows, ...extra];
}

async function deliver(input: {
  to: string;
  subject: string;
  heading: string;
  bodyHtml: string;
  text: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = fromAddress();

  if (!apiKey || !from) {
    if (!warnedAboutMissingConfig) {
      console.warn("Resend is not configured; skipping notification emails.");
      warnedAboutMissingConfig = true;
    }
    return;
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: input.to,
      subject: input.subject,
      html: shell(input.heading, input.bodyHtml),
      text: input.text,
    });

    if (error) throw new Error(error.message);
  } catch (error) {
    console.error(
      "Could not send a notification email:",
      error instanceof Error ? error.message : error,
    );
  }
}

export async function notifyNewBloodRequest(
  request: BloodRequestEmailData,
  requester: Requester,
) {
  const requesterEmail = requester.email?.trim();
  const admin = adminEmail();
  const requesterName = requester.name?.trim() || "there";
  const tasks: Promise<void>[] = [];

  if (requesterEmail) {
    tasks.push(
      deliver({
        to: requesterEmail,
        subject: `We received your blood request for ${request.patient_name}`,
        heading: "Your blood request is with our team",
        bodyHtml: `
          <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">Hello ${escapeHtml(
            requesterName,
          )},</p>
          <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">We have received your request and our admin team is reviewing it. You can follow every status change in your dashboard.</p>
          ${detailsHtml(requestRows(request))}
          ${buttonHtml(requesterRequestUrl(request.id), "View your request")}
          <p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:${COLORS.muted};">Only you and AHF admins can see this request. Donor details are never shared publicly.</p>
        `,
        text: [
          `Hello ${requesterName},`,
          "",
          "We have received your blood request and our admin team is reviewing it.",
          "",
          `Patient: ${request.patient_name}`,
          `Blood group: ${request.blood_group}`,
          `Units needed: ${request.units_needed}`,
          `Hospital: ${request.hospital_name}, ${request.city}`,
          `Needed by: ${
            request.needed_by ? formatDate(request.needed_by) : "Not specified"
          }`,
          `Urgency: ${URGENCY_LABELS[request.urgency]}`,
          "",
          `Track the request: ${requesterRequestUrl(request.id)}`,
          "",
          "Only you and AHF admins can see this request. Donor details are never shared publicly.",
        ].join("\n"),
      }),
    );
  }

  if (admin && admin !== requesterEmail?.toLowerCase()) {
    tasks.push(
      deliver({
        to: admin,
        subject: `New blood request: ${request.patient_name} · ${request.blood_group}${
          request.urgency === "critical" ? " · CRITICAL" : ""
        }`,
        heading: "A new blood request needs review",
        bodyHtml: `
          <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">A new request has been submitted and is waiting for an admin review.</p>
          ${detailsHtml(
            requestRows(request, [
              ["Requester", requester.name?.trim() || "Not provided"],
              ["Requester email", requesterEmail || "Not provided"],
              ["Contact phone", request.contact_phone],
            ]),
          )}
          ${buttonHtml(adminRequestUrl(request.id), "Open in admin")}
          <p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:${COLORS.muted};">Contact the requester privately, then update the ticket so they receive the next status email.</p>
        `,
        text: [
          "A new blood request needs review.",
          "",
          `Patient: ${request.patient_name}`,
          `Blood group: ${request.blood_group}`,
          `Units needed: ${request.units_needed}`,
          `Hospital: ${request.hospital_name}, ${request.city}`,
          `Needed by: ${
            request.needed_by ? formatDate(request.needed_by) : "Not specified"
          }`,
          `Urgency: ${URGENCY_LABELS[request.urgency]}`,
          `Requester: ${requester.name?.trim() || "Not provided"}`,
          `Requester email: ${requesterEmail || "Not provided"}`,
          `Contact phone: ${request.contact_phone}`,
          "",
          `Open in admin: ${adminRequestUrl(request.id)}`,
        ].join("\n"),
      }),
    );
  }

  await Promise.allSettled(tasks);
}

export async function notifyBloodRequestStatus(
  request: BloodRequestEmailData,
  previousStatus: RequestStatus,
  note: string | null,
  requester: Requester,
) {
  const to = requester.email?.trim();
  if (!to || previousStatus === request.status) return;

  const requesterName = requester.name?.trim() || "there";
  const statusLabel = STATUS_LABELS[request.status];

  await deliver({
    to,
    subject: `Blood request update: ${request.patient_name} is now ${statusLabel}`,
    heading: "Your blood request status changed",
    bodyHtml: `
      <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">Hello ${escapeHtml(
        requesterName,
      )},</p>
      <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">The status of your request for <strong>${escapeHtml(
        request.patient_name,
      )}</strong> changed from <strong>${escapeHtml(
        STATUS_LABELS[previousStatus],
      )}</strong> to <strong>${escapeHtml(statusLabel)}</strong>.</p>
      ${noteHtml(note)}
      ${detailsHtml(requestRows(request))}
      ${buttonHtml(requesterRequestUrl(request.id), "View your request")}
      ${
        request.status === "fulfilled"
          ? `<p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:${COLORS.muted};">Thank you for letting AHF help. We hope the patient is recovering well.</p>`
          : ""
      }
    `,
    text: [
      `Hello ${requesterName},`,
      "",
      `The status of your request for ${request.patient_name} changed from ${STATUS_LABELS[previousStatus]} to ${statusLabel}.`,
      ...(note ? ["", `Update from our team: ${note}`] : []),
      "",
      `Patient: ${request.patient_name}`,
      `Blood group: ${request.blood_group}`,
      `Hospital: ${request.hospital_name}, ${request.city}`,
      "",
      `View your request: ${requesterRequestUrl(request.id)}`,
    ].join("\n"),
  });
}

export async function notifyBloodRequestCancelled(
  request: BloodRequestEmailData,
  requester: Requester,
) {
  const admin = adminEmail();
  if (!admin) return;

  const requesterEmail = requester.email?.trim();

  await deliver({
    to: admin,
    subject: `Blood request cancelled: ${request.patient_name} · ${request.blood_group}`,
    heading: "A blood request was cancelled",
    bodyHtml: `
      <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">The requester cancelled this ticket. No further action is needed unless they contact you again.</p>
      ${detailsHtml(
        requestRows(request, [
          ["Requester", requester.name?.trim() || "Not provided"],
          ["Requester email", requesterEmail || "Not provided"],
          ["Contact phone", request.contact_phone],
        ]),
      )}
      ${buttonHtml(adminRequestUrl(request.id), "Open in admin")}
    `,
    text: [
      "The requester cancelled this blood request.",
      "",
      `Patient: ${request.patient_name}`,
      `Blood group: ${request.blood_group}`,
      `Hospital: ${request.hospital_name}, ${request.city}`,
      `Requester: ${requester.name?.trim() || "Not provided"}`,
      `Requester email: ${requesterEmail || "Not provided"}`,
      `Contact phone: ${request.contact_phone}`,
      "",
      `Open in admin: ${adminRequestUrl(request.id)}`,
    ].join("\n"),
  });
}
