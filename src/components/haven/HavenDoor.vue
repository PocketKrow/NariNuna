<script setup lang="ts">
// Presentation and focus owner for the three-knock sequence. The composable owns steps and image eligibility; opening is narrative, not access control.
import GhostieArt from "@/components/art/GhostieArt.vue";
import { ArrowUpRight, DoorClosed, Heart, HeartHandshake, ShieldCheck } from "@lucide/vue";
import { computed, nextTick, onMounted, ref } from "vue";
import { useHavenDoor } from "@/composables/useHavenDoor";

import { discordUrl } from "@/data/socials";

type DoorwayArt = { src: string; srcset: string };
defineProps<{ exterior: DoorwayArt; interior: DoorwayArt }>();
const porchSizes = "(min-width: 88rem) 652px, (min-width: 48rem) 46vw, (min-width: 34rem) 470px, 90vw";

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
    text: "One lantern’s glowing. See who stole my blanket? It’s okay to be a quiet Ghostie, too. Give us another knock.",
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
    // Keep the whole painting below the sticky header when it fits. On short
    // screens or with enlarged text, keep the focused invitation in view.
    const room = threshold.value;
    const invite = discordAction.value;
    invite?.focus({ preventScroll: true });
    if (room && room.offsetHeight + parseFloat(getComputedStyle(room).scrollMarginTop) <= window.innerHeight) {
      room.scrollIntoView({ block: "nearest" });
    } else {
      invite?.scrollIntoView({ block: "end" });
    }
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
    <div class="porch" :data-knocks="step">
      <!-- One responsive file supplies both the fixed stone surround and the hinged leaf. -->
      <img v-bind="exterior" :sizes="porchSizes" class="porch__wall" width="768" height="768" alt="" loading="lazy" decoding="async" />
      <span v-for="side in [1, 2]" :key="side" class="lamp" :class="{ 'lamp--lit': step >= side }" aria-hidden="true"></span>
      <!-- Reveal the same painting through the opening and across the whole scene. -->
      <figure v-if="loadInterior" class="haven-threshold__gathering" :aria-hidden="!isOpen ? 'true' : undefined">
        <img
          v-if="!roomFailed" v-bind="interior" :sizes="porchSizes" width="768" height="768" decoding="async"
          alt="Nari reaches out from the sofa between two Ghosties. A chair and a cup of tea are waiting by the fire."
          @error="roomFailed = true"
        />
        <Heart v-else class="porch__symbol" aria-hidden="true" />
      </figure>
      <div class="porch__arch">
        <button
          class="haven-threshold__door"
          type="button"
          :aria-label="isOpen ? 'The Haven doorway is open' : currentStage.action"
          :disabled="!enhanced || isOpen"
          @click="knockFromStory"
        >
          <span class="door-leaf">
            <DoorClosed class="porch__symbol" aria-hidden="true" />
            <img v-bind="exterior" :sizes="porchSizes" width="768" height="768" alt="" loading="lazy" decoding="async" draggable="false" />
            <span class="knocker" aria-hidden="true"></span>
            <span v-if="step > 0" :key="step" class="haven-threshold__knock-response" aria-hidden="true"></span>
          </span>
        </button>
      </div>
      <div v-if="step === 1 || step === 2" class="porch__guest" :class="{ 'porch__guest--awake': step === 2 }">
        <GhostieArt :variant="step === 1 ? 'sleeping' : 'peek'" sizes="110px" loading="eager" />
      </div>
    </div>

    <div class="welcome">
      <p class="eyebrow">{{ isOpen ? "Common room" : "Nari’s Haven" }} <span aria-hidden="true">✦</span> Discord</p>
      <div :key="step" class="welcome__story">
        <template v-if="!isOpen">
          <h3 id="haven-door-title">{{ currentStage.title }}<br /><em>{{ currentStage.reply }}</em></h3>
          <p v-if="enhanced">{{ currentStage.text }}</p>
        </template>
        <template v-else>
          <h3 id="haven-door-title">There you are!<br /><em>I saved you a seat.</em></h3>
          <p>That chair by the fire is yours. Talk games, show me your nails, or just curl up and lurk.</p>
        </template>
      </div>
      <ol v-if="enhanced && !isOpen" class="knocks" aria-label="Your three knocks at the Haven door">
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
        {{ step }} of {{ knocksRequired }} knocks. {{ isOpen ? "Welcome to the common room. I saved you a seat." : currentStage.text }}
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
  --porch-shade: #25141f;
  scroll-margin-top: calc(var(--header-height) + 0.75rem);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  overflow-wrap: anywhere;
  overflow: clip;
  background: radial-gradient(ellipse at 70% 35%, #4f2633, transparent 60%), var(--porch-shade);
  border: 1px solid var(--storybook-rule);
  border-radius: var(--radius-lg);
  box-shadow: 0 1.25rem 3rem #12081140;
}

