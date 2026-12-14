// Shared editorial records for values, shelves and identity. Array order maps to numbered values, shelf IDs and Ghostie variants in page owners.
import type { CommunityValue, ResourceCategory } from "@/types/content";

export const communityValues: CommunityValue[] = [
  {
    title: "Treat people like people",
    description: "Say hi to new faces. If a joke hurts someone, listen and give them room."
  },
  {
    title: "Bring your whole weird self",
    description: "The Haven has room for loud laughs, quiet corners, strange interests, and people who need time to warm up."
  },
  {
    title: "Protect without controlling",
    description: "Check in, ask before giving advice, and respect a no. Nobody owes you their time or private details."
  },
  {
    title: "Make something together",
    description: "Share a nail idea, cheer someone through a tough level, or laugh with us when the plan falls apart."
  }
];

export const resourceCategories: ResourceCategory[] = [
  {
    title: "Nail desk",
    description: "A place for Nari's future picks: products, tools, storage, and learning references.",
    status: "curating",
    examples: ["Polish and color systems", "Prep and art tools", "Practice and organization"]
  },
  {
    title: "Creator shelf",
    description: "Streaming, editing, and creative tools with an honest note about who they suit.",
    status: "curating",
    examples: ["Streaming setup", "Editing workflow", "Accessible creator tools"]
  },
  {
    title: "Game pile",
    description: "A collection in the making: games and software that fit the room.",
    status: "curating",
    examples: ["Community-night games", "Story-rich favorites", "Chaos generators"]
  }
];

export const identityPillars = [
  {
    eyebrow: "The host",
    title: "Big-sister warmth",
    text: "Rough day? Grab a snack and hang out with us. You don’t owe anyone the whole story."
  },
  {
    eyebrow: "The spark",
    title: "Playful chaos",
    text: "I can handle a little panic in a game. Figuring out what I was saying before chat sent me on a tangent? Good luck."
  },
  {
    eyebrow: "The craft",
    title: "Nail-art curiosity",
    text: "I’m self-taught, and my own nails are my practice set. Picking just one color might be the hardest part."
  }
];
