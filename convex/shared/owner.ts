/** The portfolio owner. Only this signed-in account can open the inbox. */
export const OWNER_EMAIL = "andywesonga@gmail.com";

/** Where new-message alerts are delivered. */
export const ALERT_RECIPIENT = OWNER_EMAIL;

export function isOwnerEmail(email: string | undefined): boolean {
  return email?.trim().toLowerCase() === OWNER_EMAIL;
}

export function isOwnerIdentity(identity: {
  email?: string;
  emailVerified?: boolean;
} | null): boolean {
  return identity?.emailVerified === true && isOwnerEmail(identity.email);
}
