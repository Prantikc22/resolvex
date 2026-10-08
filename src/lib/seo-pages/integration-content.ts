import type { IntegrationPage } from "./integrations";
import type { LandingContent } from "./types";

/** Turns an integration record into a full landing page. */
export function integrationContent(item: IntegrationPage): LandingContent {
  const { name } = item;
  return {
    slug: item.slug,
    name: `${name} integration`,
    title: `${name} AI Integration — AI Employees That Work in ${name} | ResolveX`,
    description: `Connect ${name} to ResolveX so AI employees can ${item.actions[0].toLowerCase()} and ${item.actions[1].toLowerCase()} — with approvals and an audit log. Included in every $15 seat; free 7-day trial.`,
    eyebrow: `${item.category} · ${name} integration`,
    h1: `ResolveX + ${name}`,
    h1Accent: `AI that works inside ${name}.`,
    intro: item.why,
    benefits: [
      [
        "Connect in one click",
        `Authorise ${name} with secure OAuth from the Integrations page. ResolveX never asks for your ${name} password.`,
      ],
      [
        "You choose what AI can do",
        `Pick the ${name} actions each AI employee may use. Anything sensitive can require approval first.`,
      ],
      [
        "Works on every channel",
        `The same ${name} actions are available whether the request came from chat, email, phone or a schedule.`,
      ],
      [
        "Every action logged",
        `Each ${name} action appears in the AI employee’s run history and the audit log.`,
      ],
    ],
    steps: [
      `Open Integrations in ResolveX and connect ${name}.`,
      "Assign the connection to the AI employees that need it.",
      "Set approval rules for sensitive actions.",
      "Test it in the live preview, then go live.",
    ],
    examples: item.actions,
    faq: [
      [
        `Does ResolveX integrate with ${name}?`,
        `Yes. ${name} is one of 40+ apps you can connect to ResolveX. AI employees can ${item.actions
          .slice(0, 2)
          .map((action) => action.toLowerCase())
          .join(" and ")}.`,
      ],
      [
        `Is the ${name} integration included in the price?`,
        "Yes. Integrations are included in every $15 agent seat. Usage is billed only as AI resolutions ($0.39 after 50 included each month).",
      ],
      [
        `Can I control what the AI does in ${name}?`,
        "Yes. You choose the allowed actions per AI employee, set spend limits and confidence thresholds, and require approval for anything sensitive.",
      ],
    ],
    keywords: [
      `${name} AI integration`,
      `${name} AI agent`,
      `${name} customer support integration`,
      `AI for ${name}`,
    ],
    related: [
      "ai-employees",
      "customer-service-automation",
      "ai-customer-service-agent",
    ],
  };
}
