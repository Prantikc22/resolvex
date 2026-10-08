/** Content for a keyword landing page (feature, industry or integration). */
export type LandingContent = {
  slug: string;
  /** Short label used in menus, breadcrumbs and related links. */
  name: string;
  /** Full <title>, written for the search result. */
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  h1Accent: string;
  intro: string;
  benefits: Array<[title: string, copy: string]>;
  steps: string[];
  /** Concrete examples, shown as a checklist. */
  examples: string[];
  faq: Array<[question: string, answer: string]>;
  keywords: string[];
  /** Feature slugs to cross-link. */
  related?: string[];
};
