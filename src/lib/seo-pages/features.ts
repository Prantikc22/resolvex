import type { LandingContent } from "./types";

const pricingAnswer =
  "ResolveX is $15 per agent seat per month (or $144 per seat per year), with 50 AI resolutions included each month and $0.39 per completed resolution after that. Collaborators are free. AI voice uses prepaid minute packs from $0.19 per minute. Every workspace starts with a 7-day free trial.";

export const features: LandingContent[] = [
  {
    slug: "ai-customer-service-agent",
    name: "AI customer service agent",
    title:
      "AI Customer Service Agent That Resolves, Not Just Replies | ResolveX",
    description:
      "Arlo, the ResolveX AI customer service agent, answers from your approved knowledge, completes tasks in your apps and hands off to people with full context. $15/seat, 7-day free trial.",
    eyebrow: "AI customer service agent",
    h1: "An AI customer service agent",
    h1Accent: "that closes the conversation.",
    intro:
      "Arlo reads your website, help articles and documents, answers customers in chat, email and voice, and only escalates when a person is genuinely needed. Every answer cites its source and every risky action waits for approval.",
    benefits: [
      [
        "Grounded answers",
        "Arlo answers only from knowledge you approve and shows the source behind every reply, so customers get your policy — not a guess.",
      ],
      [
        "Actions, not just text",
        "Look up orders, update CRM records, book meetings or start refunds in the apps you connect, with spend limits and approval rules.",
      ],
      [
        "Clean human handoff",
        "When confidence is low or the request is sensitive, Arlo hands the conversation to your team with a summary, so nobody asks the customer to repeat themselves.",
      ],
      [
        "Pay for outcomes",
        "50 AI resolutions are included every month. After that you pay $0.39 only when Arlo actually resolves a conversation — drafts and handoffs are never billed.",
      ],
    ],
    steps: [
      "Add your website URL and upload PDFs — Arlo builds a knowledge base in minutes.",
      "Review and approve the answers you want Arlo to use.",
      "Choose which apps Arlo may use and set approval thresholds.",
      "Install the messenger with one line of code and connect email or phone.",
    ],
    examples: [
      "“Where is my order?” answered with live tracking from Shopify",
      "Plan, billing and setup questions answered with cited help articles",
      "Refund requests above your limit routed to a manager for approval",
      "After-hours conversations resolved instead of queued until morning",
    ],
    faq: [
      [
        "What is an AI customer service agent?",
        "An AI customer service agent is software that understands a customer’s question, finds the approved answer, replies, and can complete permitted tasks — escalating to a person when it can’t resolve the request safely. ResolveX’s agent is called Arlo.",
      ],
      [
        "Will the AI make up answers?",
        "Arlo is instructed to answer only from knowledge approved in your workspace and to hand off when it isn’t confident. Every reply shows its source so your team can audit it.",
      ],
      ["How much does it cost?", pricingAnswer],
      [
        "Does it work with my existing help desk?",
        "Yes. ResolveX includes its own shared inbox, but Arlo can also work alongside tools like Zendesk, Freshdesk, Intercom and Gorgias through integrations while you transition.",
      ],
    ],
    keywords: [
      "AI customer service agent",
      "AI support agent",
      "AI agent for customer service",
      "AI customer support",
    ],
    related: ["ai-chatbot-for-website", "ai-phone-agent", "shared-inbox"],
  },
  {
    slug: "ai-chatbot-for-website",
    name: "AI chatbot for website",
    title: "AI Chatbot for Your Website — Trained on Your Content | ResolveX",
    description:
      "Add an AI chatbot to your website in minutes. It learns from your site and docs, answers with citations, captures leads and hands off to humans. One line of code. Free 7-day trial.",
    eyebrow: "AI chatbot for websites",
    h1: "An AI chatbot for your website",
    h1Accent: "trained on your own content.",
    intro:
      "Paste one line of code and your visitors get a branded messenger that answers instantly from your website, help center and documents — and can switch to voice when they’d rather talk.",
    benefits: [
      [
        "Learns your site in minutes",
        "Enter your URL. ResolveX crawls your pages, turns them into knowledge and lets you approve what the chatbot may say.",
      ],
      [
        "Captures leads, not just questions",
        "When a visitor shows buying intent, the chatbot collects their details and creates a contact and deal in the built-in sales CRM.",
      ],
      [
        "Type or talk",
        "Visitors can switch from chat to a natural voice conversation on the same widget on paid plans, without installing anything.",
      ],
      [
        "Your brand, your rules",
        "Match your colours and tone, choose when to show the messenger, and decide exactly when a person should take over.",
      ],
    ],
    steps: [
      "Add your website URL so ResolveX can learn your content.",
      "Approve the answers and set your brand colours.",
      "Copy one script tag into your site, or use the WordPress, Shopify or Webflow guide.",
      "Watch conversations arrive in your shared inbox and step in whenever you want.",
    ],
    examples: [
      "Pricing and feature questions answered 24/7",
      "Demo requests captured as qualified leads",
      "Support questions answered with a link to the right article",
      "Visitors handed to a live agent during business hours",
    ],
    faq: [
      [
        "How do I add an AI chatbot to my website?",
        "Create a ResolveX workspace, add your website URL so the chatbot can learn your content, then paste the one-line script into your site’s HTML. Guides for WordPress, Shopify, Webflow and other builders are on the install page.",
      ],
      [
        "Is the chatbot trained on my data only?",
        "It answers from the knowledge you approve in your workspace — your pages, articles and uploaded documents — and hands off when the answer isn’t there.",
      ],
      ["How much does a website AI chatbot cost?", pricingAnswer],
      [
        "Can a human take over the chat?",
        "Yes. Every conversation lands in the shared inbox, and your team can join at any moment. Arlo also hands off automatically when it isn’t confident.",
      ],
    ],
    keywords: [
      "AI chatbot for website",
      "website chatbot",
      "AI chat widget",
      "chatbot trained on your website",
    ],
    related: [
      "live-chat-software",
      "ai-voice-agent-for-website",
      "help-center-software",
    ],
  },
  {
    slug: "ai-phone-agent",
    name: "AI phone agent",
    title: "AI Phone Agent That Answers Calls on Your Own Number | ResolveX",
    description:
      "An AI phone agent that answers every call 24/7 on the number you already own (Twilio, Plivo, Exotel, Vonage or SIP). Books appointments, answers questions, transfers to people. From $0.19/min.",
    eyebrow: "AI phone agent",
    h1: "An AI phone agent",
    h1Accent: "that picks up at 3 a.m.",
    intro:
      "ResolveX answers inbound calls with a natural voice, in the language you choose, using the same approved knowledge as your chat. It books, qualifies and resolves — and transfers to a person when it should.",
    benefits: [
      [
        "Keep your number",
        "Connect the number you already have from Twilio, Plivo, Exotel, Vonage or any SIP carrier. Your carrier keeps billing its own call rates.",
      ],
      [
        "Never miss a call",
        "Every call is answered instantly, day and night, so leads and customers don’t go to voicemail or to a competitor.",
      ],
      [
        "Transcripts in the inbox",
        "Each call appears in your shared inbox with a transcript, summary and next step, next to that customer’s chats and emails.",
      ],
      [
        "Predictable voice pricing",
        "Prepaid minute packs from $0.19 per minute cover the speech and language models. Minutes never expire, and voice pauses before a balance can be overrun.",
      ],
    ],
    steps: [
      "Pick a phone role — support, receptionist or sales.",
      "Connect your existing number from your carrier.",
      "Choose the knowledge and apps the agent may use.",
      "Buy a voice minute pack and go live.",
    ],
    examples: [
      "Opening hours, pricing and location questions answered on the first ring",
      "Appointments booked into Google Calendar or Calendly",
      "Inbound sales calls qualified and logged in the CRM",
      "Urgent calls transferred to the on-call person",
    ],
    faq: [
      [
        "Can an AI answer my business phone calls?",
        "Yes. ResolveX connects to your existing phone number and answers calls with a natural AI voice, using your approved knowledge. It can book appointments, answer questions and transfer to a person.",
      ],
      [
        "How much does an AI phone agent cost?",
        "Voice uses prepaid packs: 100 minutes for $22, 500 for $99 or 2,000 for $380 — from $0.19 per minute. Your phone carrier bills its own call rates. Voice requires the paid plan ($15 per seat per month).",
      ],
      [
        "Do I need a new phone number?",
        "No. Connect a number you already own from Twilio, Plivo, Exotel, Vonage or any SIP provider.",
      ],
      [
        "What happens if the AI can’t help?",
        "The agent transfers the call or takes a message and creates a follow-up in the inbox, with the transcript attached.",
      ],
    ],
    keywords: [
      "AI phone agent",
      "AI phone answering service",
      "AI call answering",
      "AI voice agent for phone calls",
    ],
    related: [
      "ai-receptionist",
      "ai-voice-agent-for-website",
      "ai-sales-agent",
    ],
  },
  {
    slug: "ai-receptionist",
    name: "AI receptionist",
    title:
      "AI Receptionist for Small Business — Books Appointments 24/7 | ResolveX",
    description:
      "An AI receptionist that answers calls and chats, books appointments into your calendar, sends confirmations and routes urgent requests. Works on your existing number. Try free.",
    eyebrow: "AI receptionist",
    h1: "An AI receptionist",
    h1Accent: "that never puts anyone on hold.",
    intro:
      "Arlo Receptionist greets every caller and website visitor, answers the common questions, checks your calendar and books the slot — then confirms by email or WhatsApp.",
    benefits: [
      [
        "Books straight into your calendar",
        "Checks real availability in Google Calendar or Calendly and books the appointment while the customer is still on the line.",
      ],
      [
        "Phone, chat and web voice",
        "One receptionist covers your phone line, your website messenger and the voice button on your site.",
      ],
      [
        "Speaks your customers’ language",
        "Answers in the language you configure and follows your scripts for greetings, pricing and policies.",
      ],
      [
        "Knows when to pass the call",
        "Emergencies, VIPs and anything outside the script go straight to a person, with notes already written.",
      ],
    ],
    steps: [
      "Tell Arlo your services, hours, prices and booking rules.",
      "Connect your calendar and, optionally, WhatsApp for confirmations.",
      "Connect your business phone number.",
      "Go live — every booking appears in your inbox and CRM.",
    ],
    examples: [
      "Clinics booking and rescheduling appointments",
      "Salons and studios filling cancellations",
      "Home-service businesses taking job requests after hours",
      "Agencies and consultants scheduling discovery calls",
    ],
    faq: [
      [
        "What is an AI receptionist?",
        "An AI receptionist answers calls and messages on behalf of your business, handles common questions and books appointments, and transfers anything unusual to a person.",
      ],
      [
        "Is an AI receptionist cheaper than an answering service?",
        "Usually. ResolveX voice costs from $0.19 per minute on prepaid packs plus a $15 monthly seat, with no per-call contract. Compare that with your current answering service’s per-minute or per-call rate.",
      ],
      [
        "Can it reschedule or cancel appointments?",
        "Yes, through the calendar tools you connect, within the rules you set. Anything outside those rules goes to your team.",
      ],
      ["How much does it cost?", pricingAnswer],
    ],
    keywords: [
      "AI receptionist",
      "virtual receptionist AI",
      "AI receptionist for small business",
      "AI appointment booking",
    ],
    related: ["ai-phone-agent", "ai-chatbot-for-website", "ai-employees"],
  },
  {
    slug: "ai-voice-agent-for-website",
    name: "Website voice agent",
    title: "AI Voice Agent for Your Website — Let Visitors Talk | ResolveX",
    description:
      "Add a voice button to your website so visitors can speak to an AI agent that answers from your content, captures leads and books meetings. No app, no phone call needed.",
    eyebrow: "Website voice AI",
    h1: "Let website visitors",
    h1Accent: "just talk to you.",
    intro:
      "The ResolveX messenger includes a voice mode. Visitors tap once and have a natural spoken conversation with Arlo — grounded in your content, logged in your inbox.",
    benefits: [
      [
        "One tap, no phone",
        "Voice runs in the browser inside your existing chat widget. There’s nothing for the visitor to install or dial.",
      ],
      [
        "Same brain as your chat",
        "Voice uses the same approved knowledge, tools and handoff rules as text, so answers stay consistent.",
      ],
      [
        "Transcribed and summarised",
        "Every voice session is saved as a transcript in the shared inbox, with lead details pushed to the CRM.",
      ],
      [
        "Hard spending limits",
        "Voice runs on prepaid minutes with per-call caps, so a long conversation can never surprise you on an invoice.",
      ],
    ],
    steps: [
      "Install the ResolveX messenger on your site.",
      "Turn on website voice for an AI employee.",
      "Buy a voice minute pack.",
      "Visitors can now switch between typing and talking.",
    ],
    examples: [
      "Product walkthroughs for visitors who don’t want to read",
      "Accessibility for visitors who prefer speaking",
      "Hands-free support for mobile visitors",
      "Spoken lead qualification on pricing pages",
    ],
    faq: [
      [
        "What is a website voice agent?",
        "A website voice agent lets visitors speak to an AI assistant directly in the browser. ResolveX adds this to its chat messenger, so visitors can type or talk.",
      ],
      [
        "How is voice priced?",
        "Prepaid minute packs from $0.19 per minute (100 minutes for $22). Minutes never expire. Voice is available on the paid plan.",
      ],
      [
        "Which browsers are supported?",
        "Modern desktop and mobile browsers with microphone access. Visitors are asked for microphone permission the first time.",
      ],
    ],
    keywords: [
      "AI voice agent for website",
      "website voice assistant",
      "voice chatbot",
      "conversational voice AI",
    ],
    related: ["ai-chatbot-for-website", "ai-phone-agent", "ai-sales-agent"],
  },
  {
    slug: "ai-sales-agent",
    name: "AI sales agent",
    title: "AI Sales Agent That Qualifies Leads and Books Meetings | ResolveX",
    description:
      "Arlo Sales scores every inbound lead, creates the deal, sends a personalised follow-up and books the meeting — inside a built-in sales CRM. Approvals on every bulk send.",
    eyebrow: "AI sales agent",
    h1: "An AI sales agent",
    h1Accent: "that follows up every lead.",
    intro:
      "Leads from chat, forms, email and calls go to Arlo Sales, which qualifies them against your ideal customer profile, writes the first reply and keeps following up until a meeting is booked.",
    benefits: [
      [
        "Instant speed-to-lead",
        "New leads get a relevant, personalised reply in seconds — not the next morning.",
      ],
      [
        "Scoring you can read",
        "Every lead gets a score and the reasons behind it, so your team knows exactly who to call first.",
      ],
      [
        "CRM included",
        "Contacts, pipeline, sequences and territories are built in. Sync with HubSpot, Salesforce, Pipedrive or Zoho if you already use one.",
      ],
      [
        "You approve what goes out",
        "Bulk sends and anything sensitive wait for your approval. Nothing goes out under your name that you haven’t allowed.",
      ],
    ],
    steps: [
      "Describe your ideal customer and offer.",
      "Connect your email and calendar.",
      "Choose your approval rules for sends.",
      "Arlo Sales starts qualifying and following up new leads.",
    ],
    examples: [
      "Pricing-page form fills scored and answered in seconds",
      "Chat visitors with buying intent turned into deals",
      "Cold leads re-engaged with a sequence",
      "Meetings booked straight into your calendar",
    ],
    faq: [
      [
        "What does an AI sales agent do?",
        "It handles the repetitive parts of inbound sales: qualifying leads, sending first replies and follow-ups, updating the CRM and booking meetings — so salespeople spend time on conversations that close.",
      ],
      [
        "Does it send emails without asking?",
        "Only within the rules you set. Bulk sends and anything you mark as sensitive wait for approval.",
      ],
      [
        "Do I need a separate CRM?",
        "No. ResolveX includes a sales CRM. If you already use HubSpot, Salesforce, Pipedrive or Zoho CRM, Arlo can work with them through integrations.",
      ],
      ["How much does it cost?", pricingAnswer],
    ],
    keywords: [
      "AI sales agent",
      "AI SDR",
      "AI lead qualification",
      "AI sales assistant",
    ],
    related: ["sales-crm", "ai-employees", "ai-chatbot-for-website"],
  },
  {
    slug: "ai-employees",
    name: "AI employees",
    title: "AI Employees for Support, Sales and Operations | ResolveX",
    description:
      "Hire AI employees — Support, Receptionist, Sales, Customer Success or your own — that work 24/7 across your apps with approvals, spend limits and a full audit log.",
    eyebrow: "AI employees",
    h1: "Hire AI employees",
    h1Accent: "that work inside your apps.",
    intro:
      "ResolveX AI employees aren’t chatbots. Each one has a role, a trigger — a message, a schedule or an event — and a set of tools it may use. They do the work and show you every step.",
    benefits: [
      [
        "Ready-made roles",
        "Start with Support, Receptionist, Sales or Customer Success, or build a custom employee for your own workflow.",
      ],
      [
        "Three ways to start work",
        "Reactive (answer a message), scheduled (every Monday at 9) or event-driven (a webhook like refund.requested).",
      ],
      [
        "40+ app integrations",
        "Gmail, Slack, Shopify, Stripe, HubSpot, Salesforce, Notion, Jira and more, connected with secure OAuth.",
      ],
      [
        "Guardrails built in",
        "Spend limits, confidence thresholds, approvals in Slack or the app, and an audit log of every action.",
      ],
    ],
    steps: [
      "Pick a role or start a custom employee.",
      "Connect the apps it may use and set limits.",
      "Choose its trigger: a channel, a schedule or an event.",
      "Review its runs, approve sensitive steps and refine.",
    ],
    examples: [
      "Support employee resolving order questions with Shopify",
      "Success employee flagging at-risk renewals every Monday",
      "Custom employee processing refunds with manager approval",
      "Receptionist booking appointments over the phone",
    ],
    faq: [
      [
        "What is an AI employee?",
        "An AI employee is an AI agent with a defined job, permissions and tools. It can answer customers, update systems and complete tasks on a trigger, with humans approving anything sensitive.",
      ],
      [
        "Are AI employees safe to give access to my apps?",
        "Each employee only gets the apps and actions you allow, with spend limits and confidence thresholds. Sensitive actions wait for approval and everything is logged.",
      ],
      ["How are AI employees priced?", pricingAnswer],
    ],
    keywords: [
      "AI employees",
      "AI workforce",
      "AI agents for business",
      "AI workers",
    ],
    related: [
      "ai-customer-service-agent",
      "ai-sales-agent",
      "customer-service-automation",
    ],
  },
  {
    slug: "shared-inbox",
    name: "Shared inbox",
    title: "Shared Inbox for Customer Support — Chat, Email & Calls | ResolveX",
    description:
      "One shared inbox for website chat, email and phone conversations, with AI drafts, assignments and internal notes. Free collaborators. $15 per agent seat.",
    eyebrow: "Shared inbox",
    h1: "One shared inbox",
    h1Accent: "for every customer conversation.",
    intro:
      "Chats, emails, calls and messages from every channel arrive in one place, with the customer’s full history beside them. AI resolves what it can and drafts the rest.",
    benefits: [
      [
        "Every channel, one thread",
        "See a customer’s chats, emails and call transcripts together, so context never gets lost between tools.",
      ],
      [
        "AI drafts and summaries",
        "Arlo summarises long threads and drafts replies from your knowledge for your team to send or edit.",
      ],
      [
        "Assignments and notes",
        "Assign conversations, leave internal notes, mention teammates and track what’s waiting on whom.",
      ],
      [
        "Free collaborators",
        "Only full agents need a seat. Teammates who review or add context join for free.",
      ],
    ],
    steps: [
      "Connect your support email and install the messenger.",
      "Connect a phone number if you take calls.",
      "Invite agents and free collaborators.",
      "Let Arlo resolve routine conversations and draft the rest.",
    ],
    examples: [
      "Support email and website chat handled together",
      "Call transcripts attached to the right customer",
      "Escalations from AI with a ready summary",
      "Engineering pulled in with an internal note",
    ],
    faq: [
      [
        "What is a shared inbox?",
        "A shared inbox lets a team handle customer conversations from one place, with assignment, notes and history, instead of forwarding emails between personal inboxes.",
      ],
      ["How much does the shared inbox cost?", pricingAnswer],
      [
        "Can I connect Gmail or Outlook?",
        "Yes. Connect Gmail or Microsoft Outlook to bring support email into the inbox.",
      ],
    ],
    keywords: [
      "shared inbox",
      "shared inbox for customer support",
      "team inbox",
      "omnichannel inbox",
    ],
    related: [
      "live-chat-software",
      "ai-customer-service-agent",
      "help-center-software",
    ],
  },
  {
    slug: "help-center-software",
    name: "Help center",
    title: "Help Center & Knowledge Base Software on Your Domain | ResolveX",
    description:
      "Publish a fast, searchable help center on your own domain. Import from your website or PDFs, approve articles, and let AI answer from the same knowledge. Included in every seat.",
    eyebrow: "Help center software",
    h1: "A help center on your domain",
    h1Accent: "that your AI already knows.",
    intro:
      "Turn your website, documents and best replies into a public knowledge base on help.yourcompany.com — the same approved knowledge Arlo uses to answer in chat, email and voice.",
    benefits: [
      [
        "Import in minutes",
        "Crawl your existing site or upload PDFs. Review imported articles before they go live.",
      ],
      [
        "Your custom domain",
        "Publish on your own subdomain with automatic HTTPS. No higher tier required.",
      ],
      [
        "One source of truth",
        "Articles power the help center, the chatbot, voice and phone answers, so an update fixes every channel at once.",
      ],
      [
        "Find the gaps",
        "See which questions customers ask that your knowledge doesn’t answer yet, and fill them.",
      ],
    ],
    steps: [
      "Import your website or upload documents.",
      "Review, edit and approve articles.",
      "Connect your custom domain.",
      "Publish — Arlo starts answering from the same articles.",
    ],
    examples: [
      "Self-serve setup guides for SaaS customers",
      "Shipping and returns policies for online stores",
      "Internal-facing procedures for support teams",
      "Linked articles inside AI answers",
    ],
    faq: [
      [
        "Can I host the help center on my own domain?",
        "Yes. Add a subdomain like help.yourcompany.com, follow the DNS step, and ResolveX serves the help center with HTTPS.",
      ],
      [
        "Is the knowledge base included in the price?",
        "Yes. The help center is included in every $15 agent seat — there’s no separate knowledge base product.",
      ],
      [
        "Can I import from Zendesk, Intercom or Freshdesk?",
        "You can import by crawling your existing public help center or uploading exported documents, then reviewing articles before publishing.",
      ],
    ],
    keywords: [
      "help center software",
      "knowledge base software",
      "customer self-service portal",
      "FAQ software",
    ],
    related: [
      "ai-chatbot-for-website",
      "shared-inbox",
      "ai-customer-service-agent",
    ],
  },
  {
    slug: "sales-crm",
    name: "Sales CRM",
    title: "Sales CRM With Built-In Support and AI Follow-Up | ResolveX",
    description:
      "A sales CRM with pipeline, lead scoring, sequences and territories — on the same contact record as support conversations. AI Sales employee included. $15 per seat.",
    eyebrow: "Sales CRM",
    h1: "A sales CRM",
    h1Accent: "that sees every conversation.",
    intro:
      "Most CRMs only see what sales types in. ResolveX puts pipeline, scoring and sequences on the same record as every chat, email and call — and lets an AI employee do the follow-up.",
    benefits: [
      [
        "Pipeline and deals",
        "Track deals through stages, forecast and see what’s stuck, with leads created automatically from conversations.",
      ],
      [
        "Lead scoring with reasons",
        "Scores come with the signals behind them, so reps trust them and act on them.",
      ],
      [
        "Sequences and territories",
        "Automate follow-up sequences and route leads by territory or owner.",
      ],
      [
        "Support context on every deal",
        "See open tickets, recent chats and call notes before you pick up the phone.",
      ],
    ],
    steps: [
      "Import contacts or let them arrive from chat and forms.",
      "Set your pipeline stages and scoring signals.",
      "Turn on Arlo Sales for follow-up.",
      "Work your highest-scoring deals first.",
    ],
    examples: [
      "Chat leads becoming qualified deals automatically",
      "Meeting notes from Zoom, Meet or Teams turned into tasks",
      "Renewal risk flagged from support activity",
      "Sequences paused when a customer replies",
    ],
    faq: [
      [
        "Is the CRM really included?",
        "Yes. The sales CRM is part of every ResolveX seat, alongside the inbox, help center and AI employees.",
      ],
      [
        "Can I keep HubSpot or Salesforce?",
        "Yes. ResolveX integrates with HubSpot, Salesforce, Pipedrive and Zoho CRM, so you can keep your system of record.",
      ],
      ["How much does it cost?", pricingAnswer],
    ],
    keywords: [
      "sales CRM",
      "CRM with help desk",
      "CRM for small business",
      "AI CRM",
    ],
    related: ["ai-sales-agent", "shared-inbox", "ai-employees"],
  },
  {
    slug: "customer-service-automation",
    name: "Customer service automation",
    title:
      "Customer Service Automation With Approvals and Audit Logs | ResolveX",
    description:
      "Automate customer service safely: AI resolutions, workflows triggered by events, approval rules for refunds and risky actions, and a full audit log. Start free.",
    eyebrow: "Customer service automation",
    h1: "Automate customer service",
    h1Accent: "without losing control.",
    intro:
      "ResolveX automates the repetitive work — answers, lookups, updates and follow-ups — while keeping people in charge of money, access and exceptions.",
    benefits: [
      [
        "Automate the frequent, low-risk work",
        "Order status, plan details, setup steps and classification are resolved automatically with cited answers.",
      ],
      [
        "Event-driven workflows",
        "Trigger AI employees from webhooks, schedules or channels — for example, every new refund request.",
      ],
      [
        "Approvals where it matters",
        "Refunds above a limit, bulk sends and account changes wait for a person, in Slack or in the app.",
      ],
      [
        "Measure real outcomes",
        "Track resolution rate, handoffs and cost per resolved conversation — not message volume.",
      ],
    ],
    steps: [
      "List your top repeat requests.",
      "Approve the knowledge and tools needed for each.",
      "Set approval thresholds for anything risky.",
      "Review automated outcomes weekly and improve the source, not the prompt.",
    ],
    examples: [
      "Refunds under $50 issued automatically, larger ones approved",
      "Tickets tagged and routed by intent",
      "Weekly churn-risk reports sent to Slack",
      "Missing details collected before a human joins",
    ],
    faq: [
      [
        "What customer service tasks should be automated?",
        "Start with frequent questions that have one approved answer and reversible actions. Keep refund exceptions, disputes, security issues and emotional complaints with people.",
      ],
      [
        "How do approvals work?",
        "You set thresholds — for example, refunds over $50. When an AI employee reaches one, it pauses and asks a person to approve in Slack or the app.",
      ],
      ["How is automation priced?", pricingAnswer],
    ],
    keywords: [
      "customer service automation",
      "customer support automation",
      "helpdesk automation",
      "support workflow automation",
    ],
    related: ["ai-employees", "ai-customer-service-agent", "shared-inbox"],
  },
  {
    slug: "live-chat-software",
    name: "Live chat software",
    title: "Live Chat Software With an AI Agent Built In | ResolveX",
    description:
      "Live chat for your website with an AI agent that answers first and a human team that takes over seamlessly. Voice, lead capture and shared inbox included. $15 per agent.",
    eyebrow: "Live chat software",
    h1: "Live chat software",
    h1Accent: "with AI that answers first.",
    intro:
      "Give every visitor an instant reply. Arlo answers in seconds, your team takes over whenever they want, and every chat lives in the same inbox as email and calls.",
    benefits: [
      [
        "Instant first response",
        "AI replies in seconds around the clock, so no visitor waits for an agent to come online.",
      ],
      [
        "Seamless takeover",
        "Agents see the AI conversation in real time and can step in with one click.",
      ],
      [
        "Lead capture built in",
        "Buying signals become CRM contacts and deals without extra tools.",
      ],
      [
        "Lightweight widget",
        "One script tag, brand colours, and controls for when the messenger appears.",
      ],
    ],
    steps: [
      "Install the messenger.",
      "Add knowledge so Arlo can answer.",
      "Invite your agents.",
      "Set business hours and handoff rules.",
    ],
    examples: [
      "Pre-sales questions answered instantly",
      "Agents handling only the chats that need them",
      "Offline chats followed up by email",
      "Visitors switching to voice on paid plans",
    ],
    faq: [
      [
        "What’s the difference between live chat and an AI chatbot?",
        "Live chat connects visitors to people; an AI chatbot answers automatically. ResolveX does both in one messenger — AI first, people whenever needed.",
      ],
      ["How much does live chat cost?", pricingAnswer],
      [
        "Does it work on WordPress and Shopify?",
        "Yes. The install page has steps for WordPress, Shopify, Webflow, Wix, Squarespace and custom sites.",
      ],
    ],
    keywords: [
      "live chat software",
      "live chat for website",
      "AI live chat",
      "website chat software",
    ],
    related: [
      "ai-chatbot-for-website",
      "shared-inbox",
      "ai-voice-agent-for-website",
    ],
  },
];

export function getFeature(slug: string) {
  return features.find((item) => item.slug === slug);
}
