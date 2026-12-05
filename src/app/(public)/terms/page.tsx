import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms for using the Amma Helping Foundation website, member services, donor and volunteer registration, and blood-request features.",
};

const sections = [
  {
    title: "Using the website",
    paragraphs: [
      "These terms apply when you access or use the Amma Helping Foundation (AHF) website and its account, donor, volunteer, blood-request, blog, gallery, and accountability features. By using these features, you agree to these terms and our Privacy Policy.",
      "Provide information that is accurate to the best of your knowledge, keep your sign-in links and account secure, and use the website lawfully. Do not impersonate another person, submit information without authority, interfere with the service, or use it to harass, deceive, or endanger anyone.",
    ],
  },
  {
    title: "Donor, volunteer, and blood-request features",
    paragraphs: [
      "Donor and volunteer registration allows AHF administrators to review your information and contact you about relevant foundation activities. Registering does not guarantee that you will be selected for an activity or contacted for every opportunity.",
      "Blood-request features help AHF review and coordinate requests. Submitting a request does not guarantee that blood, a donor, or other assistance will be available, or that a request will be resolved within a particular time. Keep your contact information accurate and update or cancel a request when circumstances change.",
    ],
  },
  {
    title: "Not emergency or medical advice",
    paragraphs: [
      "The website is a coordination tool and is not a medical service, medical advice, or an emergency response service. Do not delay contacting a hospital, qualified medical professional, or local emergency service while waiting for a response from AHF or a donor. Medical decisions must be made with qualified healthcare professionals.",
    ],
  },
  {
    title: "Public content and accountability entries",
    paragraphs: [
      "Only submit photos, text, names, receipts, or other material that you have the right and permission to share. Administrators may review, edit for presentation, decline, unpublish, or remove submitted material. Published gallery, blog, and accountability content is public and may be copied or shared by others.",
      "The accountability page presents entries that AHF has chosen to publish. A ledger entry is an informational record; it is not by itself a payment confirmation, tax receipt, or guarantee about how funds will be used. Do not include private contact, bank, or medical information in public labels or uploads.",
    ],
  },
  {
    title: "Intellectual property",
    paragraphs: [
      "The website and its original branding, text, and design belong to AHF or their respective rights holders. You retain rights to material you submit, but by submitting it for publication you give AHF permission to host, display, and use it for the relevant website and foundation communications. You may contact us to request removal, subject to legal and record-keeping needs.",
    ],
  },
  {
    title: "Third-party services and availability",
    paragraphs: [
      "Sign-in, image hosting, email, and website hosting may rely on third-party providers and are subject to their terms and availability. We may change, suspend, or discontinue a website feature to maintain or protect the service. Links to other sites are provided for convenience; AHF does not control their content or practices.",
    ],
  },
  {
    title: "Disclaimer and liability",
    paragraphs: [
      "The website is provided on an ‘as available’ basis. To the extent permitted by applicable law, AHF makes no guarantee that the website will always be available, error-free, or that a request will receive a particular outcome. Nothing in these terms excludes liability or rights that cannot lawfully be excluded.",
    ],
  },
  {
    title: "Changes, governing law, and contact",
    paragraphs: [
      "We may update these terms by publishing a revised version on this page. Continued use after an update means you accept the revised terms. These terms are governed by the laws applicable in India, subject to any mandatory protections that apply to you.",
      "Questions about these terms can be sent to hello@ammahelpingfoundation.in. These terms and the Privacy Policy should be reviewed by qualified counsel to confirm they match AHF’s legal status and operating practices.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <header className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-3 text-sm text-zinc-500">Last updated: December 5, 2026</p>
        <p className="mt-5 text-zinc-600">
          These terms explain the basic rules for using AHF&apos;s website and
          online services.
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
