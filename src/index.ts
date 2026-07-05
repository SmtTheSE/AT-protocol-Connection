import "dotenv/config";

import { authenticate, loadCredentials } from "./auth.js";
import {
  createPost,
  createRichTextPost,
  createReply,
  deletePost,
  likePost,
  repost,
} from "./post.js";
import {
  getTimeline,
  getAuthorFeed,
  getPostThread,
  searchPosts,
} from "./feed.js";
import {
  getMyProfile,
  getProfile,
  updateProfile,
  getFollows,
  follow,
  resolveHandle,
} from "./profile.js";
import {
  demonstrateRichText,
  demonstrateGraphemeHandling,
} from "./richtext.js";
import {
  getModerationPrefs,
  demonstrateModeration,
} from "./moderation.js";

/**
 * AT Protocol Usage Examples
 *
 * Reference implementations of common AT Protocol operations
 * using @atproto/api — the official TypeScript SDK.
 *
 * This project covers:
 *  1. Authentication (App Passwords, PDS, DIDs)
 *  2. Posting (text posts, RichText with facets, replies)
 *  3. Content reading (timeline, author feeds, threads, search)
 *  4. Profile management (reads, updates, handle resolution)
 *  5. Social graph (follows, followers)
 *  6. RichText (facets, mentions, links, grapheme handling)
 *  7. Moderation (label system, preferences, mute/block)
 */

type DemoName = "auth" | "post" | "feed" | "profile" | "richtext" | "moderation" | "all";

const DEMOS: Record<DemoName, (agent: import("@atproto/api").Agent) => Promise<void>> = {
  auth: async (agent) => {
    console.log("\n" + "=".repeat(60));
    console.log("  1. AUTH — AT Protocol Authentication");
    console.log("=".repeat(60));
    console.log(`   - DID: ${agent.accountDid}`);
    console.log(`   - Handle resolved`);
    console.log(`   - App Password session active`);
  },

  post: async (agent) => {
    console.log("\n" + "=".repeat(60));
    console.log("  2. POSTING — Creating AT Protocol Records");
    console.log("=".repeat(60));

    const result = await createPost(
      agent,
      "Hello from the AT Protocol reference examples.\n\nThis post demonstrates how to create records using @atproto/api."
    );

    await likePost(agent, result.uri, result.cid);

    const rtResult = await createRichTextPost(
      agent,
      "Learning AT Protocol? Check out https://atproto.com and follow @bsky.app for official docs!"
    );

    await repost(agent, rtResult.uri, rtResult.cid);
  },

  feed: async (agent) => {
    console.log("\n" + "=".repeat(60));
    console.log("  3. FEEDS — Reading AT Protocol Content");
    console.log("=".repeat(60));

    await getTimeline(agent, 5);
    await getAuthorFeed(agent, "bsky.app", 3);
  },

  profile: async (agent) => {
    console.log("\n" + "=".repeat(60));
    console.log("  4. PROFILES — Actor Management");
    console.log("=".repeat(60));

    await getMyProfile(agent);
    await getProfile(agent, "bsky.app");
    await getFollows(agent, 5);
    await resolveHandle(agent, "atproto.com");
  },

  richtext: async (agent) => {
    console.log("\n" + "=".repeat(60));
    console.log("  5. RICHTEXT — Facets, Mentions, Links, Graphemes");
    console.log("=".repeat(60));

    await demonstrateRichText(agent);
    demonstrateGraphemeHandling();
  },

  moderation: async (agent) => {
    console.log("\n" + "=".repeat(60));
    console.log("  6. MODERATION — Labels, Preferences, Mute/Block");
    console.log("=".repeat(60));

    await getModerationPrefs(agent);
    await demonstrateModeration(agent);
  },

  all: async (agent) => {
    // Run all demos in sequence
    await DEMOS.auth(agent);
    await DEMOS.post(agent);
    await DEMOS.feed(agent);
    await DEMOS.profile(agent);
    await DEMOS.richtext(agent);
    await DEMOS.moderation(agent);
  },
};

async function main() {
  console.log("=".repeat(60));
  console.log("  AT Protocol Usage Examples");
  console.log("  @atproto/api v0.20+");
  console.log("=".repeat(60));

  const credentials = loadCredentials();
  if (!credentials) {
    process.exit(1);
  }

  console.log(`\nConnecting to ${credentials.pdsUrl}...`);
  const agent = await authenticate(credentials);

  const args = process.argv.slice(2);
  const demoArg = args.find((a) => a.startsWith("--demo="))?.split("=")[1] as
    | DemoName
    | undefined;

  if (demoArg && demoArg in DEMOS) {
    await DEMOS[demoArg](agent);
  } else if (args.length === 0 || args.includes("--demo=all")) {
    await DEMOS.all(agent);
  } else {
    console.log("\nAvailable examples:");
    console.log("  --demo=auth          Authentication");
    console.log("  --demo=post          Posting (text, RichText, reply, like, repost)");
    console.log("  --demo=feed          Feed reading (timeline, author, thread, search)");
    console.log("  --demo=profile       Profile management (read, update, follows)");
    console.log("  --demo=richtext      RichText (facets, graphemes)");
    console.log("  --demo=moderation    Moderation system overview");
    console.log("  --demo=all           Run all examples (default)");
  }

  console.log("\n" + "=".repeat(60));
  console.log("  Complete");
  console.log("=".repeat(60));
}

main().catch((err) => {
  console.error("\nError:");
  console.error(err);
  process.exit(1);
});