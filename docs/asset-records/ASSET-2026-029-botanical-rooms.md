# ASSET-2026-029 — The Haven in bloom

Private review on `codex/sunlit-haven` under ADR-008. This continues [022](ASSET-2026-022-main-refinement.md) and the [third-knock common room](ASSET-2026-026-haven-common-room.md). The request was to carry its rich color through the site, with lavender, emerald foliage and soft highlights. The porch and the room revealed by the door keep their original illustrations and interaction.

## Inputs and approval

OpenAI image generation created the eight paintings below. The six scenes used the same two references as a set for each generation, in this order.

1. A lossless PNG conversion of the supplied model extraction `public/media/nari/nari-model-fullbody.webp` from record 015. This is the identity reference.
2. The project’s existing `src/assets/source/room-entrances/haven-common-room.png` from record 026 for the room, colors and Ghostie designs.

The desk pair and tea scene used only the second image. No outside references or private information were added. These are generated illustrations. They establish no canon, endorsements, real portfolio, qualifications or physical location. Keep the existing storybook environment credits and restrictions. Jake directs review. Nari’s likeness, exact ear and accessory details, complexion in lamplight and adoption need review, as do artist rights, derivative use, tools, ownership, credit terms, website use, social sharing and public release. No rights or publication decision is implied.

## Inventory and delivery

Original generated PNGs live under `src/assets/source/botanical/`. Each panorama measures 1774 × 887. The 1254 × 1254 desk pair supplies two edge crops. CSS places type on the shadowed side of each panorama and moves it below the illustration on phones. No new motion. All derivatives are local.

- `npm run artwork:prepare` maps the six stable scene and postcard keys to a single PNG per room. Content-addressed WebPs keep the 148,000 and 70,000 byte caps. The encoder searches a wider quality range for these high-detail scenes. Check the large candidate at native size before release.
- Astro builds two WebP desk crops and the 720 and 1200 pixel tea scene. The original porch is still the third Home link.
- The six 1200 × 630 JPEG cards under `public/media/storybook/share/botanical-*.jpg` use Sharp resize with right alignment and JPEG quality 84 (mozjpeg). Credits shares Haven’s card. Earlier social cards, originals and previous immutable assets remain available for rollback.
- Revert the botanical art change and its composition snapshots together to restore the previous review.

### Master SHA-256

```
a82f6413aae73427bc26c77ba3533268d9eae807332fe2343cc75340ec14bf51  src/assets/source/botanical/haven.png
f43f5b60c6a02a43c7f85119ade24d95fa1c6b67315492285f46599829cdd711  src/assets/source/botanical/home.png
39041a1fbf8f09651cb7f7beb1c583c2fde901828bcf4d88f7156d073766fad1  src/assets/source/botanical/meet.png
0d6dba7d8f40a84f710fa209fe9828477681c431dd50a9fe24db315e2a0f7c64  src/assets/source/botanical/nails.png
4c685b26eb46c6f241fcd6356164f465943ebf977fce89fdfbf4ea4747ae88dc  src/assets/source/botanical/streams.png
7c68a79dcc58d31e251fa1fb2accc02934e25d6288a515edaaef14b7b537a566  src/assets/source/botanical/twilight-desks.png
203533c82f68ed41df64cbb48984a3f880e61f1a0e71725d13ced0e41cc1f4fd  src/assets/source/botanical/welcome.png
0cf7c809d8d821eba5da4b3530776137568d3458fe1a2d75f46352dd1166343c  src/assets/source/botanical/work.png
```

## Generation briefs

The six room prompts each used this common direction followed by the room paragraph. Desks and welcome have independent prompts.

Create ONE new full-bleed panoramic illustration for Nari's Haven, very wide horizontal 2:1 landscape (ideally 1792x896). Reference 1 is the supplied character model; reference 2 is the visual target, the same adult Nari welcoming the viewer into her fantasy cottage. Match reference 2's exquisite luminous finely hand-painted storybook anime illustration, facial likeness, rich vivid colors and charm. IMPORTANT: asymmetric layout for desktop and mobile, Nari's lovely smiling face centered at x=72% of canvas width and y=32% of height, head large, ears inside frame, show her at generous scale from about hips up, her entire body and important props contained in RIGHT HALF. Left 45% is quieter shadowy architecture with botanical and color detail only, NO text. Single coherent scene all the way across, no borders, no lettering, no logo.
Nari is an adult with warm caramel tan complexion, sparkling emerald eyes, her exact asymmetric ears (one brown folded floppy dog ear viewer LEFT, one white-tufted triangular upright brown cat ear viewer RIGHT), little ribbons bells and gold stars in long wavy chocolate hair with vivid violet tips and blunt bangs. One big fluffy brown tail with purple tip. Her exact lavender off shoulder blouse with translucent billowing sleeves, black corset waist, ruffled violet tiered skirt, crescent neck jewelry and sun tattoo on viewer left shoulder. Heartfelt, wholesome, life-loving big sister. A small ivory Ghostie companion with a lilac skull pin, two tiny arms, glossy dark eyes, rosy cheeks like ref 2.
Crucial palette shift: a lush twilight botanical sanctuary. Vivid lavender and amethyst textiles, deep emerald ivy and jade foliage, abundant cascading purple wisteria, raspberry-red Japanese maple branches outside against blue-violet twilight, dusky rose and midnight plum shadows. Rich saturated jewel colors with restrained light, silky matte finish, coppery amber light from little brass lanterns, soft facial lighting. No glaring sun, no bright white skies, no muddy brown sepia. Beautiful cherry wood filigree, rose-and-crescent stained glass at twilight. Vary atmospheric depth, artfully grouped flowers.

