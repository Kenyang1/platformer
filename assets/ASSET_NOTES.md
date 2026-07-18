# Moonbound asset manifest

The art in this folder was created with the built-in image-generation tool. Transparent assets were generated on a flat chroma-key plate, processed with the imagegen skill's `remove_chroma_key.py` helper, alpha-validated, trimmed, and downscaled for Canvas rendering.

## Runtime files

- `generated/moon-background-game.png` — 960×540 lunar backdrop
- `generated/moon-platform-strip.png` — 168×40 reusable platform strip
- `generated/sheets/astronaut-sheet.png` — 224×80 sheet; four 56×80 cells: idle, run A, run B, jump
- `generated/sheets/moon-crawler-sheet.png` — 116×32 sheet; two 58×32 patrol cells
- `generated/sheets/oxygen-cell-sheet.png` — 112×28 sheet; four 28×28 rotation cells
- `generated/crystal-spikes-sprite.png` — 44×30 hazard sprite
- `generated/relay-beacon-sprite.png` — 50×140 goal sprite

High-resolution cutouts are retained beside the runtime files. Original chroma plates are under `source/`. Rebuild the fixed-cell sheets with `scripts/build_sprite_sheets.py`.

```powershell
python -m pip install -r scripts/requirements.txt
python scripts/build_sprite_sheets.py
```

## Exact prompts

### Lunar background

```text
Use case: stylized-concept
Asset type: 2D platformer parallax environment background
Primary request: create a polished pixel-art lunar landscape background for a side-scrolling platformer set on the Moon
Scene/backdrop: deep near-black navy space filled with sparse small crisp stars, a small luminous blue-and-white Earth far away in the sky, distant layered crater rims and lunar mountain ridges along the low horizon
Subject: the Moon's empty distant landscape only; subtle foreground crater textures near the bottom edge, with broad playable-looking visual space above
Style/medium: premium hand-crafted 16-bit pixel art, crisp square pixels, disciplined clusters, subtle dithering, no painterly blur, no vector look
Composition/framing: exact 16:9 wide landscape canvas, straight side-on platformer view, seamless-feeling horizontal composition suitable as a full-canvas parallax background; keep the center readable and uncluttered
Lighting/mood: cold silver moonlight, calm lonely wonder, strong silhouettes, restrained cinematic contrast
Color palette: near-black navy, charcoal, slate gray, cool silver, muted blue, tiny off-white star highlights
Materials/textures: dusty cratered regolith and layered rocky ridges rendered in pixel clusters
Constraints: background only; no astronaut or other character; no platforms or floating gameplay ledges; no spacecraft; no buildings; no text; no user interface; no logos; no watermark; no borders; Earth must remain small and distant; preserve generous open sky
```

### Moon platform

```text
Use case: stylized-concept
Asset type: reusable 2D platformer ground ledge sprite for transparent background extraction
Primary request: create one long moon platform tile: a clean horizontal regolith ledge with a perfectly level walkable top and rugged dark rock underside
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for local background removal
Subject: exactly one isolated horizontal platform slab, approximately 4:1 width-to-height silhouette; pale gray dusty lunar regolith along the top quarter, small pixel-art pebbles and shallow crater nicks, layered charcoal and slate-gray rock underside tapering into a few angular chunks; both ends neatly cut and reusable as a game platform
Style/medium: premium hand-crafted 16-bit pixel art, crisp square pixels, disciplined clusters, limited palette, no painterly blur, no vector smoothing
Composition/framing: centered side-view sprite, perfectly horizontal flat top edge, generous #00ff00 padding on every side, platform entirely inside frame and not touching any border
Lighting/mood: subtle cool moonlight only on the subject, high gameplay readability
Color palette: pale cool gray regolith, medium slate stone, deep charcoal underside; do not use green or near-green anywhere in the platform
Materials/textures: dusty granular top layer, chunky fractured rock strata below
Constraints: background must be exactly one uniform flat #00ff00 color with no shadows, gradients, texture, reflections, floor plane, lighting variation, vignette, noise, or speckles; crisp separated silhouette; no cast shadow; no contact shadow; no glow; no reflection; no extra rocks detached from the main slab; no characters; no text; no logos; no watermark; only one platform subject
Avoid: perspective view, curved top, floating islands, grass, moss, green pixels, scenery, stars, multiple platforms
```

The chosen platform source received this proportion-only correction:

