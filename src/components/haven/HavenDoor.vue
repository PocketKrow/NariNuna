<script setup lang="ts">
// Presentation and focus owner for the three-knock sequence. The composable owns steps and image eligibility; opening is narrative, not access control.
import GhostieArt from "@/components/art/GhostieArt.vue";
import ResponsiveArtwork from "@/components/art/ResponsiveArtwork.vue";
import { ArrowUpRight, DoorClosed, Heart, HeartHandshake, ShieldCheck } from "@lucide/vue";
import { computed, nextTick, onMounted, ref } from "vue";
import { useHavenDoor } from "@/composables/useHavenDoor";

import { environmentArtwork } from "@/data/artwork";
import { discordUrl } from "@/data/socials";

const { knocksRequired, step, threshold, loadInterior, prepareInterior, isOpen, knock, closeDoor } = useHavenDoor();
// The server-rendered disclosure survives disabled JavaScript or a failed island import.
const enhanced = ref(false);
onMounted(() => { enhanced.value = true; });
const storyAction = ref<HTMLButtonElement | null>(null);
const discordAction = ref<HTMLAnchorElement | null>(null);

// The same three knocks light the two lanterns, then reveal Nari and the Ghosties.
const stages = [
  {
    name: "First knock",
    title: "Knock, knock…",
    reply: "anyone home?",
    text: "Looking for our Discord? Give the door three knocks. I’m just inside, trying to get my blanket back from a Ghostie.",
    action: "Give the first knock"
  },
  {
    name: "Second knock",
    title: "Oh, hey!",
    reply: "I heard you.",
    text: "One lantern’s on. See who stole my blanket? It’s okay to be a quiet Ghostie, too. Give us another knock.",
    action: "Give the second knock"
  },
  {
    name: "Third knock",
    title: "Scoot over,",
    reply: "Ghosties!",
    text: "Both lanterns are lit. One last knock means you’ll be kind, respect a “no” and keep private things private.",
    action: "Promise kindness · third knock"
  }
] as const;

const currentStage = computed(() => stages[Math.min(step.value, knocksRequired - 1)]);
const progressLabels = ["Arrive", "Belong", "Promise"] as const;
const roomFailed = ref(false);

/** Either focused knock control transfers focus before its final action disappears or disables. */
async function knockFromStory(event: MouseEvent): Promise<void> {
  // Touch browsers may dispatch a click without focusing the door first.
  const shouldTransferFocus = step.value === knocksRequired - 1 &&
    (document.activeElement === storyAction.value || document.activeElement === event.currentTarget || event.detail > 0);
  knock();
  if (shouldTransferFocus) {
    await nextTick();
    discordAction.value?.focus();
  }
}

/** Return focus after reset only when the visitor activated the disappearing reset action. */
async function closeFromStory(): Promise<void> {
  const shouldTransferFocus = document.activeElement?.classList.contains("text-button") ?? false;
  closeDoor();
  if (shouldTransferFocus) {
    await nextTick();
    storyAction.value?.focus();
  }
}
</script>

