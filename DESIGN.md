---
name: Bảng Con
description: A chalk multiplication drill on a classroom slate, handed over as one link.
colors:
  slate-950: "#0f1a15"
  slate-800: "#1d332a"
  slate-700: "#27402f"
  chalk-100: "#f1f5e9"
  chalk-200: "#d3ddca"
  chalk-300: "#b6c7b1"
  chalk-400: "#93a790"
  marking-gold: "#f2c655"
  gold-light: "#f8dc8b"
  gold-deep: "#d8a83a"
  ink-gold: "#2a1f07"
  gold-line: "#b98726"
  coral-strong: "#f2705f"
  coral-soft: "#ff9d8f"
  chalk-blue: "#a4d8f5"
  pine-deep: "#74471f"
  pine-mid: "#a9703f"
  pine-light: "#d7a672"
  shadow-ink: "#000000"
  chalk-highlight: "#ffffff"
  chalk-warm: "#fffae6"
  chalk-haze: "#e9f1e2"
  pine-shadow: "#281406"
  gold-lip: "#78500c"
  gold-line-deep: "#a9771f"
typography:
  display:
    fontFamily: "Shantell Sans, Be Vietnam Pro, ui-rounded, Segoe UI, sans-serif"
    fontSize: "clamp(2.1rem, 4.6vw, 3.6rem)"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.005em"
  equation:
    fontFamily: "Shantell Sans, Be Vietnam Pro, ui-rounded, Segoe UI, sans-serif"
    fontSize: "clamp(2.6rem, 10.5vw, 5.6rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.02em"
  body:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16.5px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.09em"
rounded:
  rule: "1px"
  tick: "2px"
  focus: "6px"
  board: "8px"
  field: "10px"
  key: "12px"
  button: "14px"
  pill: "999px"
spacing:
  frame: "clamp(8px, 1.1vw, 16px)"
  tight: "8px"
  base: "12px"
  group: "16px"
  section: "clamp(18px, 3vw, 26px)"
  stage: "clamp(18px, 3vw, 34px)"
components:
  button-primary:
    backgroundColor: "{colors.marking-gold}"
    textColor: "{colors.ink-gold}"
    rounded: "{rounded.button}"
    padding: "12px 22px"
    height: "48px"
  button-secondary:
    backgroundColor: "rgba(241, 245, 233, 0.04)"
    textColor: "{colors.chalk-100}"
    rounded: "{rounded.button}"
    padding: "12px 22px"
    height: "48px"
  tab-active:
    backgroundColor: "{colors.marking-gold}"
    textColor: "{colors.slate-950}"
    rounded: "{rounded.pill}"
    padding: "9px 18px"
    height: "40px"
  input-text:
    backgroundColor: "transparent"
    textColor: "{colors.chalk-100}"
    rounded: "0"
    padding: "10px 2px 9px"
  keypad-key:
    backgroundColor: "rgba(241, 245, 233, 0.045)"
    textColor: "{colors.chalk-100}"
    rounded: "{rounded.key}"
    height: "var(--key)"
  check-key:
    backgroundColor: "{colors.marking-gold}"
    textColor: "{colors.ink-gold}"
    rounded: "{rounded.key}"
    height: "var(--key)"
  icon-button:
    backgroundColor: "rgba(8, 16, 12, 0.35)"
    textColor: "{colors.chalk-300}"
    rounded: "{rounded.key}"
    size: "44px"
  chalk-tally:
    backgroundColor: "rgba(211, 221, 202, 0.26)"
    textColor: "{colors.marking-gold}"
    rounded: "2px"
    height: "15px"
---

# Design System: Bảng Con

<!-- Documented after the build from the shipped index.html, styles.css and app.js. -->

## Overview

**Creative North Star: "The Slate Held Up"**

The whole interface is one small slate held toward the teacher: deep green stone, a pine frame at the page edge, chalk for both the work and the marking. There are no cards floating on a page, because the page *is* the board. A child's answer is written in chalk; a right answer is a gold tick stamped over it; a wrong one is a coral cross and the correct product written in blue. The teacher's tab is the same board turned around, with the exercise settings written where the child would write.

Materials are restrained but real: the slate carries turbulence grain and two blurred eraser sweeps, the pine frame carries a stretched grain, and display type carries the same chalk grain through a clipped texture. Depth comes from inset rings and soft dark shadows, never from coloured halos. Density stays low on the drill — one equation, one keypad, one action — and rises only in the teacher's form and ledger, which are still chalk on the same stone.

**Key Characteristics:**
- One full-viewport slate inside a pine frame, no floating cards.
- Chalk grain on the ground, the frame, and the display face.
- Gold tick, coral cross; blue is annotation, never state.
- Big hand-sized controls (44–48px) and a single obvious action per screen.
- Motion is the chalk itself: a drawn tick, a pressed star, an eraser wipe.

## Colors

A darkened classroom palette: green stone, chalk white, one gold marking ink, one coral correction, and pine brown at the edge.