```text
Use case: precise-object-edit
Asset type: reusable 2D platformer ground ledge sprite for transparent background extraction
Input images: Image 1: edit target, the previously generated moon platform on green
Primary request: change only the platform proportions so its visible silhouette is approximately 4.2:1 width-to-height; make the ledge noticeably shorter horizontally and thicker vertically while keeping one perfectly flat walkable top
Scene/backdrop: preserve a perfectly flat solid #00ff00 chroma-key background
Style/medium: preserve the same premium hand-crafted 16-bit pixel-art style, crisp square pixels, palette, pale dusty regolith top, and dark fractured rock underside
Composition/framing: one centered side-view platform with generous uniform green padding on all sides, subject entirely inside frame and touching no border
Constraints: preserve the lunar material design and horizontal top edge; background must be exactly one uniform flat #00ff00 with no shadows, gradients, texture, reflections, floor plane, lighting variation, vignette, noise, or speckles; no cast shadow; no contact shadow; no glow; no detached rocks; no green or near-green pixels in the subject; no characters; no scenery; no text; no logos; no watermark; exactly one platform
Avoid: 7:1 or extra-wide thin silhouette, perspective, curved top, multiple platforms
```

### Astronaut

```text
Use case: stylized-concept
Asset type: 2D platformer main-character sprite
Primary request: a charming lone astronaut explorer for a moon platformer
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for background removal
Subject: full-body astronaut in a compact white EVA suit, large rounded helmet with a deep navy-blue reflective visor, small life-support backpack, short sturdy boots, subtle cyan suit lights and a tiny warm-orange mission patch; clean readable silhouette
Style/medium: premium hand-painted pixel art, crisp 32-bit era game sprite aesthetic, chunky intentional pixels, limited shading, no antialias haze
Composition/framing: one single character only, centered, standing in a neutral three-quarter side-facing hero pose, entire body visible, generous empty padding on every side
Lighting/mood: cool lunar rim light, optimistic and adventurous
Color palette: lunar white, cool gray, navy, cyan accents, tiny orange accent
Constraints: background must be one perfectly uniform #00ff00 color with no shadows, gradients, texture, reflections, floor plane, or lighting variation; keep subject fully separated from background with crisp edges; do not use #00ff00 anywhere in the subject; no cast shadow; no contact shadow; no reflection; no text; no watermark; no sprite sheet; no extra objects; exactly one astronaut
```

### Moon crawler

```text
Use case: stylized-concept
Asset type: 2D platformer enemy sprite
Primary request: a small hostile lunar crawler creature for a moon platformer
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for background removal
Subject: one squat four-legged moon creature with a low wide body, dark violet rocky shell, two glowing magenta eyes, tiny pale-gray claws, cute but clearly hazardous, simple readable silhouette
Style/medium: premium hand-painted pixel art, crisp 32-bit era game sprite aesthetic, chunky intentional pixels, limited shading, no antialias haze
Composition/framing: exactly one creature, centered, full body in side view facing right, generous empty padding on every side
Lighting/mood: cool lunar rim light, playful sci-fi danger
Color palette: dark violet, charcoal, magenta glow, pale gray
Constraints: background must be one perfectly uniform #00ff00 color with no shadows, gradients, texture, reflections, floor plane, or lighting variation; keep subject fully separated with crisp edges; do not use #00ff00 in subject; no cast shadow; no contact shadow; no reflection; no text; no watermark; no extra objects; exactly one creature
```

### Oxygen cell

```text
Use case: stylized-concept
Asset type: 2D platformer collectible sprite
Primary request: a glowing oxygen-energy capsule collectible for an astronaut moon platformer
Scene/backdrop: perfectly flat solid #ff00ff chroma-key background for background removal
Subject: exactly one compact floating circular oxygen cell, cyan-blue glass center with a bright white O2-style molecular symbol made only from two connected circles (no letters), silver mechanical rim, tiny warm-gold energy tabs, strong readable silhouette
Style/medium: premium hand-painted pixel art, crisp 32-bit era game sprite aesthetic, chunky intentional pixels, limited shading
Composition/framing: one single collectible centered, front view, generous empty padding on every side
Lighting/mood: luminous, valuable, optimistic sci-fi
Color palette: bright cyan, deep blue, silver, white, small warm-gold accent
Constraints: background must be one perfectly uniform #ff00ff color with no shadows, gradients, texture, reflections, floor plane, or lighting variation; keep subject fully separated with crisp edges; do not use #ff00ff in subject; no cast shadow; no contact shadow; no text; no letters; no watermark; no extra objects; exactly one collectible
```

### Relay beacon

```text
Use case: stylized-concept
Asset type: 2D platformer level-goal sprite
Primary request: a tall lunar mission relay beacon that an astronaut reaches to finish a level
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for background removal
Subject: exactly one slender science beacon on a compact moon base, sturdy silver mast, dark navy equipment housing, glowing cyan vertical core, small orange antenna light at the top, angled side antenna dish, unmistakable goal landmark
Style/medium: premium hand-painted pixel art, crisp 32-bit era game sprite aesthetic, chunky intentional pixels, limited shading
Composition/framing: one single tall beacon centered, full object from base to antenna visible, front three-quarter view, generous empty padding
Lighting/mood: cool lunar rim light, inviting mission-complete glow
Color palette: silver, cool gray, navy, cyan glow, small orange accent
Constraints: background must be one perfectly uniform #00ff00 color with no shadows, gradients, texture, reflections, floor plane, or lighting variation; keep subject fully separated with crisp edges; do not use #00ff00 in subject; no cast shadow; no contact shadow; no reflection; no text; no flags; no watermark; no extra objects; exactly one beacon
```

