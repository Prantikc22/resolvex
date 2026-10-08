import { money, pricing } from "@/lib/pricing";

/** Pricing questions, shared by the pricing page and its FAQ structured data. */
export const pricingFaq: Array<[string, string]> = [
  [
    "What counts as a paid agent?",
    "A paid agent can own, reply to, resolve, or call from a conversation. Admins and collaborators who only view, comment internally, or manage knowledge are free.",
  ],
  [
    "What counts as an AI resolution?",
    `A resolution is counted when AI answers and closes the conversation without a human reply. The first ${pricing.includedResolutions} are included each month; additional completed resolutions are ${money(pricing.resolution)} each. Drafts and human handoffs are not billed.`,
  ],
  [
    "How is voice billed?",
    "AI voice uses prepaid minute packs: 100 minutes for $22, 500 for $99 or 2,000 for $380 — from $0.19 per minute, covering the speech and language models, on your website or phone line. Minutes never expire and calls round up to the next minute. Phone numbers stay with your own carrier (Twilio, Plivo, Exotel, Vonage or any SIP provider), which bills its own call rates. Voice and phone agents start with the paid plan; the free trial includes Arlo text replies.",
  ],
  [
    "Can we keep data in our own environment?",
    "Dedicated regions, customer-managed storage, SSO, and custom retention are available through an enterprise agreement. The main product remains the same.",
  ],
  [
    "Will you migrate our current helpdesk?",
    "Standard imports for contacts, conversations, and help articles are included. Complex custom migrations are scoped and priced before work begins.",
  ],
  [
    "Does the trial need a card?",
    "The 7-day trial includes the inbox, CRM, help center and Arlo text replies with 50 AI resolutions. AI voice and phone calls start with the paid plan. Dodo Payments securely authorises a payment method at checkout, and the first subscription charge is due after the trial unless you cancel.",
  ],
];