### Primary
- **Marking Gold** (#f2c655): the teacher's gold star and the one primary action. Every primary button, the checked tab, the correct tick, and the filled tally use it. Its rarity is the hierarchy.

### Secondary
- **Correction Coral** (#f2705f): wrong answers only — the cross, the struck-through written answer, the "Chưa đúng" line. Never decorative.
- **Coral Soft** (#ff9d8f): coral text on dark, where #f2705f would fall under body contrast.

### Tertiary
- **Chalk Blue** (#a4d8f5): links, focus rings, and the revealed correct product. Annotation, not a third grade state.

### Neutral
- **Slate Deepest** (#0f1a15): the page behind the frame; also the ink on gold buttons.
- **Slate Board** (#1d332a): the slate's base; the ground every other colour is mixed against.
- **Slate 700** (#27402f): the lighter stone at the board's top edge.
- **Chalk White** (#f1f5e9): display and body text at full strength.
- **Chalk Secondary** (#d3ddca): labels, quiet copy, the chalk rule; the first tint below white.
- **Chalk Muted** (#b6c7b1): secondary copy, step counters, field labels.
- **Chalk Faint** (#93a790): placeholders, table headers, footer — still ≥4.5:1 on the board.
- **Gold Ink** (#2a1f07): text on gold fills; never used on the slate.
- **Gold Edge** (#b98726): the 2px border that holds a gold action together.
- **Pine Deep / Mid / Light** (#74471f / #a9703f / #d7a672): the frame's grain ramp, blended across the page edge.
- **Shadow Ink** (#000000): every cast shadow and inset, always with alpha; never a coloured shadow.
- **Chalk Highlight / Warm** (#ffffff / #fffae6): 1px top highlights on gold and the warm rim on the board.
- **Chalk Haze** (#e9f1e2): the two haze pools and the two eraser sweeps on the slate.
- **Pine Shadow / Gold Lip** (#281406 / #78500c): the frame's inner ring and the pressed lip under the gold action.
- **Gold Deep Edge** (#a9771f): the hover border on a gold action.

**The Two Marks Rule.** Only gold says right and only coral says wrong. Blue may annotate or link; it never grades. A new state gets one of the two marks, not a new hue.

**The No Grey Rule.** Secondary text is chalk tinted from the stone, never neutral grey. If it reads grey, it is mixed from the wrong ground.

## Typography

**Display Font:** Shantell Sans (with Be Vietnam Pro, ui-rounded, Segoe UI, sans-serif)
**Body Font:** Be Vietnam Pro (with ui-sans-serif, system-ui, Segoe UI, sans-serif)

**Character:** A handwritten chalk face for everything the child reads as "the sum", paired with a Vietnamese-native UI face for instructions and controls. The pairing keeps the board playful without making a form label hard to read.

### Hierarchy
- **Display** (500, clamp(2.3rem, 4.6vw, 3.6rem), 1.12): gate, result and teacher headings; rotated −0.6° so it sits like handwriting.
- **Equation** (500, clamp(2.6rem, 10.5vw, 5.6rem), 1): the multiplication itself, the largest object on the page; 0.02em tracking keeps digits from touching.
- **Body** (400, 16.5px, 1.55): instructions and prose, measure held to 46ch on the lede and 65–75ch elsewhere.
- **Label** (600, 0.72rem, 0.09em, uppercase): brand tagline, field legends, table headers and result metadata. Never below 11px rendered.

**The Chalk Grain Rule.** Display type and the slate both carry the grain texture; a flat #f1f5e9 heading on flat #1d332a stone is off-world. Grain is applied as a clipped texture, not as a gradient text fill.

**The One Voice Rule.** Only the chalk face may rotate. Body copy, buttons, labels and table cells stay upright; a tilted form label is a costume.

Component sizes between 0.76rem and 1.6rem (hints, legends, table cells, feedback, keypad) are optical steps inside the four roles above, not extra voices: they stay on Be Vietnam Pro for UI and Shantell Sans only where the text is part of the board.

## Layout

The room is the viewport: `padding: var(--frame)` with the pine frame showing at every edge. Inside it, the board is a single column capped at 1240px and at least `100dvh − 2 × frame` tall. A 77px top bar (brand, tabs, sound toggles) sits over a flexible stage; the drill column is capped at 780px and the teacher column at 860px. The footer closes the board at 48px.

The drill rhythm is vertical and centred: step row (tally + score), equation block, feedback line, keypad, one action. Section separation uses `clamp(18px, 3vw, 26px)`; within a group, 8–12px. The teacher form is the exception: fieldsets separated by the same section clamp, each label 4–10px above its control.

Responsive behaviour is composition, not scaling: under 620px the top bar wraps the tabs onto their own full-width row, the stage aligns to the top, the keypad keeps a 3-column grid, and the footer's dot separator is dropped. Under 760px of height the equation and keys shrink via `vh` clamps so the keypad stays reachable. A desktop 1440×900 keeps the keypad bottom at 833px; a 390×844 phone at 696px.

## Elevation & Depth

Depth is a hybrid of soft dark elevation and thin physical lips. The pine frame is inset 1px and softly darkened; the slate is inset 2px with a 40px inner shadow and a 42px drop below it. Buttons and keys carry a 1–3px bottom lip plus a soft dark shadow, so they read as chalk blocks pressed onto the board, not as floating chips. Coloured glows are absent: state is carried by the gold/coral fill, not by a halo.

### Shadow Vocabulary
- **board-inset** (`inset 0 0 0 2px rgba(0,0,0,0.45), inset 0 2px 40px rgba(0,0,0,0.55)`): the slate's stone edge.
- **board-lift** (`0 18px 42px -18px rgba(0,0,0,0.75)`): separates the board from the pine frame.
- **key-lip** (`0 2px 6px -3px rgba(0,0,0,0.7)`): keypad keys at rest.
- **primary-lip** (`inset 0 1px 0 rgba(255,250,230,0.65), 0 3px 0 rgba(120,80,12,0.55), 0 14px 26px -14px rgba(0,0,0,0.85)`): the gold action's pressed-block depth.
- **focus-ring** (`outline: 2.5px solid #a4d8f5; outline-offset: 3px`): every keyboard focus, no glow.

**The Lip, Not Block Rule.** Depth is a 1–3px lip under a control and a soft shadow below it. A 4px hard offset shadow is a different world; do not import it.

## Shapes

Corners are gently rounded, never soft-card: the board 8px, fields 10px, keys 12px, buttons 14px. Pills are reserved for the tab pair and the count segments (999px). Borders are full 1.5–2px strokes in chalk tint or gold; no one-sided accent bars. The chalk rule under the equation is a 3px line, rotated −0.35°, and the marks are round-capped strokes, so geometry always carries a hand-made wobble of under 1°.

## Components

### Buttons
- **Shape:** rounded block (14px), 2px chalk border, 48px minimum height.
- **Primary:** vertical gold ramp (#f8dc8b → #f2c655 → #d8a83a), dark ink text (#2a1f07), 800 weight, inset top highlight and a 3px lip.
- **Hover / Focus:** primary lightens one ramp step and keeps the lip; secondary fills with 10% chalk; focus is the shared blue ring at 2.5px / 3px offset.
- **Secondary / Ghost:** 4% chalk fill, 42% chalk border; used for "Đổi đề mẫu", "Sao chép", "Làm lại".

### Inputs / Fields
- **Style:** transparent fill, 2px chalk bottom border (45% opacity), no radius on single-line inputs; the name field is chalk face at clamp(1.5rem, 4.4vw, 2rem).
- **Focus:** the bottom border turns gold and a 5% gold wash appears; no outline (the caret is gold).
- **Error / Disabled:** inline coral hint text names the problem; disabled controls drop to 45% opacity and keep their height.

### Navigation
- **Style:** a recessed 999px chalk well holding two tabs; the selected tab is a solid gold pill with dark ink and a 40px height; unselected tabs are muted chalk and fill 7% on hover. Under 620px the well spans the full row.

### Keypad Key (signature)
A 3-column grid of chalk-tinted blocks, `min-height: var(--key)` (49.6–62.4px, 54.4px on phones), 1.5px chalk border, chalk face numerals, a 2px press travel and a soft lip. Digits fill the answer slot; the eraser key clears the last digit; the gold "Kiểm tra" key submits. The keypad disappears on grading so the mark owns the board.

### Chalk Tally (signature)
One tick per problem, 2–8px wide and 15px tall, slightly rotated and alternately leaning, centred between "Câu n / total" and the score. Pending ticks sit at 26% chalk; the current tick is full chalk; a right answer fills gold and a wrong one coral. It replaces a generic progress bar and keeps `role="progressbar"` with `aria-valuenow`/`aria-valuetext` on the container.

### Mark & Stamp (signature)
A gold tick or coral cross is drawn as a 420ms round-capped stroke over the answer; a gold star stamp presses in at −12° for a correct answer. Both are SVG paths, not glyphs or emoji.

## Do's and Don'ts

### Do:
- **Do** keep the slate as the only ground; a new section is chalk on the same stone, not a card on top of it.
- **Do** carry the grain on the ground, the frame, and display type; check that a heading does not render as flat white.
- **Do** use gold for right/primary and coral for wrong, and reserve blue for links and revealed answers.
- **Do** keep targets at 44px minimum and the primary action at 48px; a child uses this on a school laptop or a phone.
- **Do** let the equation stay the largest object, and keep the keypad's bottom above the fold at 1440×900, 1024×700, 390×844 and 360×640.
- **Do** give every motion a mute/reduce path: the SFX and music toggles, and `prefers-reduced-motion` collapses animation to 0.01ms.

### Don't:
- **Don't** use a gradient fill on text; the chalk texture is a clipped grain image, not a gradient.
- **Don't** add a coloured glow or zero-offset halo to any control; depth is a lip and a soft dark shadow.
- **Don't** render functional text below 11px; the tagline is 0.7–0.72rem (11.2–11.5px) and never smaller.
- **Don't** use bounce or elastic easing; state transitions use `cubic-bezier(0.2, 1, 0.3, 1)` and overshoot only through authored keyframes.
- **Don't** put a kicker, eyebrow, section number, or badge row above a heading; the heading carries its own weight.
- **Don't** introduce a mascot, confetti burst, or pastel card grid; the world is a slate and a piece of chalk.
