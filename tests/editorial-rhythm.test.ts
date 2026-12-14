import { readFileSync } from "node:fs";
// Source-level guards retain distinct room compositions and responsive reading rules. They are not screenshot or computed-layout assertions.
import { describe, expect, it } from "vitest";
const WorkPage = "work-with-nari/index.html";
const StreamsPage = "streams/index.html";
const NailsPage = "nail-studio/index.html";
const HavenPage = "haven/index.html";

// Protect visitor journeys in rendered output, rather than historical CSS spellings.
describe("room reading order", () => {
  it("puts collaboration fit and the brief before the social directory", async () => {
    const html = readFileSync(`dist/${WorkPage}`, "utf8");
    expect(html.indexOf("Creator collaborations")).toBeLessThan(html.indexOf("Tell her what you have in mind."));
    expect(html.indexOf("Tell her what you have in mind.")).toBeLessThan(html.indexOf('id="nari-links"'));
    expect(html).toContain("A dedicated business inbox hasn't been published yet.");
    expect(html).not.toMatch(/<form|mailto:/);
  });

  it("leads with real clips after the stream opening", async () => {
    const html = readFileSync(`dist/${StreamsPage}`, "utf8");
    expect(html.indexOf("The Kim Possible moment")).toBeLessThan(html.indexOf("Want the whole evening?"));
    expect(html.match(/href="https:\/\/www.youtube.com\/shorts\//g)).toHaveLength(3);
    expect(html).not.toMatch(/<iframe|<video|autoplay|No pretend live schedule/);
  });

  it("renders the 64 catalog destinations without affiliate tags or Amazon embeds", () => {
    const html = readFileSync(`dist/${NailsPage}`, "utf8");
    expect(html).not.toMatch(/Client preview|Demonstration only:|Demo entry|Practice-station reset/);
    const links = [...html.matchAll(/href="https:\/\/www\.amazon\.com\/dp\/([A-Z0-9]{10})" rel="noreferrer"/g)];
    expect(links).toHaveLength(64);
    expect(new Set(links.map(([, asin]) => asin)).size).toBe(64);
    const storefront = 'href="https://www.amazon.com/shop/profile/amzn1.account.AE2OHCTPJ2UF3PZJXZERPDTGRJJQ" rel="noreferrer"';
    expect(html).toContain(storefront);
    const bannerEnd = html.indexOf("</section>", html.indexOf("<h1"));
    expect(bannerEnd).toBeGreaterThan(0);
    expect(html.indexOf(storefront)).toBeGreaterThan(bannerEnd);
    expect(html.indexOf(storefront)).toBeLessThan(html.indexOf('id="learning-shelf"'));
    expect(html.match(/https:\/\/www\.amazon\.com\//g)).toHaveLength(65);
    expect(html).not.toMatch(/<iframe|src="[^"]*(?:amazon\.com|media-amazon\.com)/i);
    expect(html.indexOf('id="learning-shelf"')).toBeLessThan(html.indexOf('id="studio-disclosure-title"'));
    expect(html).toContain("These picks are unsponsored.");
    expect(html).toContain("privacy policy applies");
  });

  it("puts free support before the wishlist and preserves the boundary", async () => {
    const html = readFileSync(`dist/${HavenPage}`, "utf8");
    expect(html).toContain('id="support"');
    expect(html).toContain("You never need to spend money to belong here.");
    expect(html.indexOf("Just be here")).toBeLessThan(html.indexOf("There's a wishlist, too."));
    expect(html).toContain("Financial support never buys access");
    expect(html).not.toMatch(/<form|<iframe/);
  });
});
