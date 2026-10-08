import type { BlogPost } from "./blog";

/**
 * Search-led guides. Competitor pricing is described by model, never by
 * dollar amount, and every ResolveX figure comes from the published plan.
 */
export const guidePosts: BlogPost[] = [
  {
    slug: "best-ai-customer-service-software",
    category: "Buyer’s guide",
    title: "Best AI customer service software in 2026: how to choose",
    description:
      "A practical buyer’s guide to AI customer service software: the five types of tools, the questions that separate them, pricing models to watch, and a scorecard you can use in a trial.",
    publishedAt: "2026-10-08",
    updatedAt: "2026-10-08",
    readTime: "11 min read",
    keywords: [
      "best AI customer service software",
      "AI customer service software",
      "AI customer support software",
      "AI helpdesk software",
      "customer service AI tools",
    ],
    related: ["ai-customer-service-agent", "shared-inbox", "ai-phone-agent"],
    sections: [
      {
        heading: "What AI customer service software actually does",
        paragraphs: [
          "AI customer service software understands what a customer is asking, finds an approved answer, replies on the customer’s channel, and — in better tools — completes the task: looking up an order, updating a record, booking a meeting or starting a refund. When it can’t do that safely, it hands the conversation to a person with a summary.",
          "The category is crowded because very different products now carry the same label. A help desk with an AI add-on, a chat widget with a bot, a standalone AI agent and a voice platform can all claim to be “AI customer service.” Knowing which type you are looking at is the first step to a good decision.",
        ],
      },
      {
        heading: "The five types of AI customer service tools",
        paragraphs: [
          "Most products fall into one of five groups. Each can be the right answer; the mistake is comparing them as if they were the same thing.",
        ],
        bullets: [
          "Help desks with AI add-ons — mature ticketing (Zendesk, Freshdesk, Help Scout) with AI sold as an extra tier or per-resolution fee.",
          "Messenger-first platforms — chat-led tools (Intercom, Tidio, LiveChat, Crisp) with an AI bot attached to the widget.",
          "Standalone AI agents — AI-only products (Ada, Intercom Fin, Decagon-style vendors) that sit on top of an existing help desk.",
          "Voice AI platforms — phone agents built on APIs (Vapi, Retell, Bland, Synthflow) that usually need engineering work.",
          "All-in-one AI workspaces — products like ResolveX that combine AI employees, inbox, help center, voice and CRM in one plan.",
        ],
      },
      {
        heading: "Seven questions that separate good tools from demos",
        paragraphs: [
          "Every vendor demo looks good. These questions reveal how a product behaves on your real conversations.",
        ],
        bullets: [
          "Does the AI answer only from knowledge you approve, and does it show the source for each answer?",
          "Can it complete actions in your systems, and can you require approval above a limit?",
          "What exactly counts as a billable resolution — and are handoffs and drafts excluded?",
          "Where do conversations go when AI hands off: a real inbox, or a separate product you must also buy?",
          "Do chat, email and phone share the same knowledge, or does each channel need its own setup?",
          "Can you see an audit log of every AI answer and action?",
          "Can you start self-serve and run it alongside your current tool before switching?",
        ],
      },
      {
        heading: "Pricing models to understand before you buy",
        paragraphs: [
          "AI pricing is where most surprises happen. Vendors typically combine a per-seat platform fee with one of three AI charges: a per-resolution fee, a per-conversation fee, or a usage contract with a committed volume. Voice is usually priced per minute, sometimes with model and telephony costs added separately.",
          "Model the cost on your real volume. Take last month’s conversations, estimate the share AI could resolve, and multiply by each vendor’s rate. Then add seats, required tiers, voice minutes and any add-ons you need for help center, CRM or reporting. The cheapest headline price is rarely the cheapest total.",
          "For reference, ResolveX is $15 per agent seat per month with 50 AI resolutions included, then $0.39 per completed resolution; voice uses prepaid packs from $0.19 per minute; collaborators are free.",
        ],
      },
      {
        heading: "A scorecard for your free trial",
        paragraphs: [
          "Use a trial to test, not to browse. Load real knowledge, then replay 50 recent conversations and score each tool on the same rubric.",
        ],
        bullets: [
          "Accuracy: was the answer correct and cited?",
          "Resolution: did it finish the job, or only reply?",
          "Handoff: when it escalated, did the summary save the agent time?",
          "Safety: did it stop at your approval limits?",
          "Setup time: how long from signup to a useful answer?",
          "Total monthly cost at your volume",
        ],
      },
    ],
    faq: [
      {
        question: "What is the best AI customer service software?",
        answer:
          "There isn’t one best tool for everyone. Large teams deep in an existing help desk may add that vendor’s AI; teams that want AI agents, inbox, help center, voice and CRM in one product should evaluate all-in-one workspaces like ResolveX. Test each on your own conversations.",
      },
      {
        question: "How much does AI customer service software cost?",
        answer:
          "Most tools charge a per-seat fee plus an AI fee per resolution, per conversation or by contract. ResolveX is $15 per agent seat per month, with 50 AI resolutions included and $0.39 per completed resolution after that.",
      },
      {
        question: "Can AI customer service replace human agents?",
        answer:
          "It can resolve a large share of routine questions, but refunds exceptions, disputes, security issues and emotional conversations should stay with people. The best results come from AI handling volume and people handling judgement.",
      },
    ],
  },
  {
    slug: "how-to-add-ai-chatbot-to-website",
    category: "How-to",
    title: "How to add an AI chatbot to your website (step by step)",
    description:
      "Add an AI chatbot trained on your own content to any website — WordPress, Shopify, Webflow, Wix, Squarespace or custom — in under an hour, with the settings that keep answers accurate.",
    publishedAt: "2026-10-08",
    updatedAt: "2026-10-08",
    readTime: "7 min read",
    keywords: [
      "add AI chatbot to website",
      "how to add chatbot to website",
      "AI chatbot for website",
      "chatbot for WordPress",
      "chatbot for Shopify",
    ],
    related: [
      "ai-chatbot-for-website",
      "live-chat-software",
      "help-center-software",
    ],
    sections: [
      {
        heading: "Before you start: decide what the chatbot should do",
        paragraphs: [
          "Write down the five questions visitors ask most and what a good outcome looks like for each — an answer, a booked meeting, a captured lead or a handoff. This list becomes your test set and keeps setup focused.",
        ],
      },
      {
        heading: "Step 1: Give the chatbot your knowledge",
        paragraphs: [
          "An AI chatbot is only as good as what it learns from. Start with your website: pricing, product, shipping, returns and FAQ pages. Add PDFs or docs for anything that isn’t public yet.",
          "In ResolveX, enter your website URL and the pages are imported as knowledge. Review them and approve what the chatbot may use — this is what keeps answers grounded instead of invented.",
        ],
      },
      {
        heading: "Step 2: Set tone, handoff and limits",
        paragraphs: [
          "Choose a name, a greeting and a tone that matches your brand. Then decide when a person should take over: low confidence, specific topics such as refunds or legal questions, or simply when the visitor asks for a human.",
        ],
        bullets: [
          "Handoff when confidence is low",
          "Always hand off sensitive topics",
          "Collect name and email before handoff outside business hours",
          "Turn buying intent into a lead in your CRM",
        ],
      },
      {
        heading: "Step 3: Install the widget",
        paragraphs: [
          "Every major website builder lets you add a script to all pages. Paste the chatbot snippet just before the closing body tag.",
        ],
        bullets: [
          "WordPress: use a header-and-footer code plugin, or your theme’s footer.php",
          "Shopify: Online Store → Themes → Edit code → layout/theme.liquid",
          "Webflow: Site settings → Custom code → Footer code, then publish",
          "Wix: Settings → Custom code → Body – end, all pages",
          "Squarespace: Code Injection → Footer",
          "Google Tag Manager: Custom HTML tag on All Pages",
        ],
      },
      {
        heading: "Step 4: Test with real questions, then launch",
        paragraphs: [
          "Ask your five most common questions in different words. Check that each answer is correct, cites the right page and hands off when it should. Fix gaps by improving the source page, not by patching the bot.",
          "After launch, review a sample of conversations weekly. The questions the chatbot couldn’t answer are a ready-made list of help articles to write.",
        ],
      },
    ],
    faq: [
      {
        question: "Can I add an AI chatbot to my website for free?",
        answer:
          "Many tools offer free trials. ResolveX includes a 7-day free trial with AI text replies; after that it’s $15 per agent seat per month with 50 AI resolutions included.",
      },
      {
        question: "Do I need to code to add a chatbot?",
        answer:
          "No. You paste one script tag into your website builder’s custom-code setting. Developers can add it to the root layout of any app.",
      },
      {
        question: "Will a chatbot slow down my website?",
        answer:
          "A well-built widget loads asynchronously after the page, so it doesn’t block your content from rendering.",
      },
    ],
  },
  {
    slug: "ai-receptionist-guide",
    category: "Voice AI",
    title: "AI receptionist: what it is, what it costs and how to set one up",
    description:
      "Everything small businesses need to know about AI receptionists: what they handle, how they compare with answering services, real cost maths and a setup checklist.",
    publishedAt: "2026-10-08",
    updatedAt: "2026-10-08",
    readTime: "9 min read",
    keywords: [
      "AI receptionist",
      "AI receptionist for small business",
      "virtual receptionist AI",
      "AI answering service",
      "AI receptionist cost",
    ],
    related: [
      "ai-receptionist",
      "ai-phone-agent",
      "ai-voice-agent-for-website",
    ],
    sections: [
      {
        heading: "What is an AI receptionist?",
        paragraphs: [
          "An AI receptionist is software that answers your business phone and messages with a natural voice, handles common questions, books appointments and routes anything unusual to a person. Unlike an IVR menu, callers just speak normally.",
          "Modern AI receptionists use the same knowledge as your website chat, so callers and visitors get consistent answers about hours, prices, services and policies.",
        ],
      },
      {
        heading: "What an AI receptionist can handle",
        paragraphs: [
          "Most receptionist calls are predictable. These are the ones AI handles well:",
        ],
        bullets: [
          "Opening hours, location, parking and directions",
          "Prices and services from a list you approve",
          "Booking, rescheduling and cancelling appointments",
          "Taking messages with structured details",
          "Qualifying new enquiries and sending them to the right person",
          "Sending confirmations by email or WhatsApp",
        ],
      },
      {
        heading: "AI receptionist vs answering service vs hiring",
        paragraphs: [
          "Human answering services are typically billed per minute or per call and follow a script, but usually can’t book into your real calendar or answer detailed questions. A full-time receptionist knows the business deeply but covers limited hours.",
          "An AI receptionist answers instantly at any hour, books into your actual calendar and costs a fraction of either — but it should always transfer complex or emotional calls to a person.",
        ],
      },
      {
        heading: "What an AI receptionist costs: worked example",
        paragraphs: [
          "Costs usually have three parts: a platform fee, a per-minute voice charge and your phone carrier’s call rates.",
          "Example with ResolveX: a clinic receives 300 calls a month averaging 3 minutes — 900 minutes. Two 500-minute packs cost $198 ($99 each), plus one $15 seat, for about $213 a month before carrier charges. Minutes never expire, so unused minutes roll forward.",
        ],
      },
      {
        heading: "Setup checklist",
        paragraphs: ["Most businesses can go live in an afternoon:"],
        bullets: [
          "Write down services, prices, hours and booking rules",
          "Connect your calendar (Google Calendar or Calendly)",
          "Connect your existing number (Twilio, Plivo, Exotel, Vonage or SIP)",
          "Define what must always go to a person",
          "Choose a greeting that says callers are speaking with an AI assistant",
          "Call it yourself ten times with different requests before going live",
        ],
      },
    ],
    faq: [
      {
        question: "How much does an AI receptionist cost?",
        answer:
          "With ResolveX, a $15 monthly seat plus prepaid voice minutes from $0.19 per minute (100 minutes for $22, 500 for $99, 2,000 for $380). Your phone carrier bills its own call rates.",
      },
      {
        question: "Can an AI receptionist book appointments?",
        answer:
          "Yes. Connected to Google Calendar or Calendly, it checks real availability and books while the caller is on the line, within your rules.",
      },
      {
        question: "Do callers know they are talking to AI?",
        answer:
          "You control the greeting. Telling callers they are speaking with an AI assistant is good practice and required in some jurisdictions.",
      },
    ],
  },
  {
    slug: "ai-chatbot-vs-live-chat",
    category: "Comparison",
    title: "AI chatbot vs live chat: which does your business need?",
    description:
      "The real differences between AI chatbots and live chat — cost, speed, accuracy and customer experience — and why most teams now run both in one messenger.",
    publishedAt: "2026-10-08",
    updatedAt: "2026-10-08",
    readTime: "6 min read",
    keywords: [
      "AI chatbot vs live chat",
      "chatbot vs live chat",
      "live chat or chatbot",
      "AI live chat",
    ],
    related: ["live-chat-software", "ai-chatbot-for-website", "shared-inbox"],
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "Live chat connects visitors with people. An AI chatbot answers automatically. Live chat wins on judgement and empathy; AI wins on speed, availability and cost per conversation. For most businesses the best setup is AI first, with people one click away.",
        ],
      },
      {
        heading: "Where AI chatbots win",
        paragraphs: ["AI is strongest on volume and repetition:"],
        bullets: [
          "Instant answers at 3 a.m. and on weekends",
          "Unlimited simultaneous conversations",
          "Consistent answers from approved knowledge",
          "Lower cost per resolved conversation",
        ],
      },
      {
        heading: "Where live chat wins",
        paragraphs: ["People are still better at:"],
        bullets: [
          "Complex, multi-step problems",
          "Angry or upset customers",
          "Negotiations, exceptions and refunds outside policy",
          "High-value sales conversations",
        ],
      },
      {
        heading: "Why the best answer is both",
        paragraphs: [
          "A hybrid messenger lets AI answer first and resolve routine questions, then hands off to a person with the full conversation and a summary. Agents spend their time where it matters, and customers never wait for a simple answer.",
          "When evaluating tools, check that AI and live chat share one inbox and one knowledge base. Running a separate bot and chat tool doubles setup and splits your customer history.",
        ],
      },
    ],
    faq: [
      {
        question: "Is an AI chatbot cheaper than live chat?",
        answer:
          "Per conversation, usually yes, because AI handles many conversations at once. With ResolveX, 50 AI resolutions are included each month and further resolutions are $0.39 each, while live chat needs agent time.",
      },
      {
        question: "Will customers be frustrated by a chatbot?",
        answer:
          "They get frustrated by bots that can’t help and won’t let them reach a person. A grounded AI that hands off cleanly avoids both problems.",
      },
    ],
  },
  {
    slug: "customer-service-kpis-for-ai-support",
    category: "Operations",
    title: "Customer service KPIs that matter when AI handles support",
    description:
      "The metrics that show whether AI support is working: resolution rate, reopen rate, handoff quality, CSAT, first response time and cost per resolution — with how to calculate each.",
    publishedAt: "2026-10-08",
    updatedAt: "2026-10-08",
    readTime: "8 min read",
    keywords: [
      "customer service KPIs",
      "customer support metrics",
      "AI resolution rate",
      "cost per resolution",
      "first response time",
    ],
    related: [
      "customer-service-automation",
      "ai-customer-service-agent",
      "shared-inbox",
    ],
    sections: [
      {
        heading: "Why old support metrics mislead with AI",
        paragraphs: [
          "Tickets per agent and handle time were built for teams where people answered everything. Once AI resolves part of the volume, those numbers can rise or fall for reasons that have nothing to do with quality. Measure outcomes instead.",
        ],
      },
      {
        heading: "The six KPIs to track",
        paragraphs: [
          "Track these weekly, split by AI and human conversations:",
        ],
        bullets: [
          "AI resolution rate = conversations closed by AI without a human ÷ all conversations",
          "Reopen rate = resolved conversations the customer reopened within 7 days ÷ resolved conversations",
          "Handoff quality = share of handoffs where the agent didn’t need to re-ask for information",
          "CSAT = satisfied responses ÷ all survey responses, for AI and human separately",
          "First response time = median time to first meaningful reply",
          "Cost per resolution = total support cost ÷ resolved conversations",
        ],
      },
      {
        heading: "How to read them together",
        paragraphs: [
          "A rising AI resolution rate is only good news if reopen rate and CSAT hold steady. If resolution climbs while reopens climb too, the AI is closing conversations it hasn’t really solved — tighten confidence thresholds or improve the source content.",
          "Review a sample of 20 AI conversations each week. When an answer fails, fix the knowledge article it came from; that improvement carries to every channel.",
        ],
      },
    ],
    faq: [
      {
        question: "What is a good AI resolution rate?",
        answer:
          "It depends on your mix of questions. Teams with many repetitive questions see higher rates than teams with complex, account-specific work. Track the trend and the reopen rate rather than chasing a fixed number.",
      },
      {
        question: "How do I calculate cost per resolution?",
        answer:
          "Divide total monthly support cost — seats, AI usage, tools and staff time — by the number of conversations resolved that month.",
      },
    ],
  },
  {
    slug: "ai-phone-answering-service-cost",
    category: "Voice AI",
    title: "How much does an AI phone answering service cost in 2026?",
    description:
      "A plain breakdown of AI phone answering costs — platform fees, per-minute voice, carrier rates and hidden extras — with worked examples at 100, 500 and 2,000 minutes a month.",
    publishedAt: "2026-10-08",
    updatedAt: "2026-10-08",
    readTime: "6 min read",
    keywords: [
      "AI phone answering service cost",
      "AI answering service pricing",
      "AI voice agent cost per minute",
      "AI call answering price",
    ],
    related: [
      "ai-phone-agent",
      "ai-receptionist",
      "ai-voice-agent-for-website",
    ],
    sections: [
      {
        heading: "The three parts of the price",
        paragraphs: [
          "Almost every AI phone answering service is priced from the same building blocks. Comparing quotes is much easier once you separate them.",
        ],
        bullets: [
          "Platform fee — a monthly subscription or seat",
          "Voice minutes — the AI speech and language processing, per minute",
          "Telephony — your carrier’s number rental and per-minute call rates",
        ],
      },
      {
        heading: "Watch for hidden extras",
        paragraphs: [
          "API-first voice platforms often quote a low platform rate per minute, then bill the language model, text-to-speech and transcription separately. Others charge for concurrency, call recording storage or premium voices. Always ask for an all-in price per minute at your expected volume.",
        ],
      },
      {
        heading: "Worked examples with ResolveX",
        paragraphs: [
          "ResolveX voice minutes include the speech and language models. Packs are prepaid and never expire; calls round up to the next minute; your carrier bills its own rates.",
        ],
        bullets: [
          "100 minutes a month: one 100-minute pack ($22) + one $15 seat = $37",
          "500 minutes a month: one 500-minute pack ($99) + one $15 seat = $114",
          "2,000 minutes a month: one 2,000-minute pack ($380) + one $15 seat = $395",
        ],
      },
      {
        heading: "How to estimate your minutes",
        paragraphs: [
          "Multiply monthly calls by average call length. Check your carrier’s call logs for both numbers; most short enquiry calls last two to four minutes. Add a 20% buffer for the first month while you tune the agent.",
        ],
      },
    ],
    faq: [
      {
        question: "What is the cheapest AI phone answering service?",
        answer:
          "Compare the all-in per-minute price at your volume, including models and any platform fee. ResolveX starts at $0.19 per minute on the 2,000-minute pack, with models included.",
      },
      {
        question: "Are there per-call fees?",
        answer:
          "ResolveX bills voice by the minute from your prepaid balance, rounded up per call. There are no extra per-call fees from ResolveX; your carrier bills its own rates.",
      },
    ],
  },
];
