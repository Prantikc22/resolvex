import DodoPayments from "dodopayments";

/**
 * Idempotently creates the ResolveX products in Dodo Payments and prints the
 * env vars to set: Pro monthly ($19), Pro yearly ($180) and the one-time,
 * capped Founding Lifetime ($249). Safe to re-run.
 */
async function main() {
  const apiKey = process.env.DODO_PAYMENTS_API_KEY;
  if (!apiKey) throw new Error("Set DODO_PAYMENTS_API_KEY in .env.local first.");
  const environment = process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode";
  const dodo = new DodoPayments({ bearerToken: apiKey, environment });

  const existing = new Map<string, string>();
  for await (const product of dodo.products.list({})) if (product.name) existing.set(product.name, product.product_id);

  const description = "Voice dictation, AI memory, meeting notes, live meeting help, screen assistance and approved follow-up actions.";
  const ensure = async (name: string, create: () => Promise<{ product_id: string }>) => existing.get(name) ?? (await create()).product_id;

  const monthly = await ensure("ResolveX Pro", () =>
    dodo.products.create({
      name: "ResolveX Pro",
      description: `${description} 600 cloud voice minutes per month.`,
      tax_category: "saas",
      price: { type: "recurring_price", currency: "USD", price: 1900, discount: 0, purchasing_power_parity: false, payment_frequency_count: 1, payment_frequency_interval: "Month", subscription_period_count: 10, subscription_period_interval: "Year", trial_period_days: 0 },
    }),
  );
  const yearly = await ensure("ResolveX Pro (yearly)", () =>
    dodo.products.create({
      name: "ResolveX Pro (yearly)",
      description: `${description} Billed yearly. 600 cloud voice minutes per month.`,
      tax_category: "saas",
      price: { type: "recurring_price", currency: "USD", price: 18000, discount: 0, purchasing_power_parity: false, payment_frequency_count: 1, payment_frequency_interval: "Year", subscription_period_count: 10, subscription_period_interval: "Year", trial_period_days: 0 },
    }),
  );
  const lifetime = await ensure("ResolveX Founding Lifetime", () =>
    dodo.products.create({
      name: "ResolveX Founding Lifetime",
      description: `${description} One-time purchase, limited to 500 founding members, with monthly fair-use cloud allowances.`,
      tax_category: "saas",
      price: { type: "one_time_price", currency: "USD", price: 24900, discount: 0, purchasing_power_parity: false },
    }),
  );
  console.log(`Products ready (${environment}). Add to .env.local:\n`);
  console.log(`DODO_PAYMENTS_PRO_PRODUCT_ID=${monthly}`);
  console.log(`DODO_PAYMENTS_PRO_YEARLY_PRODUCT_ID=${yearly}`);
  console.log(`DODO_PAYMENTS_LIFETIME_PRODUCT_ID=${lifetime}`);
  console.log("LIFETIME_SEAT_CAP=500");
  console.log("\nWebhook: https://<your-domain>/api/billing/webhook — events subscription.*, payment.succeeded, payment.failed, refund.succeeded");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