<template>
  <section
    ref="threshold"
    class="haven-threshold"
    :class="{ 'haven-threshold--open': isOpen }"
    @focusin="prepareInterior"
    aria-labelledby="haven-door-title"
  >
    <div class="porch">
      <div class="porch__frame">
        <!-- Twin brass lamps are decorative. The ordered list conveys the same progress. -->
        <svg
          v-for="side in [1, 2]" :key="side" class="lamp" :class="{ 'lamp--lit': step >= side }"
          aria-hidden="true" viewBox="0 0 56 164" fill="none" stroke="currentColor" stroke-width="1.35"
        >
          <path d="M28 0v57m0 20v-8m0 74v13" />
          <path d="m28 55 4 7-4 7-4-7zM28 148l4 6-4 7-4-7z" fill="currentColor" />
          <circle cx="28" cy="79" r="5" />
          <path d="m8 99 6 36 14 8 14-8 6-36z" class="lamp__glass" />
          <path fill="#3b2024" d="M4 99q18-6 24-17 6 11 24 17l-2 3H6zm7 35h34l-4 5-13 5-13-5z" />
          <path d="m17 102 3 32m19-32-3 32M9 97h38M19 97l9-13 9 13" />
          <path class="lamp__flame" d="M28 106q1 6 5 12 4 10-5 13-9-3-5-13z" />
        </svg>
        <svg class="porch__crown" aria-hidden="true" viewBox="0 0 160 42" fill="currentColor">
          <path d="M80 0Q82 18 96 21Q82 24 80 42Q78 24 64 21Q78 18 80 0M54 16l4 5-4 5-4-5zm52 0 4 5-4 5-4-5z" />
          <path d="M1 38Q22 23 44 22M116 22q22 1 43 16" fill="none" stroke="currentColor" />
        </svg>
        <div class="porch__arch">
          <figure v-if="loadInterior" class="haven-threshold__gathering" :aria-hidden="!isOpen ? 'true' : undefined">
            <ResponsiveArtwork
              v-if="!roomFailed" :fallback-width="320" loading="eager" :artwork="environmentArtwork.havenDoorInterior"
              sizes="(min-width: 64rem) 360px, (min-width: 48rem) 30vw, 260px"
              alt="Nari reaches out to welcome you as a Ghostie offers a mug beside the fire."
              @error="roomFailed = true"
            />
            <Heart v-else class="porch__symbol" aria-hidden="true" />
          </figure>
          <button
            class="haven-threshold__door"
            type="button"
            :aria-label="isOpen ? 'The Haven doorway is open' : currentStage.action"
            :disabled="!enhanced || isOpen"
            @click="knockFromStory"
          >
            <DoorClosed class="porch__symbol" aria-hidden="true" />
            <slot />
            <span class="knocker" aria-hidden="true"></span>
          </button>
          <span v-if="step > 0" :key="step" class="haven-threshold__knock-response" aria-hidden="true"></span>
        </div>
        <div v-if="step === 1 || step === 2" class="porch__guest" :class="{ 'porch__guest--awake': step === 2 }">
          <GhostieArt :variant="step === 1 ? 'sleeping' : 'peek'" sizes="110px" loading="eager" />
        </div>
      </div>
    </div>

    <div class="welcome">
      <p class="eyebrow">Nari’s Haven <span aria-hidden="true">✦</span> Discord</p>
      <Transition name="haven-story" mode="out-in">
        <div :key="step" class="welcome__story">
          <template v-if="!isOpen">
            <h3 id="haven-door-title">{{ currentStage.title }}<br /><em>{{ currentStage.reply }}</em></h3>
            <p v-if="enhanced">{{ currentStage.text }}</p>
          </template>
          <template v-else>
            <h3 id="haven-door-title">There you are!<br /><em>I saved you a seat.</em></h3>
            <p>Come tell us what you’re playing, show off your latest nails, or just curl up and lurk. I’m glad you made it in.</p>
          </template>
        </div>
      </Transition>
      <ol v-if="enhanced" class="knocks" aria-label="Your three knocks at the Haven door">
        <li
          v-for="index in knocksRequired" :key="index"
          :class="{ 'is-answered': step >= index }"
          :aria-label="`${stages[index - 1].name}: ${progressLabels[index - 1]}, ${step >= index ? 'answered' : 'waiting'}`"
          :aria-current="!isOpen && step === index - 1 ? 'step' : undefined"
        >
          <span aria-hidden="true">{{ step >= index ? "✓" : index }}</span>
          {{ progressLabels[index - 1] }}
        </li>
      </ol>
      <p v-if="enhanced" class="sr-only" role="status">
        {{ step }} of {{ knocksRequired }} knocks. {{ isOpen ? "Welcome to the Haven." : currentStage.text }}
      </p>
      <div class="actions" :hidden="!enhanced">
        <button v-if="!isOpen" ref="storyAction" class="button button--ember haven-threshold__action" type="button" :disabled="!enhanced" @click="knockFromStory">
          <ShieldCheck v-if="step === 2" :size="19" aria-hidden="true" />
          <HeartHandshake v-else :size="19" aria-hidden="true" />
          {{ currentStage.action }}
        </button>
        <template v-else>
          <a ref="discordAction" class="button haven-threshold__action invite" :href="discordUrl" target="_blank" rel="noreferrer noopener">
            Enter Nari's Haven on Discord
            <ArrowUpRight :size="18" aria-hidden="true" />
            <span class="sr-only"> (opens in a new tab)</span>
          </a>
          <button class="text-button" type="button" @click="closeFromStory">Close the door behind me</button>
        </template>
      </div>
      <details v-if="!enhanced" class="haven-invitation-fallback">
        <summary>Read the values? Open the community invitation</summary>
        <p>Come tell us what you’re playing or just curl up and lurk. I saved you a seat.</p>
        <a class="button invite" :href="discordUrl" target="_blank" rel="noopener noreferrer">
          Join Nari's Haven on Discord<span class="sr-only"> (opens in a new tab)</span>
        </a>
      </details>
    </div>
  </section>