### Crystal spikes

```text
Use case: stylized-concept
Asset type: 2D platformer hazard sprite
Primary request: a short cluster of razor-sharp alien moon crystals used as a ground spike hazard
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for background removal
Subject: exactly one compact horizontal cluster of five jagged crystals rising from a thin charcoal moon-rock base, tallest crystal in the middle, bright magenta-violet cores and pale lavender edge highlights, unmistakably dangerous silhouette
Style/medium: premium hand-painted pixel art, crisp 32-bit era game sprite aesthetic, chunky intentional pixels, limited shading
Composition/framing: one single low wide hazard cluster centered, straight-on side view, full silhouette visible, generous empty padding
Lighting/mood: eerie neon lunar glow
Color palette: magenta, violet, charcoal, pale lavender
Constraints: background must be one perfectly uniform #00ff00 color with no shadows, gradients, texture, reflections, floor plane, or lighting variation; keep subject fully separated with crisp edges; do not use #00ff00 in subject; no cast shadow; no contact shadow; no reflection; no text; no watermark; no extra objects; exactly one hazard cluster
```

## Animation pose prompts

The astronaut and crawler pose sources were generated with their original high-resolution cutouts as identity/style references. The oxygen-cell sheet uses deterministic quarter-turn rotations of the original cutout.

### Astronaut run A

```text
Use case: identity-preserve
Asset type: high-resolution game character animation pose
Input images: Image 1 is the identity and visual-style reference only.
Primary request: Create one new animation frame of the exact same astronaut from Image 1, facing and moving toward the viewer's right.
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for local background removal.
Subject: exactly one full-body astronaut. Pose phase A: the astronaut's LEFT boot and leg stride forward toward screen-right, the astronaut's RIGHT boot and leg extend back toward screen-left; use the natural opposite arm swing, with the astronaut's RIGHT arm forward toward screen-right and LEFT arm back toward screen-left. Convey a clear low-gravity moon walk/run stride while keeping the torso controlled and readable.
Style/medium: match Image 1 exactly: polished high-resolution pixel-art game sprite, the same deliberate square pixels, crisp clusters, shading, outline treatment, detail density, and finish.
Composition/framing: same three-quarter right-facing camera angle, scale, proportions, and visual weight as Image 1; center the single astronaut; show the entire helmet, backpack, gloves, legs, and both boots; generous even padding; no crop.
Color/material invariants: preserve exactly the same white and light-gray suit, dark gray joints and gloves, deep navy-blue glossy visor with cyan-blue highlights, cyan hardware lights, gray backpack, chest module, belt, boot design, and orange mission patch on the upper arm. Keep the orange mission patch present, visible, and unchanged.
Constraints: change only the limb pose required for gait phase A; do not redesign the character; preserve the exact helmet/visor design, backpack, suit panels, chest control box, belt, patch, colors, proportions, body build, and pixel-art identity. The background must be one uniform #00ff00 with no shadows, gradients, texture, reflections, floor plane, or lighting variation. Keep crisp separated edges. Do not use #00ff00 anywhere in the astronaut.
Avoid: extra characters, multiple poses, sprite sheet, duplicated limbs, missing limbs, floating props, moon surface, cast shadow, contact shadow, reflection, motion blur, glow outside the silhouette, text, logo, watermark, border, or extra objects.
```

### Astronaut run B correction

