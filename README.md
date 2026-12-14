# Findora

**[Live demo](https://findora-pi-seven.vercel.app/)**

**Developer — Daljit Kaur**

## Overview

Findora lets students report lost belongings, mark a location on an interactive 3D campus and explore nearby reports.

## Problem

A message like “found near the library” can leave students searching several entrances and walkways. A map pin gives the location context, while photos and item details help students recognise a possible match.

## Screenshots

![Desktop view of the campus at night and recent reports](docs/desktop.png)

<img src="docs/mobile.png" alt="Mobile campus view with map controls" width="320">

## Demo data

Findora is a frontend-only campus lost-and-found demo. It starts with 32 fictional reports on a miniature night campus. All reports, images, claims and preferences stay in IndexedDB in this browser on this origin.

## Run locally

Install Node.js 22.16 or a newer supported LTS release with npm. From the project root run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To type-check and build, run `npm run build`. Serve the generated `dist` directory with `npm run preview`. The preview port has its own storage, separate from the dev server.

## Key features

- Open Campus Map. Drag to orbit, right-drag to pan, scroll or pinch to zoom. The controls switch viewpoint, reset the camera, display labels and expand the map. Select a building or open the locations panel to see reports. The map groups reports by location until you select one.
- Choose Report Item, pick Lost or Found, select a model and enter details. Optionally add up to four JPG, PNG or WebP photos under 3 MB each. Drag the object or click a campus surface, rotate or undo, then confirm placement and submit. Keyboard users can choose a named location and use the same rotation and confirmation controls.
- Browse by name, description, colour, ID, model, date, status or location. Bookmark reports or open one to inspect the 360° model and photos. Open your own reports from the dashboard to move, edit or delete them.
- Use fictional details in Claim item. The demo lets you approve or reject pending requests and mark approved items reunited. Dashboard counts link to their underlying lists.
- Change the display name and activity notifications in Dashboard → Settings. Reset demo data requires confirmation and replaces all local data.

## Technologies and architecture

React and strict TypeScript run on Vite with Tailwind CSS, Motion, Lucide and locally bundled Inter and Plus Jakarta Sans fonts.

| Module | Responsibility |
| --- | --- |
| src/main.tsx | Hash-based React Router navigation, landing page and discovery filters |
| src/data.ts | Zustand store, seed reports, locations and IndexedDB transactions |
| src/common.tsx | Cards, bookmarks, dialogs, lazy scene boundary and map controls |
| src/world.ts | Procedural Three.js campus with instanced scenery, lighting and buildings |
| src/models.ts | Twelve procedural item models and cached thumbnail rendering |
| src/Scene.tsx | React Three Fiber, Drei controls, camera transitions, projected markers and placement |
| src/Report.tsx | Six-step report creation and editing |
| src/Personal.tsx | Details, simulated claims, dashboard and preferences |

## Browser checks

With Microsoft Edge installed and the development server on port 5173, run `npm run test:browser`. Playwright Core opens isolated headless sessions and generates desktop and mobile screenshots in the project root. The flow test uses these images as upload fixtures and exercises map controls, reports, saving, reloads, claims, filtering and profile settings.

## Deploy to Vercel

Open [Vercel Import](https://vercel.com/new), select [daljitkaur0129/Findora](https://github.com/daljitkaur0129/Findora), and confirm these settings.

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Production branch | `main` |
| Root directory | `./` |
| Node.js version | 22.x |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variables | None required |

Click **Deploy** and open the production URL. Create a sample report and reload the page to verify local storage. Findora uses hash-based routing, so no SPA rewrites are needed.

## Future improvements

- Synchronise reports across devices with a shared campus database.
- Add campus sign-in and staff review for ownership claims.
- Let students opt in to notifications for items matching a saved search.

## Frontend-only limitations

There is no backend, identity verification, messaging, synchronization or external database. A claim outcome is a local simulation. Anyone with access to this browser profile can use the demo controls. Do not enter personal data. Clearing site data removes reports. Private browsing and storage quotas can limit persistence. Concurrent tabs can overwrite each other's edits. Use one tab for editing. WebGL 2 is required for the 3D features. Without it the application offers location lists, model icons and a named location selector. The first 3D view loads a sizable Three.js bundle.
