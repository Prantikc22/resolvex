import "server-only";

export type DodoEnvironment = "test_mode" | "live_mode";

export function dodoConfiguration() {
  const apiKey = process.env.DODO_PAYMENTS_API_KEY?.trim();
  const productId = process.env.DODO_PAYMENTS_PRO_PRODUCT_ID?.trim();
  const yearlyProductId = process.env.DODO_PAYMENTS_PRO_YEARLY_PRODUCT_ID?.trim();
  const lifetimeProductId = process.env.DODO_PAYMENTS_LIFETIME_PRODUCT_ID?.trim();
  const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY?.trim();
  const environment: DodoEnvironment =
    process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode";
  return {
    apiKey,
    productId,
    yearlyProductId,
    lifetimeProductId,
    webhookKey,
    environment,
    configured: Boolean(apiKey && productId),
  };
}
