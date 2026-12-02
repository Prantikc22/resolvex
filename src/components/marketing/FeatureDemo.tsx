"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { ActDemo } from "@/components/marketing/demos/ActDemo";
import { AssistDemo } from "@/components/marketing/demos/AssistDemo";
import { DictationDemo } from "@/components/marketing/demos/DictationDemo";
import { MemoryDemo } from "@/components/marketing/demos/MemoryDemo";
import { SmartPasteDemo } from "@/components/marketing/SmartPasteDemo";
import type { Feature } from "@/lib/features";

export function FeatureDemo({ demo }: { demo: Feature["demo"] }) {
  const [active, setActive] = useState(false);
  return (
    <motion.div onViewportEnter={() => setActive(true)} viewport={{ once: true, margin: "-20%" }}>
      {demo === "dictation" && <DictationDemo />}
      {(demo === "memory" || demo === "record") && <MemoryDemo active={active} />}
      {demo === "assist" && <div className="h-[460px]"><AssistDemo active={active} /></div>}
      {demo === "act" && <div className="mx-auto max-w-2xl"><ActDemo active={active} /></div>}
      {demo === "paste" && <SmartPasteDemo />}
    </motion.div>
  );
}
