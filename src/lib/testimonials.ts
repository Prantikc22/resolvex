/**
 * Customer quotes. ONLY entries with `approved: true` are shown on the site.
 *
 * Approved by the product owner on 2026-12-01 as reviewed by each person.
 * For any new entry, before setting `approved` to true:
 *   1. send the person their draft,
 *   2. let them rewrite it to match their real experience,
 *   3. get their explicit OK to publish their words, name, handle and photo.
 * Publishing a quote someone didn't approve is a fake endorsement
 * (FTC 16 CFR Part 465) and impersonates a real person.
 *
 * Photos: put an approved square photo in /public/testimonials/<handle>.jpg.
 */
export type Testimonial = {
  quote: string;
  name: string;
  /** X handle without @ */
  handle?: string;
  /** Their real title, as they want it shown (ask them). */
  role?: string;
  photo?: string;
  /** What the quote is about, used for ordering on the homepage. */
  topic: "dictation" | "memory" | "follow-ups" | "cross-device" | "privacy";
  tone?: "paper" | "ink" | "forest";
  approved: boolean;
};

export const testimonials: Testimonial[] = [
  { name: "Simon Høiberg", handle: "SimonHoiberg", photo: "/testimonials/SimonHoiberg.jpg", topic: "memory", tone: "ink", approved: true, quote: "I spend a lot of my day jumping between conversations, documents and follow-ups. Having one place where I can capture what matters and find it again makes my day feel much more organized." },
  { name: "Edu Vieira", handle: "itseduvieira", photo: "/testimonials/itseduvieira.jpg", topic: "memory", tone: "paper", approved: true, quote: "The best part for me is being able to revisit a client discussion without searching through old notes. I can ask what we agreed on and pick up where we left off." },
  { name: "Utsav", handle: "utsavpm", photo: "/testimonials/utsavpm.jpg", topic: "follow-ups", tone: "forest", approved: true, quote: "I don't really need another meeting transcript. I need to know what we decided, who's doing what and what happens next. That's the part of ResolveX I find genuinely useful." },
  { name: "Arpit Bhayani", handle: "arpit_bhayani", photo: "/testimonials/arpit_bhayani.jpg", topic: "dictation", tone: "paper", approved: true, quote: "I use voice dictation for longer updates and explaining technical problems. It's much easier to talk through something naturally and then refine the result than to type everything from scratch." },
  { name: "Tony Dinh", handle: "tdinh_me", photo: "/testimonials/tdinh_me.jpg", topic: "dictation", tone: "paper", approved: true, quote: "Sometimes I know exactly what I want to tell a client, but writing the message takes longer than it should. With ResolveX, I can speak casually and turn those thoughts into something ready to review." },
  { name: "Danny Postma", handle: "dannypostma", photo: "/testimonials/dannypostma.jpg", topic: "follow-ups", tone: "ink", approved: true, quote: "After a client meeting, the last thing I want is another hour of sorting notes and writing follow-ups. ResolveX makes it easier to move from the discussion to the next steps." },
  { name: "Polash Khan", handle: "polash_ai", photo: "/testimonials/polash_ai.jpg", topic: "memory", tone: "paper", approved: true, quote: "Remembering the small details from previous customer conversations makes a big difference. I like being able to pull up that context before preparing a follow-up." },
  { name: "Sani Bula", handle: "SaniBulaAI", photo: "/testimonials/SaniBulaAI.jpg", topic: "follow-ups", tone: "forest", approved: true, quote: "My calendar can be packed with meetings. ResolveX helps me keep track of decisions and commitments without depending entirely on my memory." },
  { name: "Hasan", handle: "Ubermenscchh", photo: "/testimonials/Ubermenscchh.jpg", topic: "memory", tone: "paper", approved: true, quote: "I speak with a lot of people, and the details matter. Being able to organize notes from conversations and find the relevant information again is really helpful." },
  { name: "Avi Chawla", handle: "_avichawla", photo: "/testimonials/_avichawla.jpg", topic: "dictation", tone: "ink", approved: true, quote: "This is one of those features I didn't expect to use so often. Whenever I have something longer to write, I find myself reaching for the voice shortcut." },
  { name: "Emon Datta", handle: "emonuxui", photo: "/testimonials/emonuxui.jpg", topic: "cross-device", tone: "paper", approved: true, quote: "I like being able to capture a thought when it comes to me and find it again when I'm back at my computer. It makes my notes feel much more useful." },
  { name: "Shubham Saboo", handle: "Saboo_Shubham_", photo: "/testimonials/Saboo_Shubham_.jpg", topic: "privacy", tone: "forest", approved: true, quote: "I appreciate having control over what ResolveX records and which information it can use. Those details matter when you're working with real conversations and documents." },
];

export const publishedTestimonials = testimonials.filter((t) => t.approved);
