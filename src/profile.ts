import { Agent } from "@atproto/api";

/**
 * Profile Module
 *
 * Demonstrates actor (user) profile operations.
 *
 * Key concepts:
 *  - Actor: an AT Protocol user identified by a DID
 *  - Profile record: collection "app.bsky.actor.profile"
 *    (displayName, description, avatar, banner)
 *  - Follows/Followers graph: separate record types
 *    ("app.bsky.graph.follow") referencing actor DIDs
 *  - Mute lists: content curation through moderation lists
 */

/**
 * Get the authenticated user's own profile.
 */
export async function getMyProfile(agent: Agent): Promise<any> {
  if (!agent.accountDid) {
    throw new Error("Agent is not authenticated (no accountDid)");
  }

  console.log(`\nYour Profile:`);
  console.log("─".repeat(60));

  const response = await agent.getProfile({ actor: agent.accountDid });

  const profile = response.data;

  console.log(`   Handle:     @${profile.handle}`);
  console.log(`   DID:        ${profile.did}`);
  console.log(`   Display:    ${profile.displayName ?? "(not set)"}`);
  console.log(`   Desc:       ${(profile.description ?? "(not set)").slice(0, 60)}`);
  console.log(`   Followers:  ${profile.followersCount ?? 0}`);
  console.log(`   Following:  ${profile.followsCount ?? 0}`);
  console.log(`   Posts:      ${profile.postsCount ?? 0}`);

  return profile;
}

/**
 * Get any user's profile by their handle or DID.
 */
export async function getProfile(
  agent: Agent,
  identifier: string
): Promise<any> {
  console.log(`\nProfile — ${identifier}:`);
  console.log("─".repeat(60));

  const response = await agent.getProfile({ actor: identifier });

  const profile = response.data;

  console.log(`   Handle:     @${profile.handle}`);
  console.log(`   DID:        ${profile.did}`);
  console.log(`   Display:    ${profile.displayName ?? "(not set)"}`);
  console.log(`   Desc:       ${(profile.description ?? "(not set)").slice(0, 60)}`);

  return profile;
}

/**
 * Update the authenticated user's profile.
 *
 * The profile is stored as a record in the user's data repository.
 * upsertProfile reads the current profile, applies updates via
 * a callback, and writes back.
 */
export async function updateProfile(
  agent: Agent,
  updates: { displayName?: string; description?: string }
): Promise<void> {
  const callback = (existing: any) => {
    const profile = existing ?? {};
    if (updates.displayName !== undefined) {
      profile.displayName = updates.displayName;
    }
    if (updates.description !== undefined) {
      profile.description = updates.description;
    }
    return profile;
  };
  await (agent.upsertProfile as any)(callback);

  console.log(`\nProfile updated`);
  console.log(`   Display Name: ${updates.displayName ?? "(unchanged)"}`);
  console.log(`   Description:  ${(updates.description ?? "(unchanged)").slice(0, 60)}`);
}

/**
 * List users the authenticated account follows.
 */
export async function getFollows(
  agent: Agent,
  limit = 10
): Promise<void> {
  console.log(`\nAccounts you follow:`);
  console.log("─".repeat(60));

  const response = await agent.getFollows({
    actor: agent.accountDid!,
    limit,
  });

  for (const follow of response.data.follows) {
    console.log(`   @${follow.handle} — ${follow.displayName ?? ""}`);
  }
}

/**
 * Follow a user by their DID.
 */
export async function follow(
  agent: Agent,
  targetDid: string
): Promise<{ uri: string; cid: string }> {
  const result = await agent.follow(targetDid);

  console.log(`\nNow following ${targetDid}`);
  console.log(`   Follow record URI: ${result.uri}`);

  return result;
}

/**
 * Resolve a human-readable handle to a DID.
 *
 * AT Protocol uses both handles (@alice.bsky.social) and
 * DIDs (did:plc:abc123...). resolveHandle bridges between them.
 */
export async function resolveHandle(
  agent: Agent,
  handle: string
): Promise<string> {
  const response = await agent.resolveHandle({ handle });
  console.log(`\n@${handle} resolves to DID: ${response.data.did}`);
  return response.data.did;
}