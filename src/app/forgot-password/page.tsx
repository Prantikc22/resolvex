import type { Metadata } from "next";
import { RecoveryPanel } from "@/components/auth/RecoveryPanel";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return <RecoveryPanel mode="request" />;
}
