# Raden Hamizan Rizky Kusuma

Personal portfolio built with React, TypeScript, and Vite. It includes an animated profile, a draggable keychain, a scroll-driven project gallery, a timeline, certificates, and contact links. It supports English and Indonesian, light and dark themes, and reduced motion.

## Local development

Use Node.js 22.12 or newer with npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite.

## Checks and production

- `npm run check` checks TypeScript types.
- `npm run format` formats the source, build scripts, and Vite configuration with Prettier.
- `npm run format:check` checks formatting without writing files.
- `npm run build` checks types and builds the site into `dist/`.
- `npm run preview` serves the production build locally.

## Source layout

`src/main.tsx` mounts the app in development and hydrates the pre-rendered HTML in production. `src/App.tsx` is also the entry point used by `scripts/prerender.mjs`. Keep the interactive sections behind the dynamic import in `src/app/useDeferredSections.ts` so they can load after the initial render.

| Folder | Contents |
| --- | --- |
| `src/app/` | Deferred sections, page transitions, and cursor behavior |
| `src/content/` | Bilingual copy, profile modes, projects, and certificates |
| `src/features/` | Navigation, hero, profile, projects, journey, achievements, and contact. Each feature owns its components, styles, and related logic. |
| `src/shared/` | Audio, frame timing, reduced motion, and tool icons used across features |
| `src/ui/` | Reusable UI components |
| `src/styles/` | Global styles, hero layout, and intro animation |
| `assets/` | Imported assets processed by Vite |
| `public/` | Files served at stable URLs, including portraits, project previews, certificates, and SEO files |

## Common edits

- Edit interface text and contact links in `src/content/data.ts`. Update the hero's About and Skills copy in `src/content/modes.ts`.
- Add projects to `src/content/projects.ts`. Match the preview key to WebP files in `public/projects/` and `public/projects/thumbs/`. For mobile galleries, add screen labels under both languages in `mockup.screens` and number the images from zero.
- Add credentials to `src/content/certificates.ts`. Use the same ID for the WebP files in `public/certificates/` and `public/certificates/thumbs/`.
- In `src/features/projects/`, edit `useFolderIntro.ts` for the scroll trajectory, `cardMotion.ts` for card positions and timing, and `useFolderOrbit.ts` for orbit speed and hover behavior.
- See `design.md` for visual and interaction guidelines. Check the production preview on narrow and wide screens after animation or layout changes.
