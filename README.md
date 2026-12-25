# zhannursite

My portfolio: who I am, where I have worked and what I have built, plus a small 3D street you can walk through.

Built with Astro, React, Tailwind CSS, Motion and three.js.

## Run it

Needs Node 22.23.4 or newer, and pnpm.

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # production build in dist/
pnpm preview  # check the build locally
```

## Where things are

| Path | What |
| :--- | :--- |
| `src/data/site.ts` | All the text: jobs, projects, contacts. Start here to change something. |
| `src/data/street.ts` | The stops on the street and the texts in the rooms, built from `site.ts`. |
| `src/components/` | Page sections. |
| `src/scripts/street.ts` | The 3D street: camera, walking, clicks. |
| `src/scripts/buildings.ts` | One building per job, one food truck per side project. |
| `src/scripts/rooms/` | A small playable demo behind each "open" door. |
| `src/scripts/stickman.ts` | The stickman, cut out of the drawings in `src/assets/stickman/`. |
| `design/` | Original design files. |

## The street

One building per job, one floor per year. It loads only when you scroll near it. If a device has no WebGL, the section is hidden; on slow graphics the shadows switch off. It also respects the "reduce motion" setting.
