// Five destinations own the public journey; supporting content lives in those rooms.
import type { NavigationItem } from "@/types/content";

export const primaryNavigation: NavigationItem[] = [
  { label: "Meet Nari", href: "/meet-nari/" },
  { label: "Streams", href: "/streams/" },
  { label: "Nail Studio", shortLabel: "Nails", href: "/nail-studio/" },
  { label: "The Haven", shortLabel: "Haven", href: "/haven/" },
  { label: "Work With Nari", shortLabel: "Work with Nari", href: "/work-with-nari/" }
];

export const footerNavigation: NavigationItem[] = [
  { label: "Support Nari", href: "/haven/#support" },
  { label: "Credits", href: "/credits/" }
];
