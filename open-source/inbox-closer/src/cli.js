import { checkConfig } from "./config.js";
import { openLoops } from "./db.js";
import { scan } from "./scan.js";

const missing = checkConfig();
if (missing.length) {
  console.error(`Missing settings: ${missing.join(", ")}`);
  process.exit(1);
}

if (process.argv[2] === "scan") {
  const result = await scan();
  console.log(`Checked ${result.threads} threads, found ${result.found} open loops.\n`);
  for (const l of openLoops()) {
    console.log(`${l.direction === "you_owe" ? "YOU OWE " : "WAITING "} ${l.counterpart_name ?? l.counterpart_email ?? "Someone"}: ${l.reason ?? l.subject}`);
  }
} else {
  console.log("Usage: npm run scan");
}
