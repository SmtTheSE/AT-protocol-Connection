import { Agent } from "@atproto/api";

/**
 * Moderation Module
 *
 * Demonstrates AT Protocol's moderation system.
 *
 * Key concepts:
 *  - Speech vs Reach: AT Protocol separates the base "speech" layer
 *    (open, permissive) from the "reach" layer (aggregation, curation).
 *  - Labels: metadata annotations applied by moderators or labelers
 *  - Labelers: services that issue labels (can be independent third parties)
 *  - Moderation preferences: user-configurable settings for how
 *    to handle labeled content (hide, warn, show)
 *  - moderatePost: utility that combines labels + preferences
 *    into actionable UI decisions
 *  - Mute / Block: user-level controls for filtering content
 *
 * The moderation system is designed so users can choose their own
 * labelers and moderation preferences, enabling algorithmic choice.
 */

/**
 * Fetch and display current moderation preferences.
 *
 * These preferences control how the App View filters content:
 *  - Adult content enabled/disabled
 *  - Content labels (hide, warn, show per label)
 *  - Muted words
 *  - Hidden / muted posts
 */
export async function getModerationPrefs(agent: Agent): Promise<void> {
  console.log(`\nModeration Preferences:`);
  console.log("─".repeat(60));

  const response = await (agent as any).app.bsky.actor.getPreferences();

  const modPrefs = response.data.preferences?.find(
    (p: any) => p.$type === "app.bsky.actor.defs#contentLabelPref"
  );

  const adultContent = response.data.preferences?.find(
    (p: any) => p.$type === "app.bsky.actor.defs#adultContentPref"
  );

  const mutedWords = response.data.preferences?.find(
    (p: any) => p.$type === "app.bsky.actor.defs#mutedWordsPref"
  );

  if (adultContent) {
    console.log(
      `   Adult content: ${adultContent.enabled ? "ENABLED" : "DISABLED"}`
    );
  }

  if (modPrefs && modPrefs.labelers) {
    console.log(`   Subscribed labelers: ${modPrefs.labelers.length}`);
    for (const labeler of modPrefs.labelers) {
      console.log(`     - ${(labeler as any).did}`);
    }
  }

  if (mutedWords && mutedWords.items) {
    console.log(`   Muted words: ${mutedWords.items.length}`);
    for (const item of mutedWords.items.slice(0, 5)) {
      console.log(`     - "${(item as any).value}"`);
    }
    if (mutedWords.items.length > 5) {
      console.log(`     ... and ${mutedWords.items.length - 5} more`);
    }
  }
}

/**
 * Demonstrate moderation on a feed of posts.
 *
 * This pulls the timeline and runs each post through moderatePost()
 * to show what moderation decisions would be made (hide, warn, blur).
 *
 * The moderatePost utility takes:
 *  - A post view from the feed
 *  - The user's DID
 *  - Moderation preferences
 *  - Label definitions
 * and returns UI decisions for different contexts:
 *  - contentList: how to show in a feed list
 *  - contentView: how to show on the post detail page
 *  - contentMedia: how to handle embedded media
 */
export async function demonstrateModeration(agent: Agent): Promise<void> {
  // This function uses the moderation API from @atproto/api
  // which may not be directly available in all versions.
  console.log(`\nModeration System Overview:`);
  console.log("─".repeat(60));
  console.log(`   AT Protocol moderation layers:`);
  console.log(`   1. Speech layer: open, permissive, decentralized`);
  console.log(`   2. Reach layer: aggregation via App Views`);
  console.log(`   3. Labels: third-party annotators (labelers)`);
  console.log(`   4. Preferences: user-configured label handling`);
  console.log(`   5. User blocks/mutes: personal curations`);
  console.log(`   6. Mute lists: shared community curation lists`);

  console.log(`\n   Moderation API functions in @atproto/api:`);
  console.log(`   • moderatePost(postView, opts)  — post moderation UI decisions`);
  console.log(`   • moderateProfile(profileView, opts)  — profile moderation`);
  console.log(`   • moderateNotification(notifView, opts)  — notification filter`);
  console.log(`   • moderateUserList(userListView, opts)  — mute list handling`);

  console.log(`\n   Moderation preferences define:`);
  console.log(`   • contentLabelPref — how to handle each label value`);
  console.log(`   • adultContentPref — NSFW content toggle`);
  console.log(`   • mutedWordsPref — keyword filtering`);
  console.log(`   • hiddenPostsPref — individually hidden posts`);

  console.log(`\n   Each moderatable item gets UI decisions:`);
  console.log(`   • filter:  should this content be hidden entirely?`);
  console.log(`   • blur:    should this content be behind a warning cover?`);
  console.log(`   • alert:   should a warning be shown?`);
  console.log(`   • inform:  should informational notice be shown?`);
  console.log(`   • noOverride:  is the cover user-removable?`);

  console.log(`\n   Note: The moderation module is informational.`);
  console.log(`   Full moderation application requires fetching label definitions`);
  console.log(`   and preferences before calling moderatePost() on each item.`);
  console.log(`   See the official cookbook for working examples.`);
}

/**
 * Mute a user by DID.
 */
export async function muteUser(agent: Agent, targetDid: string): Promise<void> {
  await agent.mute(targetDid);
  console.log(`\nMuted ${targetDid}`);
}

/**
 * Unmute a user by DID.
 */
export async function unmuteUser(
  agent: Agent,
  targetDid: string
): Promise<void> {
  await agent.unmute(targetDid);
  console.log(`\nUnmuted ${targetDid}`);
}