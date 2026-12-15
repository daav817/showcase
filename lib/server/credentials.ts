// The admin account in force. A change saved from Admin -> Settings is stored in the database and
// wins over the deploy secret, until the deploy secret itself changes (someone re-ran
// scripts/set-admin-password.mjs): then the secret wins again, so the script always works as a reset.
import { type Credentials, credentialVersion, envCredentials } from "./auth.ts";
import { DbNotConfigured, getStoredCredentials } from "./db.ts";

export async function currentCredentials(): Promise<Credentials | null> {
  const env = envCredentials();
  if (!env) return null;
  try {
    const stored = await getStoredCredentials();
    if (stored && stored.basedOn === credentialVersion(env)) return { username: stored.username, passwordHash: stored.passwordHash };
  } catch (e) {
    if (!(e instanceof DbNotConfigured)) throw e; // a database error must not fall back to an old password
  }
  return env;
}
