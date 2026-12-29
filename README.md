# Global Hotel & Events

A bilingual website and interactive venue planner for Prishtina, Kosovo.

[Open the published website](https://ariongj.github.io/Hotel/)

## Preview

[Download the single-file preview](https://github.com/ariongj/Hotel/raw/refs/heads/global-hotel-site/Global-Hotel.zip) and extract the HTML file. Open it with an internet connection. The portable preview includes fonts and the viewer. It loads photos and textures from the published website. For the full source and a local copy of every image, use the ZIP option below.

[Download this branch](https://github.com/ariongj/Hotel/archive/refs/heads/global-hotel-site.zip), extract the folder, then run `python3 -m http.server 3000` from the site folder. The page requires no build step.

Select **Tour the hotel** to begin in free walk at the entrance. Follow the carpet and go straight down the corridor to the garden. The meeting room and guest room are on the right. The conference hall is on the left. All five doors open automatically from either side. The connecting route and room positions are illustrative.

Drag to look, use WASD or the directional pad to move, or click a clear point on the floor. The up and down arrows move, and the left and right arrows turn. Hold Shift to move faster. Choose **Map** for a live position marker and a walk to any destination. **Walk the full route** takes you through each room to the garden. You can look around while following the route and take control immediately by walking. The space selector at the top jumps directly to another space. Choose a venue and compare seating layouts, the photographed setup, the overhead plan and the orbiting model. Choose Photo and return to Walk to compare the real space without losing your position. The live 3D viewer requires WebGL 2. The site hosts the fonts and the Three.js engine itself. The engine downloads when a visitor first opens the tour. A seating plan appears if WebGL is unavailable.

On phones, tap **Details** to change the layout, copy a link or ask about a date. Open the map and select a destination by name or tap a room on the plan. Use one thumb on the pad while dragging with the other to turn. Swipe across the opening photos or gallery to move between pictures. The call, tour and enquiry buttons stay within reach while browsing rooms and venues.

![Hotel entrance](preview/arrival.jpg)

[View the mobile venue planner](preview/tour.jpg)

[Hallway](preview/lobby.jpg) · [Open garden doors](preview/door.jpg) · [Garden aisle](preview/garden.jpg) · [Meeting room](preview/meeting.jpg) · [Guest room](preview/guest.jpg)

## Direct tour links

- [Free walk from the entrance](https://ariongj.github.io/Hotel/?tour=all)
- [Entrance court](https://ariongj.github.io/Hotel/?tour=arrival&view=inside)
- [Connecting corridor](https://ariongj.github.io/Hotel/?tour=lobby&view=inside)
- [Garden banquet and pool](https://ariongj.github.io/Hotel/?tour=garden&layout=banquet&view=inside#spaces)
- [Garden ceremony](https://ariongj.github.io/Hotel/?tour=garden&layout=ceremony&view=inside#spaces)
- [Indoor reception](https://ariongj.github.io/Hotel/?tour=grand&layout=banquet&view=inside#spaces)
- [Workshop with a U-shaped table](https://ariongj.github.io/Hotel/?tour=studio&layout=boardroom&view=inside#spaces)
- [Guest room](https://ariongj.github.io/Hotel/?tour=room&layout=default&view=inside#rooms)

## Photography and 3D views

The opening photograph comes from [Global Hotel’s wedding film](https://www.facebook.com/reel/1758114325830566). The [hotel](https://www.facebook.com/p/Global-Hotel-61579776927993/) and [Global Events](https://www.instagram.com/globaleventsks/) posts are linked from the gallery. The wordmark comes from the hotel’s public profile. The photographs and branding belong to their respective owners. See [surface credits](textures/CREDITS.md) for the CC0 texture sources.

All 15 gallery photos have a direct link to their source. The interactive views interpret the furniture, finishes and lighting shown in the venue photographs. Check dimensions, seating capacities and room categories with the hotel. The purpose of the layouts is to help plan a visit. Visitors can share a link to a particular layout.

The enquiry form opens a text message draft or lets the visitor copy it. Sending the enquiry and confirming a reservation are separate steps. No enquiry data is stored on a server. The two phone numbers come from the Global Events profile.

## Preparing a demonstration

The site serves smaller WebP images on phone screens and opens the originals for the photo viewer. The introductory event form lets visitors request a recommendation. Opening a venue enquiry or choosing a seating layout in 3D preselects that option. Location links open Google Maps.

- Run `python3 tools/package.py` to rebuild the single-file preview and its ZIP.
- Run `python3 tools/package.py --offline ../Global-Hotel-Offline.html` to embed the photographs, fonts, 3D engine and textures for a presentation with no network. External posts, live links, messages and directions still need their respective apps or connectivity.
- Confirm the hotel's approval for commercial use of its images and branding, verify public contact details, and check any published dimensions and capacities with the venue before a commercial launch.

## Technical notes

The site is served from the root of the `gh-pages` branch. The editable source is on `global-hotel-site`. Run `node tests/check.mjs` for source and asset checks. The browser tests use Chrome with `playwright-core@1.56.1` and save example screens in `captures/`. The walking view adapts its render resolution to frame time and restores fine detail after movement. The comparison workflow measures draw calls, triangle counts and frame times with headless Chrome on the same runner for both revisions. Its software rendering times are specific to that machine. Run `node tests/mobile.mjs` with `HOTEL_URL` set to the served root to check the phone flows separately. The browser tests use Chrome by default. Set `HOTEL_BROWSER` to the path of a local Chromium executable for a managed environment.

For a repeatable mobile rendering check, run `node tests/handheld.mjs`. The test moves the joystick in a 390 × 844 touch viewport at twice the CSS pixel density. It saves frames of the suite, vanity, garden and pool with draw counts and timing data in `captures/`. Keep the camera positions and simulation intervals fixed when comparing revisions. The test file includes commands for sampling the earlier version. A real phone is still needed to assess sustained frame rate, battery use and heating.

### Switching spaces

The menu moves the existing walk camera to a new entrance. When available, a WebP captured from that entrance appears on the first frame. If the connection has data saving enabled or the image has not loaded, the viewer renders a smaller 3D frame directly. Any input uses the live scene immediately. Full resolution returns while idle. A bounded GPU cache lets repeat visits show the original full-resolution frame until the first movement. Layout and viewport changes invalidate the cache.

After changing the models, lighting or entrance cameras, serve the site locally and run `HOTEL_URL=http://127.0.0.1:4178/ node tools/entry-frames.mjs` with the correct local URL. Include the nine generated `images/thumb/walk-*.webp` files when publishing and rebuild the portable files. Use `node tests/switch.mjs` to check the first visible frame, the live 3D redraw and repeat switches. The test also verifies that an immediate joystick movement survives the full-resolution redraw.

The self-hosted Three.js 0.180.0 module is bundled under the [MIT license](src/THREE-LICENSE.txt). For a repeatable rebuild, use `npm install --no-save --no-package-lock three@0.180.0 esbuild@0.28.2` followed by `sh tools/build-engine.sh`. Fonts are distributed under their SIL Open Font Licenses in `fonts/`.
