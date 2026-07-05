import { RichText, Agent } from "@atproto/api";

/**
 * RichText Module
 *
 * Demonstrates the AT Protocol RichText system.
 *
 * Key concepts:
 *  - RichText: handles UTF-8 byte offsets for link/mention facets
 *  - Facets: byte-slice annotations on text segments
 *    - app.bsky.richtext.facet#link: a clickable URL
 *    - app.bsky.richtext.facet#mention: a reference to another actor's DID
 *  - Grapheme handling: AT Protocol uses UTF-8, JS uses UTF-16.
 *    The RichText library bridges this gap correctly.
 *
 * This module is a deep dive into RichText without making posts.
 * For posting with RichText, see src/post.ts — createRichTextPost().
 */

/**
 * Demonstrate RichText facet detection.
 *
 * Shows how RichText parses text, detects mentions (@handle)
 * and links (URLs), and produces byte-slice facets.
 */
export async function demonstrateRichText(agent: Agent): Promise<void> {
  console.log(`\nRichText Facet Detection:`);
  console.log("─".repeat(60));

  const rt = new RichText({
    text: "Check out the AT Protocol docs at https://atproto.com and follow @bsky.app for updates!",
  });

  console.log(`   Input: "${rt.text}"`);
  console.log(`   Grapheme length: ${rt.graphemeLength} characters`);
  console.log(`   UTF-8 byte length: ${rt.length}`);

  await rt.detectFacets(agent);

  if (!rt.facets || rt.facets.length === 0) {
    console.log("   No facets detected.");
    return;
  }

  for (const facet of rt.facets) {
    const textSlice = rt.text.slice(
      facet.index.byteStart,
      facet.index.byteEnd
    );

    for (const feature of facet.features) {
      if (feature.$type === "app.bsky.richtext.facet#link") {
        console.log(
          `   Link: "${textSlice}" -> ${(feature as any).uri}`
        );
        console.log(
          `      Byte range: [${facet.index.byteStart}..${facet.index.byteEnd}]`
        );
      }
      if (feature.$type === "app.bsky.richtext.facet#mention") {
        console.log(
          `   @ Mention: "${textSlice}" → DID: ${(feature as any).did}`
        );
        console.log(
          `      Byte range: [${facet.index.byteStart}..${facet.index.byteEnd}]`
        );
      }
    }
  }

  // Demonstrate the segment iterator (useful for rendering to markdown/HTML)
  console.log(`\n   Segments (for rendering):`);
  for (const segment of rt.segments()) {
    const type = segment.isLink()
      ? "LINK"
      : segment.isMention()
        ? "MENTION"
        : "TEXT";
    const linkInfo = segment.isLink()
      ? ` → ${segment.link?.uri}`
      : segment.isMention()
        ? ` → ${segment.mention?.did}`
        : "";

    console.log(
      `      [${type}] "${segment.text.slice(0, 40)}"${linkInfo}`
    );
  }
}

/**
 * Demonstrate how grapheme clusters work with RichText.
 *
 * AT Protocol counts characters as UTF-8 graphemes (like Swift,
 * Elixir) rather than UTF-16 code units (like JavaScript). The
 * post character limit (300) is based on graphemes.
 *
 * The RichText.graphemeLength provides the correct count.
 */
export function demonstrateGraphemeHandling(): void {
  console.log(`\nGrapheme Handling:`);
  console.log("─".repeat(60));

  const examples = [
    "Hello, world!",
    "你好世界",
    "👋🌍",
    "👨‍👩‍👧‍👧 family emoji (ZWJ sequence)",
  ];

  for (const text of examples) {
    const rt = new RichText({ text });
    console.log(
      `   "${text}" — UTF-8 bytes: ${rt.length}, Graphemes: ${rt.graphemeLength}`
    );
  }
}