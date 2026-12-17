import type { ContactField, ContactFormContent, ContactTopic } from "./content";
import { disposableDomains } from "./disposable-domains";

const CONTACT_TOPICS: ReadonlySet<string> = new Set(["role", "collaboration", "other"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IPV4_PATTERN = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;
const DNS_TIMEOUT_MS = 3000;
const TURNSTILE_TIMEOUT_MS = 8000;
const DNS_TYPE = { A: 1, MX: 15, AAAA: 28 } as const;

type ContactSubmission = {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
};

type ValidationResult =
  | { success: true; data: ContactSubmission }
  | { success: false; fieldErrors: Partial<Record<ContactField, string>> };

// "nodata" is a NOERROR answer with no matching records (Node's ENODATA),
// "nxdomain" is a missing domain (ENOTFOUND). Anything else is "error".
type DnsAnswer =
  | { kind: "records"; data: string[] }
  | { kind: "nodata" }
  | { kind: "nxdomain" }
  | { kind: "error" };

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function isContactTopic(value: string): value is ContactTopic {
  return CONTACT_TOPICS.has(value);
}

function isIp(value: string) {
  if (IPV4_PATTERN.test(value)) return true;
  if (!value.includes(":") || !/^[0-9a-f:.]+$/i.test(value)) return false;
  return URL.canParse(`http://[${value}]/`);
}

export function validateContactSubmission(
  formData: FormData,
  errors: ContactFormContent["fieldErrors"],
): ValidationResult {
  const name = formString(formData, "name")
    .replace(/[\r\n]+/g, " ")
    .trim();
  const email = formString(formData, "email").trim();
  const topicValue = formString(formData, "topic")
    .replace(/[\r\n]+/g, "")
    .trim();
  const message = formString(formData, "message").trim();
  const fieldErrors: Partial<Record<ContactField, string>> = {};

  if (name.length < 1 || name.length > 100) fieldErrors.name = errors.name;
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) fieldErrors.email = errors.email;
  if (!isContactTopic(topicValue)) fieldErrors.topic = errors.topic;
  if (message.length < 10 || message.length > 5000) fieldErrors.message = errors.message;

  if (Object.keys(fieldErrors).length > 0 || !isContactTopic(topicValue)) {
    return { success: false, fieldErrors };
  }

  return {
    success: true,
    data: { name, email, topic: topicValue, message },
  };
}

export function getEmailDomain(email: string) {
  return email.slice(email.lastIndexOf("@") + 1).toLowerCase();
}

export function isDisposableEmailDomain(domain: string) {
  const labels = domain.toLowerCase().split(".");

  return labels.some((_, index) => disposableDomains.has(labels.slice(index).join(".")));
}

export function getClientIp(requestHeaders: Headers) {
  const cloudflareIp = requestHeaders.get("cf-connecting-ip")?.trim();
  if (cloudflareIp && isIp(cloudflareIp)) return cloudflareIp;

  const forwardedIp = requestHeaders.get("x-forwarded-for")?.split(",", 1)[0]?.trim();
  return forwardedIp && isIp(forwardedIp) ? forwardedIp : "unknown";
}

export async function verifyTurnstileToken(token: string, secret: string, remoteIp: string) {
  if (!token || token.length > 2048) return false;

  const body = new URLSearchParams({ secret, response: token });
  if (isIp(remoteIp)) body.set("remoteip", remoteIp);

  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    });

    if (!response.ok) return false;
    const result: unknown = await response.json();
    return (
      typeof result === "object" &&
      result !== null &&
      "success" in result &&
      result.success === true
    );
  } catch (error) {
    console.error(
      "Contact form Turnstile verification failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return false;
  }
}

async function queryDns(
  domain: string,
  type: keyof typeof DNS_TYPE,
  signal: AbortSignal,
): Promise<DnsAnswer> {
  try {
    const url = new URL("https://cloudflare-dns.com/dns-query");
    url.search = new URLSearchParams({ name: domain, type }).toString();
    const response = await fetch(url, { headers: { accept: "application/dns-json" }, signal });
    if (!response.ok) return { kind: "error" };

    const result: unknown = await response.json();
    if (typeof result !== "object" || result === null || !("Status" in result)) {
      return { kind: "error" };
    }
    if (result.Status === 3) return { kind: "nxdomain" };
    if (result.Status !== 0) return { kind: "error" };

    const answers = "Answer" in result && Array.isArray(result.Answer) ? result.Answer : [];
    const data = answers.flatMap((answer: unknown) =>
      typeof answer === "object" &&
      answer !== null &&
      "type" in answer &&
      answer.type === DNS_TYPE[type] &&
      "data" in answer &&
      typeof answer.data === "string"
        ? [answer.data]
        : [],
    );
    return data.length > 0 ? { kind: "records", data } : { kind: "nodata" };
  } catch {
    return { kind: "error" };
  }
}

function hasNullMx(records: string[]) {
  const exchange = records[0]?.trim().split(/\s+/)[1] ?? "";
  return records.length === 1 && (exchange === "" || exchange === ".");
}

// Unknown outcomes (timeouts, SERVFAIL, bad responses) count as deliverable, so a
// DNS hiccup never blocks a real visitor. Only a missing domain or a domain with
// no MX and no address records is rejected.
export async function hasDeliverableMailDomain(domain: string) {
  const signal = AbortSignal.timeout(DNS_TIMEOUT_MS);
  const mx = await queryDns(domain, "MX", signal);

  if (mx.kind === "records") return !hasNullMx(mx.data);
  if (mx.kind === "nxdomain") return false;
  if (mx.kind === "error") return true;

  const [ipv4, ipv6] = await Promise.all([
    queryDns(domain, "A", signal),
    queryDns(domain, "AAAA", signal),
  ]);
  const found = [ipv4, ipv6].some((answer) => answer.kind === "records");
  const missing = [ipv4, ipv6].every(
    (answer) => answer.kind === "nodata" || answer.kind === "nxdomain",
  );

  return found || !missing;
}