</template>

<style scoped>
.haven-threshold {
  display: grid;
  align-items: center;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.75rem;
  padding-block: clamp(2rem, 4vw, 3.5rem);
  border-block: 1px solid var(--storybook-rule);
  background: radial-gradient(ellipse at 50% 35%, #70384755, transparent 66%);
  overflow-wrap: anywhere;
}

/* The closed door is the same painting as the entrance on Home. Keep the
   aperture proportional so the ripple stays on the brass knocker. */
.porch {
  display: grid;
  place-items: center;
  position: relative;
  isolation: isolate;
  padding-block: 1.25rem 0.75rem;
  background: radial-gradient(ellipse closest-side, #ffb16442, #b3584222 76%, transparent);
}
.porch__frame {
  --brass: #e9b878;
  --curve: 50% 50% 0 0 / 30% 30% 0 0;
  width: min(60%, 240px);
  aspect-ratio: 3 / 5;
  position: relative;
  border-radius: var(--curve);
  box-shadow: 0 0 0 3px #341924, 0 0 0 4px var(--brass), 0 0 0 10px #472732,
    0 0 0 11px #ac7250, 0 1rem 3rem #10061299;
}
.porch__frame::before,
.porch__frame::after {
  content: "";
  position: absolute;
  pointer-events: none;
}
.porch__frame::before {
  inset: -6% -11% 0;
  border-radius: 50% 50% 0 0 / 35% 35% 0 0;
  border: 1px solid #ffce9844;
  mask-image: linear-gradient(transparent 0%, black 10% 40%, transparent 95%);
}
.porch__frame::after {
  inset: 100% -11% auto;
  height: 3%;
  border-radius: 4px;
  box-shadow: 0 5px 12px #130c16aa;
  background: linear-gradient(#dc9a68 0 8%, #885135 10% 25%, #49232a 28% 54%, #a16347 58% 65%, #351924 70%);
}
.porch__crown {
  position: absolute;
  width: 60%;
  left: 20%;
  top: -8%;
  color: var(--storybook-gold);
  filter: drop-shadow(0 2px 5px #39131b);
  z-index: 1;
}
.lamp {
  position: absolute;
  width: 19%;
  top: 3%;
  right: 111%;
  color: #d39569;
  --glass: #452431;
  --fire: #da9064;
}
.lamp + .lamp { left: 111%; right: auto; }
.lamp__glass { fill: var(--glass); }
.lamp__flame { fill: var(--fire); stroke: none; }
.lamp--lit {
  --glass: #ffab4b;
  --fire: #fffae0;
  color: #ffe0a1;
  filter: drop-shadow(0 0 9px #ff943a);
}
.lamp--lit .lamp__glass { filter: drop-shadow(0 0 15px #ff9636); }
.porch__arch {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 60%, #a9503e, #3f1c2d 72%);
}
.haven-threshold__door,
.haven-threshold__gathering {
  position: absolute;
  inset: 0;
  height: 100%;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  border-radius: inherit;
}
.haven-threshold__door {
  cursor: pointer;
  clip-path: inset(0 0 0 0);
  transition: clip-path 620ms var(--ease-out), opacity 430ms ease;
}
.haven-threshold__door:disabled { cursor: default; }
.porch__frame:has(.haven-threshold__door:focus-visible) {
  outline: 4px solid var(--focus);
  outline-offset: 14px;
}
.haven-threshold__door :deep(img), .haven-threshold__gathering > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 33%;
}
.haven-threshold__gathering { display: grid; place-items: center; }
.porch__symbol {
  position: absolute;
  width: 26%;
  height: auto;
  left: 37%;
  top: 42%;
  stroke-width: 1;
  color: var(--storybook-gold);
}
.haven-threshold__door :deep(img) { position: relative; }
.haven-threshold--open .haven-threshold__door { clip-path: inset(0 0 0 100%); opacity: 0; pointer-events: none; }
.knocker, .haven-threshold__knock-response {
  position: absolute;
  left: 74%;
  top: 26%;
  width: 17%;
  aspect-ratio: 1;
  translate: -50% -50%;
  border: 1px solid #ffdfa9cf;
  border-radius: 50%;
  box-shadow: 0 0 13px #ffb15177, inset 0 0 9px #ffb15144;
  pointer-events: none;
}
.haven-threshold__door:is(:hover,:focus-visible) .knocker {
  border-color: var(--cream);
  box-shadow: 0 0 22px #ffc677, inset 0 0 12px #ffcb78;
}
.haven-threshold__knock-response { animation: haven-knock-ring 540ms ease-out both; }
@keyframes haven-knock-ring {
  from { scale: 0.8; opacity: 1; }
  to { scale: 3.2; opacity: 0; }
}
.porch__guest {
  position: absolute;
  z-index: 1;
  width: 42%;
  left: -23%;
  bottom: -5%;
  aspect-ratio: 1;
  pointer-events: none;
  filter: drop-shadow(0 5px 5px #250c19a6);
}
.porch__guest--awake { left: auto; right: -23%; }

.welcome { text-align: center; min-width: 0; }
.welcome .eyebrow {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 0 0 1rem;
  color: var(--storybook-gold);
  font-size: 0.8rem;
  letter-spacing: 0.14em;
}
.welcome__story h3 {
  color: var(--cream);
  font: 560 clamp(2rem, 7.8vw, 3rem)/1.05 var(--font-display);
  letter-spacing: -0.04em;
  margin: 0 0 1rem;
}
.welcome__story em { color: var(--rose); font-weight: 500; }
.welcome__story p, .haven-invitation-fallback p {
  max-width: 40ch;
  margin: 0 auto;
  font-size: clamp(1rem, 1.35vw, 1.15rem);
  line-height: 1.55;
  color: var(--text-muted);
  text-wrap: balance;
}
.welcome__story p { min-height: 3lh; }
.knocks {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  max-width: 20rem;
  padding: 0;
  list-style: none;
  margin: 1.5rem auto;
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-weight: 750;
}
.knocks li { display: grid; position: relative; justify-items: center; gap: 0.35rem; }
.knocks li + li::before {
  content: "";
  position: absolute;
  width: calc(100% - 2.5rem);
  height: 1px;
  top: 0.95rem;
  right: calc(50% + 1.25rem);
  background: var(--storybook-rule);
}
.knocks span {
  display: grid;
  place-items: center;
  width: 1.9rem;
  height: 1.9rem;
  border-radius: 50%;
  border: 1px solid var(--storybook-rule);
}
.knocks [aria-current] { color: var(--storybook-gold); }
.knocks [aria-current] span { border-color: currentColor; box-shadow: 0 0 0 4px #ffc07515; }
.knocks .is-answered span { background: var(--storybook-gold); color: var(--ink); }
.knocks .is-answered::before { background: var(--storybook-gold); }
.actions:not([hidden]) { display: grid; justify-items: center; gap: 0.25rem; }
.actions .button, .haven-invitation-fallback .button {
  min-height: 3.25rem;
  font-size: 1rem;
  max-width: 100%;
  white-space: normal;
}
.actions .button { width: min(100%, 19.5rem); padding-inline: 0.85rem; text-wrap: balance; }
.actions .button svg { flex-shrink: 0; }
.actions .text-button { min-height: 2.75rem; font-size: 0.95rem; }
.invite { background: var(--lavender); color: var(--ink); }
.invite:hover { background: var(--cream); }
.haven-story-enter-active { transition: opacity 160ms ease; }
.haven-story-enter-from { opacity: 0; }

/* The native disclosure remains visible until Vue is ready. */
.haven-invitation-fallback { margin: 1rem auto; text-align: center; }
.haven-invitation-fallback summary { cursor: pointer; min-height: 2.75rem; padding: 0.75rem; color: var(--storybook-gold); }
.haven-invitation-fallback p { margin-block: 1rem; }

@media (max-width: 47.99rem) {
  .haven-threshold { gap: 1.25rem; padding-block: 1.5rem; }
  .porch__frame { width: min(60%, 240px, max(164px, 23svh)); }
  .welcome .eyebrow, .welcome__story h3 { margin-block-end: 0.65rem; }
  .knocks { margin-block: 1rem; }
}
@media (max-width: 22rem) {
  .welcome__story p { min-height: 4lh; }
  .actions .button { min-height: 3.5rem; font-size: 0.92rem; padding-inline: 0.6rem; }
}
@media (min-width: 48rem) {
  .haven-threshold {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    background: radial-gradient(ellipse at 25% 48%, #74374b66, transparent 61%);
  }
  .porch__frame { width: min(60%, 312px); }
  .welcome { padding: 1rem 0.5rem; }
  .welcome__story h3 { font-size: clamp(2rem, 4vw, 3.65rem); }
}
@media (prefers-reduced-motion: reduce) {
  .haven-threshold__door, .haven-story-enter-active { transition: none; }
  .haven-threshold__knock-response { display: none; animation: none; }
}
</style>