/* Coordinates are percentages of the square porch master. The wall never moves.
   A matching, clipped copy on the leaf pivots about the painted left hinges. */
.porch {
  --jamb: 26.9cqw;
  --crown: 7.95cqw;
  --sill: 12.1cqw;
  /* The hinge must be edge-on before the room expands. Restore the arch first on reset. */
  --swing: 500ms;
  --restore-arch: 260ms;
  --arch: 50% 50% 0 0 / 28% 28% 0 0;
  container-type: inline-size;
  position: relative;
  isolation: isolate;
  aspect-ratio: 1;
  width: 100%;
}
.porch__wall {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.lamp {
  position: absolute;
  left: 11.8%;
  top: 37%;
  width: 30%;
  aspect-ratio: 0.76;
  translate: -50% -50%;
  pointer-events: none;
  background: radial-gradient(ellipse closest-side, #28152afd 0%, #371929db 24%, #28152a99 42%, transparent);
  transition: opacity 360ms ease;
}
.lamp + .lamp { left: 88.2%; }
.lamp--lit { opacity: 0; }
.porch__arch {
  position: absolute;
  inset: var(--crown) var(--jamb) var(--sill);
  overflow: hidden;
  border-radius: var(--arch);
}
.haven-threshold__gathering, .haven-threshold__door, .door-leaf, .door-leaf::after, .porch__arch::after {
  position: absolute;
  inset: 0;
  margin: 0;
  border: 0;
  padding: 0;
  width: 100%;
  height: 100%;
}
.haven-threshold__gathering {
  background: radial-gradient(ellipse at 50% 60%, #a9503e, #3f1c2d 72%);
  clip-path: inset(var(--crown) var(--jamb) var(--sill) round var(--arch));
  transition: clip-path var(--restore-arch) ease-in;
}
.haven-threshold--open .haven-threshold__gathering {
  clip-path: inset(0 round 0);
  transition: clip-path 560ms cubic-bezier(0.32, 0, 0.2, 1) var(--swing);
}
.haven-threshold__gathering > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
.porch__arch::after {
  content: "";
  border-radius: inherit;
  pointer-events: none;
  box-shadow: inset 0 0 1cqw #10040b99;
  transition: opacity 160ms ease var(--restore-arch);
}
.haven-threshold--open .porch__arch::after { opacity: 0; transition-delay: 300ms; }
.porch__arch:has(:focus-visible) { outline: 4px solid var(--focus); outline-offset: 3px; }
.haven-threshold__door {
  background: none;
  perspective: 95cqw;
  perspective-origin: left 52%;
  cursor: pointer;
}
.haven-threshold__door:disabled { cursor: default; }
.door-leaf {
  overflow: hidden;
  border-radius: var(--arch);
  background: #60252c;
  backface-visibility: hidden;
  transform-origin: left center;
  transition: transform var(--swing) cubic-bezier(0.22, 0.65, 0.27, 1);
  box-shadow: 0.6cqw 0 0 #4b2119, 1.2cqw 0 1.5cqw #15080cad;
}
.door-leaf img {
  position: absolute;
  width: 100cqw;
  height: 100cqw;
  max-width: none;
  left: calc(-1 * var(--jamb));
  top: calc(-1 * var(--crown));
}
.door-leaf::after {
  content: "";
  background: linear-gradient(90deg, #17081322, #190513b8);
  opacity: 0;
  transition: opacity 540ms ease;
}
@media (prefers-reduced-motion: no-preference) {
  .porch[data-knocks="0"] .door-leaf { transition-delay: var(--restore-arch); }
  .porch[data-knocks="1"] .door-leaf { animation: hinge-tap 290ms ease-out; }
  @keyframes hinge-tap {
    30% { transform: rotateY(2.5deg); }
    65% { transform: rotateY(0deg); }
    80% { transform: rotateY(0.6deg); }
  }
}
.porch[data-knocks="2"] .door-leaf { transform: rotateY(8deg); }
.porch[data-knocks="2"] .porch__arch::after {
  box-shadow: inset -1.2cqw -0.65cqw 1.8cqw #ffb758d9, inset 0 0 0.3cqw #ffcf85;
}
.haven-threshold--open .door-leaf { transform: rotateY(90deg); }
.haven-threshold--open .door-leaf::after { opacity: 1; }
.haven-threshold--open .haven-threshold__door {
  opacity: 0;
  transition: opacity 0s var(--swing);
  pointer-events: none;
}
.porch__symbol {
  position: absolute;
  width: 26%;
  height: auto;
  left: 37%;
  top: 42%;
  stroke-width: 1;
  color: var(--storybook-gold);
}
.knocker, .haven-threshold__knock-response {
  position: absolute;
  left: 50%;
  top: 48.6%;
  width: 28%;
  aspect-ratio: 1;
  translate: -50% -50%;
  border-radius: 50%;
  pointer-events: none;
}
.haven-threshold__door:is(:hover,:focus-visible) .knocker {
  box-shadow: 0 0 3cqw #ffb754bd, inset 0 0 1.5cqw #ffd48a;
}
.haven-threshold__knock-response {
  border: 2px solid #ffdfa9;
  box-shadow: 0 0 1cqw #ffb15177, inset 0 0 0.7cqw #ffb15144;
  animation: haven-knock-ring 480ms ease-out both;
}
@keyframes haven-knock-ring {
  from { scale: 0.8; opacity: 1; }
  to { scale: 2.6; opacity: 0; }
}
.porch__guest {
  position: absolute;
  width: 21%;
  left: 12%;
  bottom: 3%;
  aspect-ratio: 1;
  pointer-events: none;
  filter: drop-shadow(0 5px 5px #250c19a6);
}
.porch__guest--awake { left: auto; right: 12%; }
.actions .invite { scroll-margin-block-end: 1rem; margin-block-start: 1.5rem; }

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
.haven-threshold--open .welcome__story p { min-height: 0; }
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
/* Insert the final copy before measuring the invitation for focus. */
@media (prefers-reduced-motion: no-preference) {
  .welcome__story { animation: haven-story 160ms ease; }
  @keyframes haven-story { from { opacity: 0; } }
}

/* The native disclosure remains visible until Vue is ready. */
.haven-invitation-fallback { margin: 1rem auto; text-align: center; }
.haven-invitation-fallback summary { cursor: pointer; min-height: 2.75rem; padding: 0.75rem; color: var(--storybook-gold); }
.haven-invitation-fallback p { margin-block: 1rem; }

@media (max-width: 47.99rem) {
  .haven-threshold { gap: 0.5rem; padding-bottom: 1.5rem; }
  .porch {
    width: min(100%, 470px);
    margin-inline: auto;
    mask-image: linear-gradient(black 91%, transparent);
  }
  .welcome { padding-inline: 0.85rem; }
  .welcome .eyebrow, .welcome__story h3 { margin-block-end: 0.65rem; }
  .knocks { margin-block: 1rem; }
}
@media (max-width: 22rem) {
  .welcome .eyebrow { gap: 0.5rem; letter-spacing: 0.1em; }
  .welcome__story p { min-height: 4lh; }
  .actions .button { min-height: 3.5rem; font-size: 0.92rem; padding-inline: 0.6rem; }
}
@media (max-width: 47.99rem) and (max-height: 40rem) {
  .actions .invite { margin-block-start: 0.75rem; }
  .haven-threshold--open .eyebrow { display: none; }
}
@media (min-width: 33rem) and (max-width: 47.99rem) {
  .porch {
    mask-image: linear-gradient(black 91%, transparent), linear-gradient(90deg, transparent, black 10% 90%, transparent);
    mask-composite: intersect;
  }
}
@media (min-width: 48rem) {
  .haven-threshold { grid-template-columns: minmax(0, 52fr) minmax(0, 48fr); }
  .porch { mask-image: linear-gradient(90deg, black 88%, transparent); }
  .welcome { padding: 1.5rem 1.25rem 1.5rem 0.75rem; }
  .welcome__story h3 { font-size: clamp(2rem, 4vw, 3.65rem); }
}
@media (min-width: 48rem) and (max-width: 63rem) {
  .porch {
    mask-image: linear-gradient(90deg, black 88%, transparent), linear-gradient(transparent, black 8% 91%, transparent);
    mask-composite: intersect;
  }
}
@media (prefers-reduced-motion: reduce) {
  .haven-threshold .haven-threshold__gathering, .haven-threshold .haven-threshold__door, .door-leaf, .door-leaf::after, .lamp, .porch__arch::after { transition: none; }
  .haven-threshold__knock-response { display: none; animation: none; }
}
</style>
