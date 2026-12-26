"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, AudioLines, BookOpen, CalendarCheck2, ChevronDown, CircleDot, ClipboardPaste, Laptop, Menu, MessageSquare, Plug, Send, Smartphone, Waypoints, Wrench, X } from "lucide-react";
import { InboxCloserIcon } from "@/components/brand/InboxCloserIcon";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { competitors } from "@/lib/compare";
import { roles } from "@/lib/roles";
import { cn } from "@/lib/utils";

type MenuId = "product" | "compare" | "company";

const PRODUCT = [
  { href: "/features/ai-dictation", icon: AudioLines, title: "Dictation", body: "Talk in any app. Polished text appears at your cursor." },
  { href: "/features/meeting-notes", icon: CircleDot, title: "Meetings", body: "Zoom, Meet, Teams — recorded on your device. No bot." },
  { href: "/features/ai-memory", icon: BookOpen, title: "Memory", body: "Ask anything you've heard or said. Answers cite the source." },
  { href: "/features/ai-work-assistant", icon: MessageSquare, title: "Ask about your screen", body: "Help with the email, doc or error in front of you." },
  { href: "/features/follow-ups", icon: Send, title: "Follow-ups", body: "Emails, reminders and invites — done after one approval." },
  { href: "/features/smart-paste", icon: ClipboardPaste, title: "Smart Paste", body: "Copy once, paste it the way the next app wants it." },
  { href: "/inbox-closer", icon: InboxCloserIcon, art: true, title: "Inbox Closer", body: "Finds every reply you forgot, and writes it. New." },
  { href: "/booked", icon: CalendarCheck2, title: "Booked", body: "Your free slots, one link, invites sent. New." },
  { href: "/linked", icon: Waypoints, title: "Linked", body: "Your memory in Claude, Cursor and Zapier. New." },
];

const APPS = [
  { href: "/download#mac", icon: Laptop, title: "Mac app" },
  { href: "/download#windows", icon: Laptop, title: "Windows app" },
  { href: "/download#iphone", icon: Smartphone, title: "iPhone & Android apps" },
  { href: "/integrations", icon: Plug, title: "Integrations" },
  { href: "/dictation", icon: AudioLines, title: "Works in every app" },
  { href: "/guides", icon: BookOpen, title: "Guides" },
  { href: "/tools", icon: Wrench, title: "Free tools" },
];

