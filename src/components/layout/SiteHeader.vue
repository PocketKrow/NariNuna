<script setup lang="ts">
// Five ordinary destinations, with a progressively enhanced mobile drawer. Keep the 56rem CSS breakpoint aligned with the listener.
import { Menu, Radio, Sparkles, X } from "@lucide/vue";
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import GhostieArt from "@/components/art/GhostieArt.vue";
import { havenRoomNotes } from "@/data/rooms";
import { primaryNavigation } from "@/data/navigation";
import { twitchUrl } from "@/data/socials";

const props = defineProps<{ currentPath: string }>();
const menuOpen = ref(false);
const enhanced = ref(false);
const menuToggle = ref<HTMLButtonElement | null>(null);
const menuPanel = ref<HTMLElement | null>(null);
const fallbackMenu = ref<HTMLDetailsElement | null>(null);
const principalLinks = primaryNavigation;

/** Compare normalized document destinations; labels are free to change independently. */
function isCurrent(href: string): boolean {
  return props.currentPath === href || (href === "/" && props.currentPath === "");
}

/** Share room descriptions, with a harmless fallback for a newly registered room. */
function roomNoteFor(href: string): string {
  return havenRoomNotes[href] ?? "Another corner of the Haven.";
}

/** Close the drawer before a document change or Escape focus return. */
function closeMenu(): void {
  menuOpen.value = false;
}

/** Escape returns to the opener; Tab wraps only through visible mobile controls. */
function handleNavigationKeys(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    const returnTo = menuOpen.value ? menuToggle.value : null;
    closeMenu();
    returnTo?.focus();
    return;
  }

  if (event.key !== "Tab" || !menuOpen.value || !menuPanel.value || !menuToggle.value) return;

  const panelLinks = [...menuPanel.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), summary')].filter(
    (element) => element.getClientRects().length > 0
  );
  const focusable = [menuToggle.value, ...panelLinks];
  const first = focusable[0];
  const last = focusable.at(-1);
  const active = document.activeElement;

  if (!focusable.includes(active as HTMLElement)) {
    event.preventDefault();
    first?.focus();
  } else if (event.shiftKey && active === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first?.focus();
  }
}

// Clear mobile-only state when the desktop navigation takes over.
let desktopNavigation: MediaQueryList | undefined;
function handleNavigationLayout(): void {
  if (!desktopNavigation?.matches || !menuOpen.value) return;
  const active = document.activeElement;
  const focusWasInMenu = active === menuToggle.value || (active instanceof Node && menuPanel.value?.contains(active));
  closeMenu();
  if (focusWasInMenu) menuPanel.value?.querySelector<HTMLElement>(".site-header__main-nav a")?.focus();
}
onMounted(() => {
  const wasOpen = fallbackMenu.value?.open;
  const summaryFocused = fallbackMenu.value?.querySelector("summary") === document.activeElement;
  enhanced.value = true;
  desktopNavigation = window.matchMedia("(min-width: 56rem)");
  desktopNavigation.addEventListener("change", handleNavigationLayout);
  window.addEventListener("keydown", handleNavigationKeys);
  if (wasOpen) menuOpen.value = true;
  else if (summaryFocused) void nextTick(() => menuToggle.value?.focus());
});

// Body scroll lock follows local state and is removed on teardown, even mid-navigation.
function setContentInert(inert: boolean): void {
  // The directory overlays the document; background links must not remain a second keyboard path.
  document.querySelectorAll<HTMLElement>("#main-content, .site-footer").forEach((element) => { element.inert = inert; });
}
watch(menuOpen, async (open) => {
  document.body.classList.toggle("nav-is-open", open);
  setContentInert(open);
  if (open) {
    await nextTick();
    if (menuOpen.value) menuPanel.value?.querySelector<HTMLElement>(".site-header__mobile-nav a")?.focus();
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleNavigationKeys);
  desktopNavigation?.removeEventListener("change", handleNavigationLayout);
  document.body.classList.remove("nav-is-open");
  setContentInert(false);
});
</script>

