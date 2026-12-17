import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Env } from "../env";
import { contactFormContent, type ContactActionState } from "./content";
import { handleContact } from "./handler";

const copy = contactFormContent;

type Fields = Record<string, string>;
type DnsReply = { Status: number; Answer?: { type: number; data: string }[] };

const validFields: Fields = {
  name: "Test Visitor",
  email: "visitor@example.com",
  topic: "role",
  message: "Hello, this is a long enough message.",
  startedAt: "",
  "cf-turnstile-response": "turnstile-token",
};

const mxReply: DnsReply = { Status: 0, Answer: [{ type: 15, data: "10 mail.example.com." }] };

let dns: Record<string, DnsReply | "fail">;
let turnstile: { ok: boolean; body: unknown } | "fail";
let resend: { status: number; body?: string } | "fail";
let calls: { url: string; init?: RequestInit }[];
let rateLimitKeys: string[];
let allowed: boolean;

function makeEnv(overrides: Partial<Env> = {}): Env {
  return {
    ASSETS: { fetch: () => Promise.reject(new Error("unused")) } as unknown as Fetcher,
    CONTACT_RATE_LIMIT: {
      limit: ({ key }: { key: string }) => {
        rateLimitKeys.push(key);
        return Promise.resolve({ success: allowed });
      },
    },
    RESEND_API_KEY: "re_test",
    TURNSTILE_SECRET_KEY: "turnstile_secret",
    CONTACT_TO_EMAIL: "inbox@example.com",
    CONTACT_FROM_EMAIL: "site@example.com",
    ...overrides,
  };
}

function post(fields: Fields, headers: Record<string, string> = {}) {
  const form = new FormData();
  const withTiming = { ...fields, startedAt: fields.startedAt ?? String(Date.now() - 5000) };
  for (const [key, value] of Object.entries(withTiming)) form.set(key, value);
  return new Request("https://www.danycb.com/api/contact", {
    method: "POST",
    body: form,
    headers: { "cf-connecting-ip": "203.0.113.7", ...headers },
  });
}

async function submit(fields: Fields = {}, env = makeEnv(), headers = {}) {
  const response = await handleContact(
    post({ ...validFields, startedAt: String(Date.now() - 5000), ...fields }, headers),
    env,
  );
  return { response, state: (await response.json()) as ContactActionState };
}

