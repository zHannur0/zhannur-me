Stickman easter egg (design: "Stickman" board on Page 1, file NrsuP.png in ../png)

Placement: desktop only, left margin, position: sticky, from the top of
"What I do" to the bottom of "Experience".

Assets (recolor: dark strokes -> var(--text), light inner shapes -> var(--bg)):
- stickman-lying.svg      only at the very top of "What I do"
- stickman-parachute.svg  while the page is scrolling (down or up)
- stickman-standing.svg   when scrolling stops anywhere below the top, and at the end of "Experience"
- stickman-67.svg         click pose; the "7" frame is the same SVG mirrored (scaleX(-1))

Scroll:
1. At the top of "What I do": lying, "click me" chip above him.
2. Scroll starts: swap to the parachute and drift with the page, swaying
   gently (rotate about +/-4deg).
3. ~150ms after scrolling stops: swap to standing.
4. Scroll back to the top: parachute floats up, lying again at the top.

Click (when lying or standing):
5. Swap to the 6-7 pose (stands up if lying) and alternate normal/mirrored
   every ~180ms. The chip changes to "+aura" (accent green).
6. Every click spawns a "+aura" at a random spot near him that floats up about
   40px and fades over ~900ms.
7. After ~2s without clicks: back to standing (or lying at the top), chip says
   "click me" again.

Hover ("deal with it"):
- shades.svg is a separate overlay (60x15). Offsets of its top-left corner from
  each pose's top-left: lying (178,22), standing (18,19), 67 (46,20).
  The *-cool.svg files are the same poses with the shades already placed.
8. Mouse enters: shades start ~40px above the head and drop onto the face in
   4 choppy steps (animation-timing-function: steps(4), ~300ms).
9. While hovered he keeps the shades on, also during 6-7 clicks.
10. Mouse leaves: shades slide back up and fade out (~200ms).
No hover while parachuting (he is moving) and none on touch devices.
