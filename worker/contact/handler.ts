import type { Env } from "../env";
import {
  getClientIp,
  getEmailDomain,
  hasDeliverableMailDomain,
  isDisposableEmailDomain,
  validateContactSubmission,
  verifyTurnstileToken,
} from "./checks";
import { contactFormContent, type ContactActionState } from "./content";

const MINIMUM_COMPLETION_MS = 3000;
const RESEND_TIMEOUT_MS = 10000;
const MAX_BODY_BYTES = 64 * 1024;

const formCopy = contactFormContent;

function respond(state: ContactActionState, status = 200) {
  return Response.json(state, { status, headers: { "Cache-Control": "no-store" } });
}

function successState() {
  return respond({ status: "success", message: formCopy.successMessage });
}

function genericErrorState(status = 500) {
  return respond({ status: "error", message: formCopy.genericErrorMessage }, status);
}

function requiredEnvironment(env: Env) {
  const values = {
    RESEND_API_KEY: env.RESEND_API_KEY?.trim(),
    TURNSTILE_SECRET_KEY: env.TURNSTILE_SECRET_KEY?.trim(),
    CONTACT_TO_EMAIL: env.CONTACT_TO_EMAIL?.trim(),
    CONTACT_FROM_EMAIL: env.CONTACT_FROM_EMAIL?.trim(),
  };
  const missing = Object.entries(values)
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    console.error(`Contact form missing required secrets: ${missing.join(", ")}`);
    return null;
  }

  return values as Record<keyof typeof values, string>;
}

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

async function readForm(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return null;
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)/i.test(type)) return null;

  try {
    return await request.formData();
  } catch {
    return null;
  }
}

export async function handleContact(request: Request, env: Env): Promise<Response> {
  // Browsers always send Origin on a cross-site POST. A mismatch is not our form.
  if (!isSameOrigin(request)) return genericErrorState(403);

  const formData = await readForm(request);
  if (!formData) return genericErrorState(400);

  if (String(formData.get("website") ?? "").trim()) return successState();

  const now = Date.now();
  const startedAt = Number(formData.get("startedAt"));
  if (!Number.isFinite(startedAt) || startedAt <= 0 || now - startedAt < MINIMUM_COMPLETION_MS) {
    return successState();
  }

  const clientIp = getClientIp(request.headers);
  const { success: withinLimit } = await env.CONTACT_RATE_LIMIT.limit({ key: clientIp });
  if (!withinLimit) return respond({ status: "error", message: formCopy.rateLimitMessage }, 429);

  const validation = validateContactSubmission(formData, formCopy.fieldErrors);
  if (!validation.success) {
    return respond(
      {
        status: "error",
        message: formCopy.validationErrorMessage,
        fieldErrors: validation.fieldErrors,
      },
      422,
    );
  }

  const domain = getEmailDomain(validation.data.email);
  if (isDisposableEmailDomain(domain)) {
    return respond(
      {
        status: "error",
        message: formCopy.validationErrorMessage,
        fieldErrors: { email: formCopy.fieldErrors.disposableEmail },
      },
      422,
    );
  }

  const environment = requiredEnvironment(env);
  if (!environment) return genericErrorState();

  const turnstileToken = String(formData.get("cf-turnstile-response") ?? "");
  const passedTurnstile = await verifyTurnstileToken(
    turnstileToken,
    environment.TURNSTILE_SECRET_KEY,
    clientIp,
  );
  if (!passedTurnstile) return genericErrorState(400);

  if (!(await hasDeliverableMailDomain(domain))) {
    return respond(
      {
        status: "error",
        message: formCopy.validationErrorMessage,
        fieldErrors: { email: formCopy.fieldErrors.unreachableEmail },
      },
      422,
    );
  }

  const topic = formCopy.topics.find((option) => option.value === validation.data.topic)?.label;
  const receivedAt = new Date(now).toISOString();
  const text = [
    `Name: ${validation.data.name}`,
    `Email: ${validation.data.email}`,
    `Topic: ${topic ?? validation.data.topic}`,
    `Received: ${receivedAt}`,
    "",
    "Message:",
    validation.data.message,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${environment.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: environment.CONTACT_FROM_EMAIL,
        to: environment.CONTACT_TO_EMAIL,
        reply_to: validation.data.email,
        subject: `[Portfolio] ${topic ?? validation.data.topic} — ${validation.data.name}`,
        text,
      }),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });

    if (!response.ok) {
      const responseBody = await response.text();
      console.error(
        `Contact form Resend request failed (${response.status}): ${responseBody.slice(0, 1000)}`,
      );
      return genericErrorState(502);
    }
  } catch (error) {
    console.error(
      "Contact form Resend request failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return genericErrorState(502);
  }

  return successState();
}
