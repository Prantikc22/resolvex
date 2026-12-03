import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { AuthAside } from "@/components/app/AuthAside";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-clarity-mask="true" className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-6 md:px-12">
        <Link href="/" aria-label="ResolveX home">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</div>
        <p className="text-[12px] text-muted">
          By continuing you agree to the <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </div>
      <AuthAside />
    </div>
  );
}
