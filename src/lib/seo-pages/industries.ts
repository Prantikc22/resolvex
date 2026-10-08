import type { LandingContent } from "./types";

const trialAnswer =
  "Yes. Every workspace starts with a 7-day free trial that includes the inbox, CRM, help center and Arlo text replies. AI voice and phone calls start with the paid plan ($15 per agent seat per month, voice minutes from $0.19).";

function industry(
  item: Omit<LandingContent, "eyebrow" | "faq" | "keywords"> & {
    audience: string;
    keywords: string[];
    faq: LandingContent["faq"];
  },
): LandingContent {
  return {
    ...item,
    eyebrow: `AI customer service for ${item.audience}`,
    faq: [...item.faq, ["Is there a free trial?", trialAnswer]],
  };
}

export const industries: LandingContent[] = [
  industry({
    slug: "ecommerce",
    name: "Ecommerce",
    audience: "ecommerce",
    title: "AI Customer Service for Ecommerce & Shopify Stores | ResolveX",
    description:
      "Answer “where is my order?”, returns and product questions instantly with an AI agent connected to Shopify and Stripe. Refunds stay behind approval rules. Try free for 7 days.",
    h1: "AI customer service",
    h1Accent: "for online stores.",
    intro:
      "Most store tickets are the same ten questions. ResolveX answers them instantly from your policies and live order data, and keeps refunds, cancellations and exceptions behind your approval rules.",
    benefits: [
      [
        "Live order lookups",
        "Connect Shopify and Arlo answers order-status questions with real tracking details, not a generic link.",
      ],
      [
        "Returns without the back-and-forth",
        "Arlo explains your returns policy, collects the order number and reason, and prepares the case for approval.",
      ],
      [
        "Refunds with limits",
        "Set an automatic limit — say $50. Anything above it waits for a manager in Slack before Stripe is touched.",
      ],
      [
        "Pre-sales that converts",
        "Product, sizing and shipping questions answered on the product page, while the shopper is still deciding.",
      ],
    ],
    steps: [
      "Import your shipping, returns and product pages.",
      "Connect Shopify, Stripe and your support email.",
      "Set refund and cancellation approval limits.",
      "Install the messenger on your store.",
    ],
    examples: [
      "Where is my order? (WISMO)",
      "Return and exchange requests",
      "Discount code and checkout problems",
      "Product availability and sizing questions",
    ],
    faq: [
      [
        "Does ResolveX work with Shopify?",
        "Yes. Connect Shopify so AI employees can look up orders and customers. The messenger installs on any Shopify theme with one script.",
      ],
      [
        "Can the AI issue refunds?",
        "Only within the limits you set. Refunds above the limit are sent to a person for approval before anything is processed.",
      ],
    ],
    keywords: [
      "AI customer service for ecommerce",
      "Shopify customer support AI",
      "ecommerce chatbot",
      "WISMO automation",
    ],
    related: [
      "ai-chatbot-for-website",
      "customer-service-automation",
      "shared-inbox",
    ],
  }),
  industry({
    slug: "saas",
    name: "SaaS",
    audience: "SaaS companies",
    title: "AI Customer Support for SaaS Companies | ResolveX",
    description:
      "Deflect how-to and billing questions with an AI agent grounded in your docs, hand bugs to engineering with context, and catch churn risk early. $15 per seat, 7-day free trial.",
    h1: "AI customer support",
    h1Accent: "for SaaS teams.",
    intro:
      "Your docs already contain most of the answers. ResolveX turns them into cited AI responses, routes account-specific work to people, and shows you which questions your docs don’t answer yet.",
    benefits: [
      [
        "Docs-grounded answers",
        "Arlo answers setup and how-to questions from your docs with a link to the exact article.",
      ],
      [
        "Engineering handoff with context",
        "Bugs go to Jira or Linear with the conversation, steps and customer details already attached.",
      ],
      [
        "Churn signals",
        "A Customer Success employee flags falling usage and at-risk renewals every week.",
      ],
      [
        "Knowledge gaps",
        "See which repeat questions have no good answer, and fix the doc instead of the ticket.",
      ],
    ],
    steps: [
      "Import your docs and help center.",
      "Connect Jira or Linear, Slack and Stripe.",
      "Set handoff rules for billing and account changes.",
      "Install the messenger in your app and marketing site.",
    ],
    examples: [
      "“How do I…?” setup questions",
      "Plan, invoice and seat questions",
      "Bug reports turned into tickets",
      "Trial users nudged toward activation",
    ],
    faq: [
      [
        "Can the messenger run inside my web app?",
        "Yes. The same one-line script works in your product and on your marketing site.",
      ],
      [
        "Does it integrate with Jira and Linear?",
        "Yes. AI employees can create and update issues in Jira or Linear with conversation context.",
      ],
    ],
    keywords: [
      "AI customer support for SaaS",
      "SaaS help desk",
      "SaaS customer support software",
      "AI support for software companies",
    ],
    related: [
      "help-center-software",
      "ai-customer-service-agent",
      "ai-employees",
    ],
  }),
  industry({
    slug: "healthcare-clinics",
    name: "Clinics",
    audience: "clinics",
    title: "AI Receptionist for Clinics — Appointment Booking 24/7 | ResolveX",
    description:
      "An AI receptionist for clinics and practices: answer calls, book and reschedule appointments, share opening hours and route urgent calls to staff. Works on your existing number.",
    h1: "An AI receptionist",
    h1Accent: "for clinics and practices.",
    intro:
      "Front desks spend hours on the phone with the same scheduling questions. ResolveX answers calls and chats, books into your calendar, and passes anything clinical or urgent straight to your staff.",
    benefits: [
      [
        "Bookings around the clock",
        "Patients book, reschedule or cancel by phone or chat at any hour, within your scheduling rules.",
      ],
      [
        "Administrative questions only",
        "Hours, location, insurance accepted and preparation instructions — from answers your team approves. Clinical questions go to people.",
      ],
      [
        "Urgent calls escalated",
        "Configure what counts as urgent and the agent transfers immediately or alerts your staff.",
      ],
      [
        "Confirmations sent",
        "Booking confirmations go out by email or WhatsApp so fewer appointments are missed.",
      ],
    ],
    steps: [
      "Add your services, hours and booking rules.",
      "Connect your calendar.",
      "Connect your clinic phone number.",
      "Define which topics must always go to staff.",
    ],
    examples: [
      "New appointment bookings",
      "Rescheduling and cancellations",
      "Opening hours and directions",
      "Preparation instructions you’ve approved",
    ],
    faq: [
      [
        "Does the AI give medical advice?",
        "It shouldn’t, and you control that. Configure the agent to answer administrative questions only and to hand every clinical question to staff. Review your own regulatory obligations before handling patient data.",
      ],
      [
        "Can I keep my clinic’s phone number?",
        "Yes. Connect the number you already have from Twilio, Plivo, Exotel, Vonage or any SIP carrier.",
      ],
    ],
    keywords: [
      "AI receptionist for clinics",
      "medical office answering service AI",
      "AI appointment booking for clinics",
      "dental office AI receptionist",
    ],
    related: ["ai-receptionist", "ai-phone-agent", "ai-chatbot-for-website"],
  }),
  industry({
    slug: "real-estate",
    name: "Real estate",
    audience: "real estate",
    title: "AI Assistant for Real Estate Agents — Never Miss a Lead | ResolveX",
    description:
      "Answer property enquiries 24/7, qualify buyers and renters, and book viewings automatically. AI phone and chat for real estate agencies with a built-in CRM.",
    h1: "Never miss",
    h1Accent: "another property lead.",
    intro:
      "Enquiries arrive at night and on weekends — exactly when agents are busy. ResolveX answers them instantly, qualifies budget and timing, and books the viewing.",
    benefits: [
      [
        "Instant enquiry response",
        "Every call, chat and email enquiry gets an immediate, accurate answer about the listing.",
      ],
      [
        "Buyer and renter qualification",
        "Arlo asks about budget, location, timing and financing, and scores the lead in the CRM.",
      ],
      [
        "Viewings booked",
        "Available slots from your calendar are offered and booked during the conversation.",
      ],
      [
        "Follow-up that doesn’t stop",
        "Arlo Sales keeps nurturing leads who aren’t ready yet, within your approval rules.",
      ],
    ],
    steps: [
      "Add listings and FAQs to the knowledge base.",
      "Connect your calendar and phone number.",
      "Set qualification questions.",
      "Route hot leads to the right agent.",
    ],
    examples: [
      "“Is this property still available?”",
      "Viewing requests",
      "Rental application questions",
      "Mortgage-ready buyer qualification",
    ],
    faq: [
      [
        "Can the AI answer calls about specific listings?",
        "Yes, from the listing information you add to the knowledge base. It hands off when asked something it doesn’t know.",
      ],
      [
        "Does it include a CRM?",
        "Yes. Leads, scores and conversations live in the built-in sales CRM, or sync to HubSpot, Salesforce, Pipedrive or Zoho.",
      ],
    ],
    keywords: [
      "AI for real estate agents",
      "real estate AI assistant",
      "real estate lead qualification AI",
      "AI answering service real estate",
    ],
    related: ["ai-sales-agent", "ai-phone-agent", "sales-crm"],
  }),
  industry({
    slug: "home-services",
    name: "Home services",
    audience: "home services",
    title: "AI Answering Service for Home Services & Contractors | ResolveX",
    description:
      "Plumbers, electricians, HVAC and cleaning businesses: answer every call, quote common jobs, book visits and capture after-hours emergencies with an AI phone agent.",
    h1: "Answer every job request",
    h1Accent: "even from a ladder.",
    intro:
      "When you’re on a job you can’t answer the phone, and missed calls are missed revenue. ResolveX answers, captures the job details and books the visit.",
    benefits: [
      [
        "Every call answered",
        "Calls are picked up instantly on your existing number, day or night.",
      ],
      [
        "Job details captured",
        "Address, problem, photos by follow-up message and preferred time — logged before you call back.",
      ],
      [
        "Emergencies prioritised",
        "Define what’s urgent and the agent alerts you immediately.",
      ],
      [
        "Quotes from your price list",
        "Standard call-out fees and common job prices answered from what you approve.",
      ],
    ],
    steps: [
      "Add your services, service area and pricing.",
      "Connect your phone number and calendar.",
      "Define emergencies.",
      "Go live and review calls in the inbox.",
    ],
    examples: [
      "Emergency call-outs after hours",
      "Booking routine maintenance",
      "Service-area questions",
      "Standard price questions",
    ],
    faq: [
      [
        "How much does an AI answering service cost?",
        "ResolveX is $15 per seat per month plus prepaid voice minutes from $0.19 per minute. Your phone carrier bills its own call rates.",
      ],
      [
        "Will customers know it’s AI?",
        "You choose the greeting. Being clear that customers are speaking with an AI assistant is recommended and required in some places.",
      ],
    ],
    keywords: [
      "AI answering service for contractors",
      "plumber answering service",
      "HVAC answering service AI",
      "home services AI receptionist",
    ],
    related: ["ai-phone-agent", "ai-receptionist", "ai-employees"],
  }),
  industry({
    slug: "education",
    name: "Education",
    audience: "education",
    title: "AI Support for Schools, Course Creators & EdTech | ResolveX",
    description:
      "Answer admissions, enrolment, course and billing questions instantly. AI chat, email and phone support for education providers, course creators and edtech platforms.",
    h1: "Answer every learner",
    h1Accent: "the moment they ask.",
    intro:
      "Admissions and course questions spike around deadlines. ResolveX answers them from your approved information and passes complex cases to your team.",
    benefits: [
      [
        "Admissions and enrolment",
        "Deadlines, requirements and fees answered accurately, with links to the right page.",
      ],
      [
        "Course and access help",
        "Login, access and course-content questions resolved before they become tickets.",
      ],
      [
        "Lead capture for programmes",
        "Prospective students become CRM leads with their programme interest recorded.",
      ],
      [
        "Peak-season scale",
        "Handle deadline surges without hiring temporary staff.",
      ],
    ],
    steps: [
      "Import programme, fee and policy pages.",
      "Set handoff rules for financial aid and special cases.",
      "Install the messenger on your site and learning platform.",
      "Track common questions to improve your pages.",
    ],
    examples: [
      "Application deadline questions",
      "Course access problems",
      "Payment plan questions",
      "Programme comparisons",
    ],
    faq: [
      [
        "Can it work inside our learning platform?",
        "Yes, wherever you can add a script tag, the messenger can run.",
      ],
      [
        "Can it handle peak enrolment periods?",
        "Yes. AI answers scale with demand; you only pay $0.39 per completed resolution beyond the 50 included each month.",
      ],
    ],
    keywords: [
      "AI chatbot for education",
      "admissions chatbot",
      "edtech customer support",
      "student support AI",
    ],
    related: [
      "ai-chatbot-for-website",
      "help-center-software",
      "ai-sales-agent",
    ],
  }),
  industry({
    slug: "travel-hospitality",
    name: "Travel & hospitality",
    audience: "travel and hospitality",
    title: "AI Concierge for Hotels, Travel & Hospitality | ResolveX",
    description:
      "Answer booking, amenity and policy questions 24/7 in chat, email and phone. An AI concierge for hotels, tour operators and travel businesses with human handoff.",
    h1: "A 24/7 concierge",
    h1Accent: "for every guest and traveller.",
    intro:
      "Guests ask the same questions across every time zone. ResolveX answers them instantly, captures booking enquiries and hands special requests to your team.",
    benefits: [
      [
        "Every time zone covered",
        "Questions about check-in, amenities, transfers and policies answered at any hour.",
      ],
      [
        "Booking enquiries captured",
        "Dates, guests and preferences collected and passed to reservations as a lead.",
      ],
      [
        "Phone and chat together",
        "The same knowledge answers on your website, email and phone line.",
      ],
      [
        "Special requests routed",
        "Changes, complaints and VIP requests go straight to a person.",
      ],
    ],
    steps: [
      "Add property, tour and policy information.",
      "Connect your phone number and email.",
      "Define which requests go to reservations.",
      "Install the messenger on your booking site.",
    ],
    examples: [
      "Check-in and check-out times",
      "Airport transfer questions",
      "Cancellation policy questions",
      "Group booking enquiries",
    ],
    faq: [
      [
        "Can it make or change reservations?",
        "It can collect booking details and pass them to your team or connected tools. Changes to reservations should follow the approval rules you set.",
      ],
    ],
    keywords: [
      "AI concierge for hotels",
      "hotel chatbot",
      "travel customer service AI",
      "hospitality AI assistant",
    ],
    related: ["ai-phone-agent", "ai-chatbot-for-website", "shared-inbox"],
  }),
  industry({
    slug: "financial-services",
    name: "Financial services",
    audience: "financial services",
    title: "AI Customer Service for Fintech & Financial Services | ResolveX",
    description:
      "Resolve routine account, card and payment questions with an AI agent that cites approved answers, escalates anything sensitive and keeps a full audit log.",
    h1: "Careful AI customer service",
    h1Accent: "for financial services.",
    intro:
      "In finance, a wrong answer costs more than a slow one. ResolveX answers only from approved knowledge, cites every source, and routes money movement, disputes and identity questions to people.",
    benefits: [
      [
        "Approved answers only",
        "Arlo answers routine product and process questions from knowledge you approve, with citations.",
      ],
      [
        "Sensitive topics escalated",
        "Disputes, fraud, identity and anything involving money movement go to a person by rule.",
      ],
      [
        "Full audit trail",
        "Every AI answer, action and approval is logged for review.",
      ],
      [
        "Confidence thresholds",
        "Below the confidence level you choose, Arlo hands off instead of guessing.",
      ],
    ],
    steps: [
      "Approve the knowledge Arlo may use.",
      "Define the topics that must always go to people.",
      "Set confidence thresholds.",
      "Review a sample of outcomes every week.",
    ],
    examples: [
      "How-to questions about the app",
      "Fee and limit questions",
      "Document requirement questions",
      "Routing disputes to the right team",
    ],
    faq: [
      [
        "Is ResolveX suitable for regulated businesses?",
        "ResolveX gives you approvals, handoff rules and audit logs, but you remain responsible for your regulatory obligations. Review your requirements before going live.",
      ],
    ],
    keywords: [
      "AI customer service for fintech",
      "banking chatbot",
      "financial services customer support AI",
      "fintech help desk",
    ],
    related: [
      "customer-service-automation",
      "ai-customer-service-agent",
      "shared-inbox",
    ],
  }),
  industry({
    slug: "agencies",
    name: "Agencies",
    audience: "agencies",
    title: "AI Customer Service for Agencies and Their Clients | ResolveX",
    description:
      "Agencies use ResolveX to answer their own leads 24/7 and to launch AI chat, voice and phone agents for clients — with a help center on each client’s domain.",
    h1: "AI customer service",
    h1Accent: "for agencies and their clients.",
    intro:
      "Capture your own inbound leads around the clock, and roll out AI chat, voice and help centers for clients — each in its own workspace.",
    benefits: [
      [
        "Your own leads, answered",
        "Discovery-call requests qualified and booked while your team is heads-down on delivery.",
      ],
      [
        "A workspace per client",
        "Keep each client’s knowledge, inbox and billing separate.",
      ],
      [
        "Client-branded help centers",
        "Publish each client’s help center on their own domain.",
      ],
      [
        "Simple, predictable pricing",
        "$15 per agent seat with usage you can explain to a client.",
      ],
    ],
    steps: [
      "Set up your own workspace for inbound leads.",
      "Create a workspace for each client.",
      "Import each client’s website and connect their channels.",
      "Invite your client to their workspace.",
    ],
    examples: [
      "Booking discovery calls",
      "Launching chatbots for client sites",
      "Phone agents for local-business clients",
      "Client help centers on custom domains",
    ],
    faq: [
      [
        "Can I manage multiple clients?",
        "Yes. Each client gets its own workspace with separate knowledge, inbox and billing.",
      ],
    ],
    keywords: [
      "AI chatbot for agencies",
      "white label AI chatbot",
      "AI customer service for marketing agencies",
      "agency AI receptionist",
    ],
    related: [
      "ai-chatbot-for-website",
      "help-center-software",
      "ai-sales-agent",
    ],
  }),
  industry({
    slug: "restaurants",
    name: "Restaurants",
    audience: "restaurants",
    title:
      "AI Phone Answering for Restaurants — Reservations & FAQs | ResolveX",
    description:
      "Stop answering the phone during service. An AI agent takes reservation requests, answers menu, hours and allergen-policy questions and handles large-party enquiries.",
    h1: "Let AI pick up",
    h1Accent: "during the dinner rush.",
    intro:
      "Phones ring hardest when your team is busiest. ResolveX answers calls and chats, handles common questions and takes reservation requests so staff can focus on guests.",
    benefits: [
      [
        "Reservation requests",
        "Date, time, party size and contact details captured or booked into your calendar.",
      ],
      [
        "Menu and hours",
        "Opening hours, menu, parking and dietary-policy questions answered from what you approve.",
      ],
      [
        "Large parties and events",
        "Event and private-dining enquiries captured as leads for your manager.",
      ],
      [
        "No missed calls",
        "Every call answered, even when the host stand is slammed.",
      ],
    ],
    steps: [
      "Add your menu, hours and policies.",
      "Connect your phone number and calendar.",
      "Decide which requests go to a manager.",
      "Go live before your next busy night.",
    ],
    examples: [
      "Table reservation requests",
      "“Are you open on Sunday?”",
      "Allergen policy questions",
      "Private dining enquiries",
    ],
    faq: [
      [
        "Can the AI answer allergy questions?",
        "It can share the allergen policy you approve. For anything specific to a guest’s health, configure it to hand off to staff.",
      ],
    ],
    keywords: [
      "AI phone answering for restaurants",
      "restaurant AI receptionist",
      "restaurant reservation AI",
      "restaurant answering service",
    ],
    related: ["ai-phone-agent", "ai-receptionist", "ai-chatbot-for-website"],
  }),
];

export function getIndustry(slug: string) {
  return industries.find((item) => item.slug === slug);
}
