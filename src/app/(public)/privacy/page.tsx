import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Amma Helping Foundation handles account, donor, volunteer, blood-request, and public contribution information.",
};

const sections = [
  {
    title: "Information we collect",
    paragraphs: [
      "When you create an account, we receive information from your sign-in provider, such as your email address, name, and profile image. If you register as a donor or volunteer, we collect the details you submit, which may include your name, phone number, city, blood group, availability, interests, and consent to participate.",
      "When you submit a blood request, we collect the request details you provide, such as the patient's name and age, blood group, hospital, city, contact phone, urgency, and notes. A request may contain health-related information. Please submit only what is needed to coordinate help.",
      "If you contact us or contribute information for our public accountability ledger, we may receive your message, an optional display name, and any receipt or image you choose to provide.",
    ],
  },
  {
    title: "How we use information",
    paragraphs: [
      "We use information to operate accounts, administer donor and volunteer registrations, coordinate blood requests, communicate status updates, respond to questions, maintain the public gallery, blog and accountability ledger, protect the service, and meet legal obligations.",
      "We do not sell personal information. Donor and volunteer records are for authorized foundation administrators. Blood-request details are available to the requester and authorized administrators so they can review and coordinate the request. We do not publish private donor, volunteer, or requester contact details.",
    ],
  },
  {
    title: "What may be public",
    paragraphs: [
      "Content you submit for the gallery or blog may be published by an administrator. Entries approved for publication on the accountability page—including an optional donor display label and any receipt image attached to a published entry—can be viewed by anyone. Do not submit an image or name for publication unless you have permission to share it. Donor labels are anonymous by default; an identifying label is used only when supplied for that purpose.",
    ],
  },
  {
    title: "Service providers and sharing",
    paragraphs: [
      "We use service providers to operate the website and its features. These may include Supabase for authentication and database hosting, Google when you choose Google sign-in, Cloudinary for images, Resend for email, and Vercel for website hosting. They process information as needed to provide their services and under their respective terms and privacy practices.",
      "We may also disclose information when required by law, to protect people or the service, or to respond to a valid legal request. We do not otherwise share private registration or request details with the public.",
    ],
  },
  {
    title: "Cookies and security",
    paragraphs: [
      "The sign-in system uses cookies and related browser storage to maintain your session and protect authenticated pages. We use reasonable safeguards for information we hold, but no internet service or storage system can be guaranteed to be completely secure.",
    ],
  },
  {
    title: "Retention and your choices",
    paragraphs: [
      "We keep information for as long as it is needed to provide the service, administer foundation activities, resolve requests, meet legal obligations, and protect our users. You may ask to access, correct, or delete information associated with your account, or withdraw a registration, by contacting us. Some information may need to be retained where required by law or for legitimate record-keeping.",
      "To make a privacy request, email hello@ammahelpingfoundation.in from the address associated with your account and describe what you would like us to do. Please do not include passwords, sign-in links, or unnecessary medical details.",
    ],
  },
  {
    title: "Children and blood requests",
    paragraphs: [
      "Accounts and registrations should be submitted by the person concerned or by an authorized adult. A parent, guardian, or other authorized adult submitting a blood request for a child should provide only the information needed to coordinate assistance. Children should not create accounts or submit registrations on their own.",
    ],
  },
  {
    title: "Updates and contact",
    paragraphs: [
      "We may update this policy when our services or practices change. The latest version will appear on this page with its updated date. Questions or requests can be sent to hello@ammahelpingfoundation.in.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <header className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-zinc-500">Last updated: December 5, 2026</p>
        <p className="mt-5 text-zinc-600">
          This policy explains how Amma Helping Foundation (AHF) collects, uses,
          and protects information when you use our website and services.
        </p>
      </header>

      <div className="mt-10 space-y-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-10">
        {sections.map((section, index) => (
          <section key={section.title}>
            <h2 className="text-lg font-bold text-zinc-900">
              {index + 1}. {section.title}
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-7 text-zinc-600">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
