import { readFileSync } from "node:fs";
// Structural style/source guards protect the room material language. Rendered appearance still requires browser comparison.
import { describe, expect, it } from "vitest";
const MeetPage = "meet-nari/index.html";
const StreamsPage = "streams/index.html";
const NailsPage = "nail-studio/index.html";
const HavenPage = "haven/index.html";
const ResourcesPage = "resources/index.html";
const WorkPage = "work-with-nari/index.html";
const StoriesPage = "stories/index.html";
const SupportPage = "support/index.html";

// Layout freedom must preserve semantic headings, sized art, and usable destinations.
describe("interior page semantics", () => {
  it.each([
    ["Meet Nari", MeetPage], ["Streams", StreamsPage], ["Nails", NailsPage],
    ["Haven", HavenPage], ["Resources", ResourcesPage], ["Work", WorkPage], ["Stories", StoriesPage], ["Support", SupportPage]
  ] as const)("keeps %s readable and navigable without decoration", async (_name, page) => {
    const html = readFileSync(`dist/${page}`, "utf8");
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).not.toMatch(/<h[123][^>]*>\s*<\/h[123]>/);
    for (const image of html.match(/<img\b[^>]*>/g) ?? []) {
      expect(image).toMatch(/\balt(?:=|\s|>)/);
      expect(image).toMatch(/\bwidth="\d+"/);
      expect(image).toMatch(/\bheight="\d+"/);
    }
    for (const link of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) ?? []) {
      expect(link).toMatch(/rel="[^"]*noopener[^"]*"/);
      expect(link).toMatch(/rel="[^"]*noreferrer[^"]*"/);
    }
    for (const anchor of html.matchAll(/href="#([^"]+)"/g)) {
      expect(html).toContain(`id="${anchor[1]}"`);
    }
  });

  it.each([
    [ResourcesPage, NailsPage, "/nail-studio/#learning-shelf", "learning-shelf"],
    [StoriesPage, StreamsPage, "/streams/#selected-moments", "selected-moments"],
    [SupportPage, HavenPage, "/haven/#support", "support"]
  ] as const)("bridges %s to a real consolidated section without another illustrated arrival", (page, destination, href, fragment) => {
    const html = readFileSync(`dist/${page}`, "utf8");
    expect(html).toContain(`href="${href}"`);
    expect(html).not.toContain('class="room-arrival ');
    expect(readFileSync(`dist/${destination}`, "utf8")).toContain(`id="${fragment}"`);
  });
});
