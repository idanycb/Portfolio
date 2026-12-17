// Contact form copy and the JSON contract of `POST /api/contact`. The Worker
// bundles this file, so it imports nothing and stays free of DOM and Node APIs.
// `src/content/home.ts` imports it for the page.

export type ContactTopic = "role" | "collaboration" | "other";

export type ContactFormContent = {
  heading: string;
  fields: {
    name: { label: string };
    email: { label: string };
    topic: { label: string };
    message: { label: string };
  };
  topics: readonly { value: ContactTopic; label: string }[];
  submitLabel: string;
  pendingLabel: string;
  successMessage: string;
  validationErrorMessage: string;
  genericErrorMessage: string;
  rateLimitMessage: string;
  fieldErrors: {
    name: string;
    email: string;
    disposableEmail: string;
    unreachableEmail: string;
    topic: string;
    message: string;
  };
};

export type ContactField = "name" | "email" | "topic" | "message";

export type ContactActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<ContactField, string>>;
};

export const contactFormContent: ContactFormContent = {
  heading: "GET IN TOUCH",
  fields: {
    name: { label: "NAME" },
    email: { label: "EMAIL" },
    topic: { label: "WHAT'S THIS ABOUT?" },
    message: { label: "MESSAGE" },
  },
  topics: [
    { value: "role", label: "ROLE" },
    { value: "collaboration", label: "COLLABORATION" },
    { value: "other", label: "OTHER" },
  ],
  submitLabel: "SEND MESSAGE ↗",
  pendingLabel: "SENDING…",
  successMessage: "GOT IT. I'LL GET BACK TO YOU SOON.",
  validationErrorMessage: "CHECK THE MARKED FIELDS AND TRY AGAIN.",
  genericErrorMessage: "SOMETHING WENT WRONG. TRY AGAIN OR EMAIL IDANYCB@GMAIL.COM DIRECTLY.",
  rateLimitMessage: "TOO MANY MESSAGES. TRY AGAIN IN A MINUTE OR EMAIL ME DIRECTLY.",
  fieldErrors: {
    name: "ENTER YOUR NAME.",
    email: "ENTER A VALID EMAIL ADDRESS.",
    disposableEmail: "USE A PERMANENT EMAIL ADDRESS.",
    unreachableEmail: "THIS EMAIL DOMAIN CANNOT RECEIVE MAIL.",
    topic: "CHOOSE ROLE, COLLABORATION, OR OTHER.",
    message: "MESSAGE MUST BE BETWEEN 10 AND 5000 CHARACTERS.",
  },
};