### home

Home scene: Nari relaxing on a beautifully upholstered plum velvet sofa beneath a grand arched stained glass window. A broad, genuinely happy open smile, looking directly at us and reaching out with one welcoming hand palm up, inviting the viewer to sit. Little Ghostie beside her on far right hugging a pink heart. A lavender cushion embroidered with tiny golden stars and a chunky lilac throw. A glimpse to the left of a cozy softly lit stone fireplace, deep green plants and a bookshelf with enchanted trinkets. The mood is the joy of finding your way home.

### meet

Meet Nari: intimate candid moment at her botanical journal in a window seat. Resting her cheek on one hand with a tender amused closed-mouth smile, looking straight into viewer's eyes, leaning over an open scrapbook with pressed flowers, star charts, no words. A little Ghostie at her right brings her a tiny teacup. Ivy, emerald velvet cushions, lavender hydrangeas, hanging star ornaments, vintage telescope silhouetted on far left. Keep her face and ears entirely within the frame with breathing room.

### streams

Streaming desk: Nari is laughing out loud playing a game, looking slightly to the left at her monitor and holding a single violet video game controller with both hands at chest height. One vintage lilac broadcast microphone on a brass stand next to her. A companion Ghostie in lavender headphones on the right is tangled in a cable. Left is a small monitor seen from the back and bookshelves with plants. Rich cool emerald accents in the computer lights and green velvet gamer chair. Keep her face and both ears inside frame with breathing room.

### nails

Nail studio: Nari happily looking DOWN, in three-quarter view focused on painting a single practice nail on a little stand at a beautifully organized nail art workbench at right. Delicate fine brush in one hand. On the table are three jewel-like polish bottles of emerald, lilac and cranberry lacquer, a fan of nail swatch sticks, pink peonies, and a delighted little Ghostie at far right studying a polish bottle. Green glass and brass task lamp, an open cabinet of color bottles on the dim left. Clearly show her hands and the tabletop above the bottom 20%. Leave space above her ears.

### haven

Community room panorama: a candid cozy group scene of Nari seated leaning back happily on an emerald green velvet couch, cuddling a sweet sleeping Ghostie in a lavender blanket against her chest, smiling gently down to it. Another Ghostie laughing and peeking over her shoulder at far right. Small separate plate of star biscuits and cup of tea on the low table. A large ornate stone fireplace at left with a tiny fire, velvet curtains and purple wisteria arch over a rose-and-moon stained glass window on right. Keep her face at 72% across, allow space above ears. This is a tender moment.

### work

Correspondence desk: Nari is smiling warmly, engaged in writing a personal letter, holding a fountain pen to unlettered parchment on an old cherrywood secretary desk, her other hand resting on the paper. A cheerful Ghostie at the far right carries a little folded envelope with a heart-shaped seal. Green glass ink bottle, pressed lavender and a brass wax stamp. Through the tall window behind her see a tiny cozy village of amber dots in the distant violet hills. Quiet pigeonholes full of folded letters and a softly lit archway to left. Show the desk in lower third. Generous breathing space above her ears. No writing visible.

### desks

Create a square full bleed DIPTYCH, two different coordinated paintings, divided exactly at 50% width. NO gap, no borders, no text. Two independent 1:2 portrait panels, side-by-side. Character-free still life paintings of the desks in this house after sunset. NO humans, NO ghosts, NO characters or body parts. The attached image is for the room style and light only. Rich painterly anime fantasy, warm, magical, elegant, detailed. Each of the two desks framed at top by a hanging curtain of violet wisteria and emerald ivy against a deep blue violet twilight window with red autumn maple leaves, arch of stained glass with a gold crescent and pink rose. Use rich saturated colors in restrained twilight, deep peacock EMERALD jade green, lavender and raspberry, little brass lanterns, no white sky, no harsh glare. LEFT half features a beautifully detailed elegant violet streaming microphone with a gold grille and engraved star filigree on brass stand in CENTER of left image. Headphones on the corner of a monitor with a purple mountain wallpaper behind, jade green padded chair, star cookies next to a small teacup, hint of mechanical lavender keyboard. RIGHT half is a creative nail art tabletop, no electronics: three ornate jewel-like crystal bottles of EMERALD, vivid lavender and raspberry nail lacquer with shiny cylindrical gold caps on a wood vanity, a little fan of nail swatches, small brush, delicate pink peonies and tiny brass lantern in background. Main focal objects centered in middle vertical third of their own image. No lettering, no human figures.

### welcome

Paint ONE atmospheric panoramic 2:1 horizontal wide storybook anime fantasy background inside this exact room, a new different angle for a website. NO human characters or people, no writing, no frames. Only ONE sweet ivory little Ghostie spirit with sparkling eyes, tiny hands, lilac skull clip sitting hugging the pink heart like in the reference, on an upholstered emerald green settee ON LEFT THIRD looking toward viewer. Cozy intimate still life at eye level of seated guest looking toward two lavender china teacups with steam and plate of star cookies on a low table between two velvet seats in the foreground. Deep jade green upholstery, little lavender pillows embroidered with gold star constellations, fluffy throw blanket. Lovely arched pink rose and crescent stained-glass window center, red maple trees at blue violet twilight, crackling fire on the right, trails of violet wisteria mixed with deep emerald green hanging ivy and shelves of old books. Moody rich jewel-like color with a few soft amber lanterns, vivid lavender, velvety emerald, blackberry shade, no bright white lights. Match the intricately painted hand-crafted cozy welcoming aesthetic of the reference. No other characters.
