/** Contact form rules shared by the form (fast feedback) and the mutation (enforcement). */
export const CONTACT_TOPICS = [
  "Job opportunity",
  "Freelance project",
  "Network / infrastructure",
  "Just saying hi",
] as const;

export const CONTACT_LIMITS = {
  name: 80,
  email: 120,
  body: 2000,
  minBody: 10,
} as const;

/** Spam guards: per-sender and site-wide caps over a rolling hour. */
export const RATE_LIMITS = {
  windowMs: 60 * 60 * 1000,
  perSender: 3,
  global: 40,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactInput = {
  name: string;
  email: string;
  topic: string;
  body: string;
};

/** Returns an error message, or null when the input is valid. */
export function validateContact(input: ContactInput): string | null {
  const name = input.name.trim();
  const email = input.email.trim();
  const body = input.body.trim();
  if (!name) return "Please enter your name.";
  if (name.length > CONTACT_LIMITS.name) return "Name is too long.";
  if (!EMAIL_RE.test(email) || email.length > CONTACT_LIMITS.email)
    return "Please enter a valid email address.";
  if (!(CONTACT_TOPICS as readonly string[]).includes(input.topic))
    return "Please pick a topic.";
  if (body.length < CONTACT_LIMITS.minBody)
    return `Message must be at least ${CONTACT_LIMITS.minBody} characters.`;
  if (body.length > CONTACT_LIMITS.body) return "Message is too long.";
  return null;
}
