import { Agent, RichText } from "@atproto/api";

/**
 * Posting Module
 *
 * Demonstrates how to create posts (records) on AT Protocol.
 *
 * Key concepts:
 *  - Records: the fundamental data unit (posts, likes, follows, etc.)
 *  - Lexicon: defines the schema for each record type
 *    e.g., "app.bsky.feed.post" for Bluesky posts, "app.bsky.feed.like" for likes
 *  - RichText: handles mention/link auto-detection and facet computation
 *  - AT URI: uniquely identifies a record (at://did/collection/rkey)
 *  - CID: content hash for content-addressed referencing
 */

export interface PostResult {
  uri: string;
  cid: string;
}

/**
 * Create a simple text post.
 *
 * Under the hood this calls com.atproto.repo.createRecord
 * with collection "app.bsky.feed.post".
 */
export async function createPost(
  agent: Agent,
  text: string
): Promise<PostResult> {
  const post = await agent.post({
    text,
    createdAt: new Date().toISOString(),
  });

  console.log(`\nPost created`);
  console.log(`   URI: ${post.uri}`);
  console.log(`   CID: ${post.cid}`);

  return post;
}

/**
 * Create a post with RichText facets (mentions and links).
 *
 * RichText automatically detects:
 *  - @mentions (e.g., "@bsky.app") — these must be resolved to DIDs
 *  - URLs (e.g., "https://atproto.com")
 *
 * Facets are byte-slice annotations that tell clients which text
 * segments are links or mentions, enabling clickable rendering.
 */
export async function createRichTextPost(
  agent: Agent,
  text: string
): Promise<PostResult> {
  const rt = new RichText({ text });

  // detectFacets resolves @mentions to their DIDs and
  // identifies link URLs, annotating the text with facets
  await rt.detectFacets(agent);

  const post = await agent.post({
    text: rt.text,
    facets: rt.facets,
    createdAt: new Date().toISOString(),
  });

  console.log(`\nRichText post created`);
  console.log(`   URI: ${post.uri}`);
  console.log(`   CID: ${post.cid}`);
  if (rt.facets && rt.facets.length > 0) {
    console.log(`   Facets: ${rt.facets.length} detected`);
  }

  return post;
}

/**
 * Create a reply to an existing post.
 *
 * Replies carry a `reply` object referencing the root post
 * and the immediate parent post via their URIs and CIDs.
 */
export async function createReply(
  agent: Agent,
  text: string,
  parentUri: string,
  parentCid: string,
  rootUri?: string,
  rootCid?: string
): Promise<PostResult> {
  const post = await agent.post({
    text,
    createdAt: new Date().toISOString(),
    reply: {
      root: { uri: rootUri ?? parentUri, cid: rootCid ?? parentCid },
      parent: { uri: parentUri, cid: parentCid },
    },
  });

  console.log(`\nReply created`);
  console.log(`   URI: ${post.uri}`);
  console.log(`   In reply to: ${parentUri}`);

  return post;
}

/**
 * Delete a post by its AT URI.
 */
export async function deletePost(agent: Agent, postUri: string): Promise<void> {
  await agent.deletePost(postUri);
  console.log(`\nPost deleted: ${postUri}`);
}

/**
 * Like a post by its URI and CID.
 *
 * Likes are records in collection "app.bsky.feed.like".
 * They reference the subject (post) by both URI and CID.
 */
export async function likePost(
  agent: Agent,
  postUri: string,
  postCid: string
): Promise<PostResult> {
  const result = await agent.like(postUri, postCid);

  console.log(`\nPost liked`);
  console.log(`   Like URI: ${result.uri}`);

  return result;
}

/**
 * Repost (retweet-like) a post.
 */
export async function repost(
  agent: Agent,
  postUri: string,
  postCid: string
): Promise<PostResult> {
  const result = await agent.repost(postUri, postCid);

  console.log(`\nReposted`);
  console.log(`   Repost URI: ${result.uri}`);

  return result;
}