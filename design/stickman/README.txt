Stickman easter egg (design: "Stickman" board on Page 1, file NrsuP.png in ../png)

Placement: desktop only, left margin (~40px from the edge), position: sticky,
visible from the "What I do" section until the bottom of "Experience".

Assets: stickman-idle.svg (lying on his elbow) and stickman-67.svg (6-7 pose).
The "7" frame is stickman-67.svg mirrored (transform: scaleX(-1)).
Recolor to the theme: dark strokes -> var(--text), light inner shapes -> var(--bg).

Behavior:
1. Idle: "click me" chip floats above him with a slow bob.
2. On click: swap to the 6-7 pose and alternate normal/mirrored every ~180ms
   (6-7 hand motion). The chip changes to "+aura" (accent green).
3. Every click spawns a "+aura" text at a random spot around him that floats
   up about 40px and fades out over ~900ms.
4. After ~2s without clicks he lies back down and the chip says "click me" again.
