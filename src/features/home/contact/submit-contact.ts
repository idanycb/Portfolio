import type { ContactActionState } from "@worker/contact/content";

// Any reply that is not the Worker's JSON contract (network failure, a 404 page,
// an edge error) shows the generic message.
export async function submitContact(
  formData: FormData,
  genericErrorMessage: string,
): Promise<ContactActionState> {
  try {
    const response = await fetch("/api/contact", { method: "POST", body: formData });
    const state: unknown = await response.json();
    if (isContactState(state)) return state;
  } catch {
    /* Falls through to the generic error. */
  }
  return { status: "error", message: genericErrorMessage };
}

function isContactState(value: unknown): value is ContactActionState {
  return (
    typeof value === "object" &&
    value !== null &&
    "status" in value &&
    (value.status === "success" || value.status === "error")
  );
}
