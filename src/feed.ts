import { Agent } from "@atproto/api";

/**
 * Feed Module
 *
 * Demonstrates reading feeds and thread data from AT Protocol.
 *
 * Key concepts:
 *  - App View: aggregates content from the network (like a search engine)
 *  - Timeline: reverse-chronological feed of posts by follows
 *  - Author Feed: posts from a specific user
 *  - Post Thread: a post with its parent chain and replies
 *  - Cursors: pagination tokens for fetching additional pages
 */

/**
 * Get the authenticated user's home timeline.
 *
 * The timeline is provided by the App View service
 * (e.g., api.bsky.app) which aggregates content from Relays.
 */
export async function getTimeline(
  agent: Agent,
  limit = 10
): Promise<void> {
  console.log(`\nHome Timeline (last ${limit} posts):`);
  console.log("─".repeat(60));

  const response = await agent.getTimeline({ limit });

  for (const item of response.data.feed) {
    const record = item.post.record as { text?: string };
    const author = item.post.author;
    const text = (record.text ?? "").split("\n")[0].slice(0, 80);

    console.log(
      `   @${author.handle} — ${text}${text.length >= 80 ? "..." : ""}`
    );
  }

  if (response.data.cursor) {
    console.log(`\n   Next page cursor available (${response.data.cursor.slice(0, 12)}...)`);
  }
}

/**
 * Get the most recent posts from a specific user's feed.
 */
export async function getAuthorFeed(
  agent: Agent,
  handle: string,
  limit = 10
): Promise<void> {
  console.log(`\nAuthor Feed — @${handle}:`);
  console.log("─".repeat(60));

  const response = await agent.getAuthorFeed({ actor: handle, limit });

  for (const item of response.data.feed) {
    const record = item.post.record as { text?: string };
    const text = (record.text ?? "").split("\n")[0].slice(0, 80);

    console.log(
      `   ${text}${text.length >= 80 ? "..." : ""}`
    );
  }
}

/**
 * Get a full post thread (post + replies + parent chain).
 *
 * Useful for understanding how threaded conversations work
 * in the AT Protocol data model. Each post references its
 * parent via the `reply` field containing AT URIs and CIDs.
 */
export async function getPostThread(
  agent: Agent,
  postUri: string,
  depth = 3
): Promise<void> {
  console.log(`\nPost Thread (depth ${depth}):`);
  console.log("─".repeat(60));

  const response = await agent.getPostThread({ uri: postUri, depth });

  function printThread(thread: any, indent = 0) {
    const prefix = "  ".repeat(indent);
    const record = thread.post.record as { text?: string };
    const author = thread.post.author;
    const text = (record.text ?? "").split("\n")[0].slice(0, 80);

    console.log(`${prefix}@${author.handle}: ${text}`);

    if (thread.replies && indent < depth) {
      for (const reply of thread.replies) {
        printThread(reply, indent + 1);
      }
    }
  }

  if (response.data.thread) {
    printThread(response.data.thread);
  }
}

/**
 * Search for posts matching a query.
 *
 * Leverages the App View's search index.
 */
export async function searchPosts(
  agent: Agent,
  query: string,
  limit = 10
): Promise<void> {
  console.log(`\nSearch: "${query}"`);
  console.log("─".repeat(60));

  // app.bsky.feed.searchPosts is available directly on the Agent
  const response = await (agent as any).app.bsky.feed.searchPosts({
    q: query,
    limit,
  });

  for (const post of response.data.posts ?? []) {
    const record = post.record as { text?: string };
    const author = post.author;
    const text = (record.text ?? "").split("\n")[0].slice(0, 80);

    console.log(
      `   @${author.handle} — ${text}${text.length >= 80 ? "..." : ""}`
    );
  }
}