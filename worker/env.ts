export interface Env {
  ASSETS: Fetcher;
  CONTACT_RATE_LIMIT: RateLimit;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}
