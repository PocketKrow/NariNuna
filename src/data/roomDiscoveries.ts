// Four restrained cross-room objects deepen continuity without becoming navigation, collectibles, or invented personal lore.
export type RoomDiscoveryKind = "letter" | "bookmark" | "broadcast" | "memory";

export interface RoomDiscoveryRecord {
  id: string;
  from: string;
  href: string;
  label: string;
  note: string;
  kind: RoomDiscoveryKind;
}

export const roomDiscoveries = [
  { id: "journal-letter", from: "/meet-nari/", href: "/work-with-nari/", label: "A sealed note in the journal", note: "The writing desk has a place for careful correspondence.", kind: "letter" },
  { id: "charter-memory-scrap", from: "/haven/", href: "/streams/#selected-moments", label: "A saved clip pinned beside the charter", note: "A few favorite moments from the stream room.", kind: "memory" }
] as const satisfies readonly RoomDiscoveryRecord[];

export function roomDiscoveryById(id: string) {
  return roomDiscoveries.find((discovery) => discovery.id === id);
}