```text
Use case: precise-object-edit
Asset type: high-resolution game character animation pose
Input images: Image 1 is the edit target for gait phase B. Image 2 is the authoritative identity/style reference.
Primary request: Correct only the limb arrangement in Image 1 so it becomes the opposite walking phase. Keep the exact same astronaut, pixel-art rendering, chroma background, framing, scale, torso, helmet, visor, backpack, suit equipment, colors, and proportions.
Critical screen-space arm edit: the arm with the clearly visible ORANGE MISSION PATCH currently hangs behind on the left side of Image 1. Move that entire orange-patch arm FORWARD across/in front of the torso toward SCREEN-RIGHT. Its glove must end to the right of the chest module, clearly leading the stride. Move the other arm, which has no orange patch and currently reaches screen-right, BACK behind the torso toward SCREEN-LEFT, with its glove near the backpack side. The two arms must visibly swap their forward/back screen positions. Keep the orange patch visible and unchanged on the forward arm.
Critical screen-space leg edit: the leg associated with the non-patch side must stride forward toward SCREEN-RIGHT, while the leg associated with the orange-patch side must extend back toward SCREEN-LEFT. Make this alternate clearly from gait phase A.
Scene/backdrop: retain a perfectly flat, uniform solid #00ff00 chroma-key background with no shadows, gradients, floor, texture, or lighting variation. Do not use #00ff00 in the astronaut.
Constraints: exactly one astronaut; full body; right-facing; no crop; no redesigned equipment; no extra or missing limbs; change only the arms and legs needed for the opposite gait phase; preserve the orange patch, helmet, visor, backpack, chest module, belt, boots, cyan lights, white/gray suit, navy visor, and pixelated shading.
Avoid: leaving the orange-patch arm hanging on screen-left; leaving the non-patch arm reaching screen-right; repeating Image 1's limb arrangement; multiple poses; sprite sheet; extra objects; shadow; reflection; motion blur; text; watermark.
```

### Astronaut jump

```text
Use case: identity-preserve
Asset type: high-resolution 2D platformer character animation pose source
Input images: Image 1: identity and pixel-art style reference for the astronaut
Primary request: Create one new airborne moon-jump animation frame of the exact same astronaut from Image 1, facing right. Change only the body pose and backdrop: the astronaut is suspended in midair with both knees bent and tucked slightly, both boots clearly lifted, and both arms raised slightly for balance.
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for local background removal. The entire background must be one uniform #00ff00 color with no shadows, gradients, texture, reflections, floor plane, horizon, or lighting variation.
Subject: exactly one full-body astronaut, fully visible from helmet to boot soles, with generous clear padding on every side. Preserve the exact character identity: same oversized white helmet and rounded navy-blue reflective visor, same white and light-gray EVA suit, same rectangular backpack, same dark gray gloves and boot soles, same proportions and silhouette language, same cyan illuminated hardware details, and same orange circular mission patch on the upper arm. Preserve the reference's orientation and make the astronaut unambiguously face screen-right.
Style/medium: match Image 1 exactly: polished chunky pixel art, deliberate square pixel clusters, crisp stepped edges, limited retro game palette, strong dark navy outlines, identical shading language and detail density. This must look like the next frame from the same character animation set, not a redesign and not smooth vector art.
Composition/framing: one centered isolated full-body character; airborne pose; knees bent/tucked slightly; boots off the ground and separated enough to read cleanly; arms raised slightly for balance; no cropping.
Lighting/mood: preserve the reference's highlights, cyan glow, navy visor reflections, and clean neutral lighting.
Constraints: change only the pose and background. Preserve suit design, visor, helmet, backpack, colors, proportions, pixel scale, cyan lights, orange mission patch, materials, and rendering style. Exactly one astronaut. Full body. No ground, no contact shadow, no cast shadow, no reflection, no text, no watermark, no objects, no scenery, no moon surface, no stars, no effects. Do not use #00ff00 or similar bright chroma green anywhere inside the astronaut. Keep crisp edges with a clean gap between the subject and backdrop.
```

### Moon crawler step

```text
Use case: identity-preserve
Asset type: alternate patrol animation frame for a 2D platformer enemy sprite
Input images: Image 1 is the sole identity and pixel-art style reference for the moon crawler; do not edit or composite the reference itself, generate one new matching frame.
Primary request: Create the exact same right-facing moon crawler from Image 1 in one alternate walking gait. Change only the limb pose: extend the front/right claw and foreleg farther forward, compress and tuck the rear/left claws closer under the body, and lower the body slightly as if weight is shifting during a patrol step.
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for local background removal. The background must be exactly one uniform green color with no shadows, gradients, texture, reflections, floor plane, or lighting variation.
Subject: one crawler only, full body fully visible, facing right. Preserve the exact identity from Image 1: same individual purple shell stones in the same arrangement and shapes, same dark violet body, same lavender highlights, same pale stone claws, same two bright magenta eyes and facial structure, same proportions, silhouette language, scale, viewing angle, and pixel-art rendering.
Style/medium: crisp polished pixel art matching Image 1 exactly; chunky deliberate pixels, no smoothing, no reinterpretation.
Composition/framing: single crawler centered with generous padding on every side; entire claws and shell visible; no cropping.
Constraints: change only the gait as specified; preserve every other design detail. Do not use #00ff00 anywhere in the crawler. No cast shadow, contact shadow, glow spill, reflection, text, watermark, UI, ground, scenery, extra objects, extra limbs, or additional creatures.
Avoid: redesign, altered shell-stone layout, changed colors, changed eye count or color, left-facing pose, multiple frames, sprite sheet, motion blur, anti-aliased painterly rendering, black background.
```