const COMPANY = [
  { href: "https://resolutexhq.com", title: "Resolutex", body: "The company behind ResolveX." },
  { href: "/security", title: "Privacy & security", body: "What runs where, and the controls you have." },
  { href: "/open-source", title: "Open source", body: "The whole app on GitHub. Self-host it free." },
  { href: "/tools", title: "Free tools", body: "Typing test, meeting cost, converters — free." },
  { href: "mailto:hello@resolutex.com", title: "Contact", body: "hello@resolutex.com" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<MenuId | null>(null);
  const [mobile, setMobile] = useState(false);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setOpen(null);
      setMobile(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [pathname]);

  const enter = (id: MenuId) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(id);
  };
  const leave = () => {
    closeTimer.current = window.setTimeout(() => setOpen(null), 140);
  };

  const trigger = (id: MenuId, label: string) => (
    <button
      onMouseEnter={() => enter(id)}
      onFocus={() => enter(id)}
      onClick={() => setOpen(open === id ? null : id)}
      aria-expanded={open === id}
      className={cn("relative flex items-center gap-1 rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors", open === id ? "text-signal-ink" : "text-ink hover:text-signal-ink")}
    >
      {open === id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-paper-2" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
      <span className="relative">{label}</span>
      <ChevronDown className={cn("relative size-3.5 transition-transform duration-300", open === id && "rotate-180")} />
    </button>
  );

  const plain = (href: string, label: string) => (
    <Link href={href} onMouseEnter={() => setOpen(null)} className="rounded-full px-3.5 py-2 text-[14.5px] font-medium text-ink transition-colors hover:text-signal-ink">
      {label}
    </Link>
  );

  return (
    <header className={cn("sticky top-0 z-50 transition-colors duration-300", scrolled || open || mobile ? "border-b border-line bg-paper/95 backdrop-blur-md" : "border-b border-transparent")} onMouseLeave={leave}>
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 md:px-8">
        <Link href="/" className="shrink-0" onMouseEnter={() => setOpen(null)}>
          <Logo />
        </Link>
        <nav className="hidden items-center lg:flex" aria-label="Primary">
          {trigger("product", "Product")}
          {trigger("compare", "Compare")}
          {plain("/pricing", "Pricing")}
          {plain("/security", "Security")}
          {trigger("company", "Company")}
        </nav>
        <div className="hidden items-center gap-2 whitespace-nowrap lg:flex" onMouseEnter={() => setOpen(null)}>
          <Link href="/login" className="rounded-full px-3 py-2 text-[14.5px] text-ink-2 hover:text-ink">Sign in</Link>
          <Link href="/signup" className="group inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-[14.5px] font-medium text-paper transition-transform hover:-translate-y-px">
            Start free <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <button className="grid size-10 place-items-center rounded-full lg:hidden" onClick={() => setMobile((v) => !v)} aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile}>
          {mobile ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => open && enter(open)}
            className="absolute inset-x-0 top-full hidden border-b border-line bg-paper shadow-[0_40px_60px_-40px_rgba(11,18,32,0.35)] lg:block"
          >
            <div className="mx-auto max-w-[1240px] px-8 py-8">
              <AnimatePresence mode="wait">
                <motion.div key={open} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.2 }}>
                  {open === "product" && <ProductPanel />}
                  {open === "compare" && <ComparePanel />}
                  {open === "company" && <CompanyPanel />}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobile && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden border-t border-line lg:hidden">
            <MobileMenu />
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function MobileMenu() {
  const [section, setSection] = useState<MenuId | null>(null);
  const groups: { id: MenuId; label: string; links: { href: string; title: string; icon?: ComponentType<{ className?: string }> }[] }[] = [
    { id: "product", label: "Product", links: [...PRODUCT, ...APPS.filter((a) => !a.href.startsWith("/download"))] },
    { id: "compare", label: "Compare", links: [...competitors.map((c) => ({ href: `/compare/${c.slug}`, title: `vs ${c.name}` })), { href: "/compare", title: "All comparisons" }, { href: "/alternatives", title: "Alternatives" }] },
    { id: "company", label: "Company", links: COMPANY },
  ];
  const row = "flex w-full items-center justify-between border-b border-line-2 py-3.5 text-[16px]";
  const group = (g: (typeof groups)[number]) => (
    <div key={g.id}>
      <button className={row} onClick={() => setSection(section === g.id ? null : g.id)} aria-expanded={section === g.id}>
        {g.label}
        <ChevronDown className={cn("size-4 text-muted transition-transform duration-300", section === g.id && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {section === g.id && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
            {g.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} className="flex items-center gap-3 py-2.5 pl-1 text-[15px] text-ink-2">
                  {l.icon ? <l.icon className="size-4 text-muted" /> : <span className="size-4" />} {l.title}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
  return (
    <div className="max-h-[calc(100dvh-76px)] overflow-y-auto px-5 pt-1 pb-5">
      {group(groups[0])}
      {group(groups[1])}
      <Link href="/pricing" className={row}>Pricing</Link>
      <Link href="/security" className={row}>Security</Link>
      <Link href="/download" className={row}>Download</Link>
      {group(groups[2])}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Link href="/login" className="rounded-full border border-line py-3 text-center">Sign in</Link>
        <Link href="/signup" className="rounded-full bg-ink py-3 text-center text-paper">Start free</Link>
      </div>
    </div>
  );
}

function ProductPanel() {
  const [hover, setHover] = useState(0);
  return (
    <div className="grid grid-cols-[1.55fr_0.8fr_1fr] gap-10">
      <div>
        <p className="label mb-3">One app. Every call, email and promise, handled.</p>
        <div className="grid grid-cols-2 gap-1">
          {PRODUCT.map((p, i) => (
            <Link key={p.href} href={p.href} onMouseEnter={() => setHover(i)} className="group relative flex gap-3 rounded-2xl p-3.5">
              {hover === i && <motion.span layoutId="mega-hover" className="absolute inset-0 rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-line)]" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              {"art" in p ? <p.icon className="relative size-9" /> : <span className={cn("relative grid size-9 shrink-0 place-items-center rounded-xl transition-colors", hover === i ? "bg-ink text-paper" : "bg-paper-2 text-ink")}>
                <p.icon className="size-[18px]" strokeWidth={1.8} />
              </span>}
              <span className="relative">
                <span className="block text-[15px] font-medium">{p.title}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted">{p.body}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
      <div>
        <p className="label mb-3">Apps & connections</p>
        <ul className="space-y-0.5">
          {APPS.map((a) => (
            <li key={a.href}>
              <Link href={a.href} className="group flex items-center gap-3 rounded-xl px-2 py-2.5 text-[14.5px] transition-colors hover:bg-card">
                <a.icon className="size-4 text-muted transition-colors group-hover:text-ink" strokeWidth={1.8} /> {a.title}
              </Link>
            </li>
          ))}
        </ul>
        <p className="label mt-6 mb-2">Made for</p>
        <div className="flex flex-wrap gap-1.5">
          {roles.map((r) => (
            <Link key={r.slug} href={`/for/${r.slug}`} className="rounded-full border border-line px-2.5 py-1 text-[12.5px] text-ink-2 transition-colors hover:border-ink hover:text-ink">
              {r.name.split(" ")[0]}
            </Link>
          ))}
        </div>
      </div>
      <Link href="/features/meeting-notes" className="surface-forest group relative flex flex-col justify-between overflow-hidden rounded-[22px] p-6 text-paper">
        {/* mini live call: two tiles and the private "you could say" card */}
        <div className="relative">
          <div className="flex items-center justify-between text-[11.5px] text-[#9aa7bd]">
            <span className="flex items-center gap-1.5"><span className="size-1.5 animate-pulse rounded-full bg-[#5aa2ff]" /> Recording on your Mac</span>
            <LogoMark className="size-5" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {["P", "Y"].map((n, i) => (
              <div key={n} className={`grid aspect-[4/3] place-items-center rounded-xl bg-white/[0.06] ${i === 0 ? "ring-1 ring-[#5aa2ff]/70" : ""}`}>
                <span className="grid size-9 place-items-center rounded-full bg-white/10 text-[13px] font-medium">{n}</span>
              </div>
            ))}
          </div>
          <div className="relative -mt-5 ml-auto w-[88%] rounded-xl bg-white p-3 text-ink shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)] transition-transform duration-500 group-hover:-translate-y-1">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold"><LogoMark className="size-3.5" /> You could say</p>
            <p className="mt-1 text-[12.5px] leading-snug">Launch moves to Friday — design needs one more day.</p>
            <p className="mt-1 text-[10.5px] text-muted">From: Kickoff call · Tue 14:32</p>
          </div>
        </div>
        <div className="mt-5">
          <p className="text-[13px] text-[#9aa7bd]">New</p>
          <p className="mt-1 text-[22px] leading-tight font-semibold tracking-[-0.03em]">Works with every Zoom, Meet and Teams call.</p>
          <p className="mt-2 text-[13.5px] text-[#9aa7bd]">No bot joins. It offers to record when a call starts — and helps you live.</p>
          <div className="mt-4 flex items-center gap-3">
            {["zoom", "googlemeet", "microsoft_teams"].map((s) => (
              <Image key={s} src={`/logos/${s}.svg`} alt="" width={22} height={22} />
            ))}
            <ArrowUpRight className="ml-auto size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
        </div>
      </Link>
    </div>
  );
}

function ComparePanel() {
  return (
    <div className="grid grid-cols-[1fr_2fr] gap-10">
      <div>
        <p className="text-[24px] leading-tight font-semibold tracking-[-0.03em]">Replacing four apps with one?</p>
        <p className="mt-2 text-[14px] text-muted">Fair, side-by-side comparisons — what each tool is great at, and when ResolveX is the better fit.</p>
        <Link href="/compare" className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13.5px] text-paper">All comparisons <ArrowRight className="size-3.5" /></Link>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {competitors.map((c) => (
          <Link key={c.slug} href={`/compare/${c.slug}`} className="group rounded-xl px-3 py-2.5 transition-colors hover:bg-card">
            <span className="block text-[14.5px] font-medium">vs {c.name}</span>
            <span className="block text-[12.5px] text-muted">{c.category}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function CompanyPanel() {
  return (
    <div className="grid grid-cols-4 gap-2">
      {COMPANY.map((c) => (
        <Link key={c.href} href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} className="group rounded-2xl border border-transparent p-4 transition-colors hover:border-line hover:bg-card">
          <span className="flex items-center justify-between text-[15px] font-medium">{c.title} <ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" /></span>
          <span className="mt-1 block text-[13px] text-muted">{c.body}</span>
        </Link>
      ))}
    </div>
  );
}