<template>
  <!-- Home branding and menu controls share one landmark; mobile and desktop link groups retain distinct accessible names. -->
  <header class="site-header" :class="{ 'is-enhanced': enhanced }">
    <div class="site-header__inner page-width">
      <a class="brand-mark" href="/" aria-label="Nari Nuna's Haven, home">
        <span class="brand-mark__emblem"><GhostieArt variant="wave" sizes="48px" loading="eager" /></span>
        <span class="brand-mark__wording">
          <strong>Nari <i>Nuna</i></strong>
          <small>The little world next door</small>
        </span>
      </a>

      <!-- Native disclosure works while scripts load or fail, without expanding the first paint. -->
      <details ref="fallbackMenu" class="site-header__fallback">
        <summary><Menu :size="22" aria-hidden="true" /><span class="sr-only">Browse Haven rooms</span></summary>
        <nav class="site-header__fallback-nav" aria-label="Haven rooms before enhancement">
          <a v-for="item in principalLinks" :key="item.href" :href="item.href" :aria-current="isCurrent(item.href) ? 'page' : undefined">
            {{ item.label }}
          </a>
        </nav>
      </details>

      <button
        ref="menuToggle"
        class="nav-toggle"
        type="button"
        :aria-expanded="menuOpen"
        aria-controls="primary-navigation"
        :aria-label="menuOpen ? 'Close navigation' : 'Open navigation'"
        @click="menuOpen = !menuOpen"
      >
        <X v-if="menuOpen" :size="22" aria-hidden="true" />
        <Menu v-else :size="22" aria-hidden="true" />
      </button>

      <div id="primary-navigation" ref="menuPanel" class="site-header__panel" :class="{ 'is-open': menuOpen }">
        <p class="site-header__mobile-context"><Sparkles :size="14" aria-hidden="true" /> Make yourself at home</p>
        <!-- Separate link groups let CSS switch layouts without rebuilding open-menu focus state. -->
        <nav class="site-header__mobile-nav" aria-label="Haven rooms">
          <a
            v-for="item in principalLinks"
            :key="item.href"
            :href="item.href"
            :aria-current="isCurrent(item.href) ? 'page' : undefined"
            @click="closeMenu"
          >
            <span>
              <strong>{{ item.shortLabel ?? item.label }}</strong>
              <small>{{ roomNoteFor(item.href) }}</small>
            </span>
          </a>
        </nav>

        <nav class="site-header__main-nav" aria-label="Primary navigation">
          <a
            v-for="item in principalLinks"
            :key="item.href"
            :href="item.href"
            :aria-current="isCurrent(item.href) ? 'page' : undefined"
            @click="closeMenu"
          >
            {{ item.shortLabel ?? item.label }}
          </a>
        </nav>

        <a class="site-header__live-link" :href="twitchUrl" target="_blank" rel="noreferrer noopener">
          <Radio :size="16" aria-hidden="true" />
          On Twitch
          <span class="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  </header>
</template>

