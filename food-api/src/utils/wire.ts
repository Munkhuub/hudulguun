// Wire (wire.mn) payment API. Docs: https://docs.wire.mn/llms-full.txt
// Keys are live only (there is no test mode): never point local settings at the real API.

const TIMEOUT_MS = 12_000;

const apiKey = () => (process.env.WIRE_API_KEY || "").trim();
const apiBase = () => (process.env.WIRE_API_BASE || "https://api.wire.mn").replace(/\/+$/, "");

/** Online payment is offered only when the key is set in the environment. */
export const wireEnabled = () => apiKey() !== "";

export type PaymentIntent = {
  id: string;
  status: "new" | "requires_payment_method" | "requires_action" | "requires_capture" | "processing" | "succeeded" | "canceled";
  amount: number;
  currency: string;
  metadata?: Record<string, string>;
};

export class WireError extends Error {
  constructor(public code: string, public httpStatus: number, requestId = "") {
    super(`Wire ${httpStatus} ${code}${requestId ? ` (${requestId})` : ""}`);
  }
}

const request = async <T>(method: "GET" | "POST", path: string, idempotencyKey?: string, body?: unknown): Promise<T> => {
  const res = await fetch(`${apiBase()}/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      ...(method === "POST" ? { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey ?? "" } : {}),
    },
    body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data: any = await res.json().catch(() => null);
  if (!res.ok || !data) {
    throw new WireError(data?.error?.code ?? "invalid_response", res.status, data?.error?.request_id);
  }
  return data as T;
};

export const createPaymentIntent = (
  p: { amount: number; description: string; metadata: Record<string, string> },
  idempotencyKey: string
) => request<PaymentIntent>("POST", "/payment_intents", idempotencyKey, { ...p, currency: "MNT" });

export const getPaymentIntent = (id: string) =>
  request<PaymentIntent>("GET", `/payment_intents/${encodeURIComponent(id)}`);

export const cancelPaymentIntent = (id: string) =>
  request<PaymentIntent>("POST", `/payment_intents/${encodeURIComponent(id)}/cancel`, `${id}-cancel`);

/** Wire's hosted payment page (QR code and bank app links). */
export const createCheckoutSession = (p: { payment_intent: string; success_url: string; cancel_url: string }) =>
  request<{ id: string; url: string }>("POST", "/checkout/sessions", `${p.payment_intent}-checkout`, p);
