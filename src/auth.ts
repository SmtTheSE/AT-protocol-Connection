import { Agent, CredentialSession } from "@atproto/api";

/**
 * AT Protocol Authentication Module
 *
 * Authenticates with a PDS using an App Password.
 *
 * AT Protocol uses App Passwords — scoped tokens generated at
 * bsky.app/settings/app-passwords. Never use your main password.
 *
 * Key concepts:
 *  - PDS (Personal Data Server): hosts your identity and data repository
 *  - DID (Decentralized IDentifier): a permanent, server-independent identity
 *  - Handle: a human-readable domain name mapped to a DID
 *  - App Password: a scoped credential for programmatic access
 */

export interface AuthConfig {
  handle: string;
  appPassword: string;
  pdsUrl: string;
}

/**
 * Authenticate with a PDS and return an Agent instance.
 *
 * The Agent is your primary interface to the AT Protocol network.
 * It wraps:
 *  - Session management (login, token refresh)
 *  - XRPC calls (the HTTP API of AT Protocol)
 *  - Record creation & validation
 */
export async function authenticate(config: AuthConfig): Promise<Agent> {
  const session = new CredentialSession(new URL(config.pdsUrl));

  await session.login({
    identifier: config.handle,
    password: config.appPassword,
  });

  const agent = new Agent(session);

  console.log(`\nAuthenticated as @${config.handle}`);
  console.log(`   DID: ${session.did}`);

  return agent;
}

/**
 * Load credentials from environment variables.
 */
export function loadCredentials(): AuthConfig | null {
  const handle = process.env.BLUESKY_HANDLE;
  const appPassword = process.env.BLUESKY_APP_PASSWORD;
  const pdsUrl = process.env.BLUESKY_PDS_URL || "https://bsky.social";

  if (!handle || !appPassword) {
    console.error(
      "Missing credentials. Set BLUESKY_HANDLE and BLUESKY_APP_PASSWORD in .env"
    );
    console.error(
      "   Generate an App Password at: https://bsky.app/settings/app-passwords"
    );
    return null;
  }

  return { handle, appPassword, pdsUrl };
}