<style scoped>
/* Header-only disclosure, brand and mobile directory. The desktop breakpoint must match the media-query listener above. */
/* The emblem owns one frame; nested artwork must fit its content box. */
.brand-mark__emblem {
  display: grid;
  width: 2.9rem;
  height: 2.9rem;
  flex: none;
  place-items: center;
  overflow: hidden;
  padding: 0.15rem;
  background: var(--bg-raised);
  border: 1px solid var(--storybook-rule);
  border-radius: 0.4rem;
}
.brand-mark__emblem :deep(.ghostie-art) {
  --ghostie-size: 100%;
  width: 100%;
  height: 100%;
  min-width: 0;
}
.brand-mark__emblem :deep(img) {
  width: 100%;
  height: 100%;
  max-height: 100%;
  padding: 0;
  object-fit: contain;
  background: none;
  border: 0;
  border-radius: 0;
}
.brand-mark__wording { display: grid; gap: 0.3rem; line-height: 1.05; }
.brand-mark__wording small { margin: 0; }
.site-header__mobile-context, .site-header__mobile-nav, .site-header__fallback { display: none; }
.site-header__main-nav > a { display: inline-flex; min-height: 2.75rem; align-items: center; }
@media (max-width: 55.99rem) {
  .site-header__main-nav { display: none; }
  .site-header__panel {
    min-height: calc(100dvh - var(--header-height));
    max-height: calc(100dvh - var(--header-height));
    overscroll-behavior: contain;
    padding-block-end: max(1.5rem, env(safe-area-inset-bottom));
    align-content: start;
  }
  .site-header__mobile-nav {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.55rem;
  }
  .site-header__mobile-context {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    color: var(--storybook-gold);
    font-family: var(--font-detail);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .site-header__mobile-context::after {
    flex: 1 1 auto;
    height: 1px;
    background: linear-gradient(90deg, var(--storybook-rule), transparent);
    content: "";
  }
  .site-header__mobile-nav > a {
    display: flex;
    min-height: 4.5rem;
    align-items: center;
    padding: 0.8rem 0.9rem;
    color: var(--story-copy);
    background: color-mix(in srgb, var(--story-surface) 76%, transparent);
    border: 1px solid var(--story-line);
    border-radius: 0.3rem;
    box-shadow: inset 0 1px rgb(255 239 215 / 7%);
    text-decoration: none;
    white-space: normal;
  }
  .site-header__mobile-nav > a > span {
    display: grid;
    gap: 0.18rem;
  }
  .site-header__mobile-nav > a strong {
    font-family: var(--font-display);
    font-size: 1.05rem;
    font-weight: 600;
    line-height: 1.1;
  }
  .site-header__mobile-nav > a small {
    color: var(--story-muted);
    font-size: 0.75rem;
    font-weight: 650;
    line-height: 1.3;
  }
  .site-header__mobile-nav > a:hover {
    background: var(--story-surface-soft);
    border-color: var(--storybook-gold);
  }
  .site-header__mobile-nav > a[aria-current="page"]::after { display: none; }
  .site-header__mobile-nav > a[aria-current="page"] {
    background: color-mix(in srgb, var(--story-surface-soft) 88%, transparent);
    border-color: color-mix(in srgb, var(--storybook-gold) 62%, var(--story-line));
    box-shadow: inset 0.2rem 0 var(--storybook-gold);
  }
}
@media (max-width: 30rem) {
  .brand-mark { gap: 0.5rem; }
  .brand-mark__emblem {
    width: 2.75rem;
    height: 2.75rem;
  }
  .brand-mark strong { display: grid; line-height: 0.9; }
  .brand-mark strong i { padding-inline-start: 0.55rem; }
}
@media (max-width: 24rem) {
  .site-header__mobile-nav { grid-template-columns: 1fr; }
  .site-header__mobile-nav > a { min-height: 4.25rem; }
}
.site-header__main-nav > a,
.site-header__live-link { font-size: 0.875rem; }
/* A compact native disclosure survives missing scripts without a hydration layout jump. */
@media (max-width: 55.99rem) {
  .site-header:not(.is-enhanced) .nav-toggle { display: none; }
  .site-header:not(.is-enhanced) .site-header__fallback { display: block; margin-left: auto; }
  .site-header__fallback > summary { display: grid; width: 2.75rem; height: 2.75rem; place-items: center; color: var(--text); background: var(--bg-raised); border: 1px solid var(--line); border-radius: 0.2rem; list-style: none; cursor: pointer; }
  .site-header__fallback > summary::-webkit-details-marker { display: none; }
  .site-header__fallback > nav { position: absolute; top: 100%; right: var(--page-gutter); left: var(--page-gutter); display: grid; grid-template-columns: 1fr; max-height: calc(100dvh - var(--header-height) - 1rem); gap: 0.4rem; padding: 1rem; overflow-y: auto; background: var(--bg); border: 1px solid var(--storybook-rule); box-shadow: var(--shadow-deep); }
  .site-header__fallback:not([open]) > nav { display: none; }
  .site-header__fallback > nav > a { min-height: 2.75rem; white-space: normal; }
}
/* One sign above all rooms; the Ghostie stays clear of navigation hit areas. */
.site-header { box-shadow: 0 0.3rem 1.5rem #10080c24; }
.site-header__inner { min-height: var(--header-height); }
.brand-mark { min-width: 0; flex: 0 1 auto; gap: 0.7rem; }
.brand-mark > span:last-child { min-width: 0; }
.brand-mark strong { overflow-wrap: anywhere; font-size: 1.4rem; }
.nav-toggle { flex: none; border-radius: 0.2rem; background: var(--bg-raised); }
.brand-mark small { color: var(--text-muted); font-size: 0.58rem; letter-spacing: 0.09em; }
.site-header__main-nav > a { border-radius: 0.2rem; }
.site-header__main-nav > a[aria-current="page"] { background: var(--bg-soft); }
.site-header__live-link { min-height: 2.75rem; border: 1px solid var(--storybook-rule); background: var(--bg-raised); border-radius: 0.2rem; }
@media (max-width: 55.99rem) {
  .site-header__mobile-nav > a { min-width: 0; }
  .site-header__mobile-nav > a strong, .site-header__mobile-nav > a small { overflow-wrap: anywhere; }
  .site-header__panel { border-top: 1px solid var(--storybook-rule); }
}
@media (max-width: 30rem) {
  .brand-mark strong { display: block; font-size: 1.3rem; }
  .brand-mark strong i { padding-inline-start: 0; }
  .brand-mark small { display: none; }
}
</style>