beforeEach(() => {
  dns = { "example.com:MX": mxReply };
  turnstile = { ok: true, body: { success: true } };
  resend = { status: 200, body: "{}" };
  calls = [];
  rateLimitKeys = [];
  allowed = true;
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(input instanceof Request ? input.url : input);
      calls.push({ url: url.href, init });
      if (url.hostname === "cloudflare-dns.com") {
        const reply = dns[`${url.searchParams.get("name")}:${url.searchParams.get("type")}`];
        if (reply === "fail") return Promise.reject(new Error("dns down"));
        return Promise.resolve(Response.json(reply ?? { Status: 0 }));
      }
      if (url.hostname === "challenges.cloudflare.com") {
        if (turnstile === "fail") return Promise.reject(new Error("turnstile down"));
        return Promise.resolve(Response.json(turnstile.body, { status: turnstile.ok ? 200 : 500 }));
      }
      if (url.hostname === "api.resend.com") {
        if (resend === "fail") return Promise.reject(new Error("resend down"));
        return Promise.resolve(new Response(resend.body ?? "", { status: resend.status }));
      }
      return Promise.reject(new Error(`unexpected fetch ${url.href}`));
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const externalCalls = () => calls.map((call) => new URL(call.url).hostname);

describe("silent bot rejections", () => {
  it("answers a filled honeypot with success and does nothing", async () => {
    const { response, state } = await submit({ website: "https://spam.example" });
    expect(response.status).toBe(200);
    expect(state).toEqual({ status: "success", message: copy.successMessage });
    expect(rateLimitKeys).toEqual([]);
    expect(calls).toEqual([]);
  });

  it("answers a too-fast submit with success and does nothing", async () => {
    const { state } = await submit({ startedAt: String(Date.now() - 1000) });
    expect(state).toEqual({ status: "success", message: copy.successMessage });
    expect(rateLimitKeys).toEqual([]);
    expect(calls).toEqual([]);
  });

  it.each(["", "abc", "0", "-5"])("treats startedAt %j as a bot", async (startedAt) => {
    const { state } = await submit({ startedAt });
    expect(state.status).toBe("success");
    expect(calls).toEqual([]);
  });
});

describe("request guards", () => {
  it("returns 429 with the rate limit message when the binding refuses", async () => {
    allowed = false;
    const { response, state } = await submit();
    expect(response.status).toBe(429);
    expect(state).toEqual({ status: "error", message: copy.rateLimitMessage });
    expect(rateLimitKeys).toEqual(["203.0.113.7"]);
    expect(calls).toEqual([]);
  });

  it("keys the limiter on the forwarded address when cf-connecting-ip is missing", async () => {
    await submit({}, makeEnv(), {
      "cf-connecting-ip": "",
      "x-forwarded-for": "198.51.100.4, 10.0.0.1",
    });
    await submit({}, makeEnv(), { "cf-connecting-ip": "not-an-ip" });
    expect(rateLimitKeys).toEqual(["198.51.100.4", "unknown"]);
  });

  it("accepts IPv6 client addresses", async () => {
    await submit({}, makeEnv(), { "cf-connecting-ip": "2001:db8::1" });
    expect(rateLimitKeys).toEqual(["2001:db8::1"]);
  });

  it("rejects a cross-origin post and a body that is not a form", async () => {
    const crossOrigin = await submit({}, makeEnv(), { origin: "https://evil.example" });
    expect(crossOrigin.response.status).toBe(403);
    expect(crossOrigin.state).toEqual({ status: "error", message: copy.genericErrorMessage });

    const json = await handleContact(
      new Request("https://www.danycb.com/api/contact", {
        method: "POST",
        body: "{}",
        headers: { "content-type": "application/json" },
      }),
      makeEnv(),
    );
    expect(json.status).toBe(400);
    expect(calls).toEqual([]);
  });
});

describe("validation", () => {
  it("returns field errors for every invalid field", async () => {
    const { response, state } = await submit({
      name: "",
      email: "nope",
      topic: "x",
      message: "short",
    });
    expect(response.status).toBe(422);
    expect(state).toEqual({
      status: "error",
      message: copy.validationErrorMessage,
      fieldErrors: {
        name: copy.fieldErrors.name,
        email: copy.fieldErrors.email,
        topic: copy.fieldErrors.topic,
        message: copy.fieldErrors.message,
      },
    });
    expect(calls).toEqual([]);
  });

  it("rejects disposable domains, including subdomains, before any network call", async () => {
    for (const email of ["a@mailinator.com", "a@inbox.mailinator.com"]) {
      const { state } = await submit({ email });
      expect(state).toEqual({
        status: "error",
        message: copy.validationErrorMessage,
        fieldErrors: { email: copy.fieldErrors.disposableEmail },
      });
    }
    expect(calls).toEqual([]);
  });
});

describe("secrets and verification", () => {
  it("returns the generic error when any secret is missing or blank", async () => {
    for (const name of [
      "RESEND_API_KEY",
      "TURNSTILE_SECRET_KEY",
      "CONTACT_TO_EMAIL",
      "CONTACT_FROM_EMAIL",
    ] as const) {
      const { response, state } = await submit({}, makeEnv({ [name]: "  " }));
      expect(response.status).toBe(500);
      expect(state).toEqual({ status: "error", message: copy.genericErrorMessage });
    }
    expect(calls).toEqual([]);
  });

  it.each([
    ["rejects the token", { ok: true, body: { success: false } }],
    ["answers with an error status", { ok: false, body: {} }],
    ["is unreachable", "fail"],
  ] as const)("returns the generic error when Turnstile %s", async (_name, reply) => {
    turnstile = reply;
    const { state } = await submit();
    expect(state).toEqual({ status: "error", message: copy.genericErrorMessage });
    expect(externalCalls()).not.toContain("api.resend.com");
  });

  it("rejects a missing or oversized token without calling Turnstile", async () => {
    for (const token of ["", "x".repeat(2049)]) {
      const { state } = await submit({ "cf-turnstile-response": token });
      expect(state.message).toBe(copy.genericErrorMessage);
    }
    expect(calls).toEqual([]);
  });

  it("sends the secret, token and client address to Turnstile", async () => {
    await submit();
    const call = calls.find((entry) => entry.url.includes("challenges.cloudflare.com"));
    const body = call?.init?.body as URLSearchParams;
    expect(Object.fromEntries(body)).toEqual({
      secret: "turnstile_secret",
      response: "turnstile-token",
      remoteip: "203.0.113.7",
    });
  });
});

describe("mail domain deliverability", () => {
  const unreachable = {
    status: "error",
    message: copy.validationErrorMessage,
    fieldErrors: { email: copy.fieldErrors.unreachableEmail },
  };

  it("rejects an NXDOMAIN domain", async () => {
    dns["example.com:MX"] = { Status: 3 };
    expect((await submit()).state).toEqual(unreachable);
    expect(externalCalls()).not.toContain("api.resend.com");
  });

  it("rejects a null MX", async () => {
    dns["example.com:MX"] = { Status: 0, Answer: [{ type: 15, data: "0 ." }] };
    expect((await submit()).state).toEqual(unreachable);
  });

  it("rejects a domain with no MX, A or AAAA records", async () => {
    dns["example.com:MX"] = { Status: 0 };
    expect((await submit()).state).toEqual(unreachable);
  });

  it("falls back to an address record when there is no MX", async () => {
    dns["example.com:MX"] = { Status: 0 };
    dns["example.com:A"] = {
      Status: 0,
      Answer: [
        { type: 5, data: "x.example." },
        { type: 1, data: "192.0.2.1" },
      ],
    };
    expect((await submit()).state.status).toBe("success");
  });

  it("ignores address answers of the wrong type", async () => {
    dns["example.com:MX"] = { Status: 0 };
    dns["example.com:A"] = { Status: 0, Answer: [{ type: 5, data: "x.example." }] };
    expect((await submit()).state).toEqual(unreachable);
  });

  it("accepts the domain when DNS fails or answers with SERVFAIL", async () => {
    dns["example.com:MX"] = "fail";
    expect((await submit()).state.status).toBe("success");
    dns["example.com:MX"] = { Status: 2 };
    expect((await submit()).state.status).toBe("success");
    dns["example.com:MX"] = { Status: 0 };
    dns["example.com:A"] = { Status: 0 };
    dns["example.com:AAAA"] = { Status: 2 };
    expect((await submit()).state.status).toBe("success");
  });
});

describe("delivery", () => {
  it("returns the generic error when Resend answers with an error", async () => {
    resend = { status: 422, body: "bad sender" };
    const { response, state } = await submit();
    expect(response.status).toBe(502);
    expect(state).toEqual({ status: "error", message: copy.genericErrorMessage });
  });

  it("returns the generic error when Resend is unreachable", async () => {
    resend = "fail";
    expect((await submit()).state).toEqual({ status: "error", message: copy.genericErrorMessage });
  });

  it("sends the message through Resend and reports success", async () => {
    const { response, state } = await submit({ name: "Ana\nBo", email: " visitor@Example.com " });
    expect(response.status).toBe(200);
    expect(state).toEqual({ status: "success", message: copy.successMessage });

    const call = calls.find((entry) => entry.url === "https://api.resend.com/emails");
    expect(call?.init?.headers).toMatchObject({ Authorization: "Bearer re_test" });
    const body = JSON.parse(String(call?.init?.body)) as Record<string, string>;
    expect(body).toMatchObject({
      from: "site@example.com",
      to: "inbox@example.com",
      reply_to: "visitor@Example.com",
      subject: "[Portfolio] ROLE — Ana Bo",
    });
    expect(body.text).toContain(
      "Name: Ana Bo\nEmail: visitor@Example.com\nTopic: ROLE\nReceived: ",
    );
    expect(body.text).toContain("\n\nMessage:\nHello, this is a long enough message.");
  });

  it("asks Cloudflare DNS for JSON answers", async () => {
    await submit();
    const dnsCall = calls.find((entry) =>
      entry.url.startsWith("https://cloudflare-dns.com/dns-query"),
    );
    expect(dnsCall?.url).toBe("https://cloudflare-dns.com/dns-query?name=example.com&type=MX");
    expect(dnsCall?.init?.headers).toEqual({ accept: "application/dns-json" });
  });
});
