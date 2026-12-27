# Global Hotel & Events

A bilingual website and interactive venue planner for Prishtina, Kosovo.

[Open the published website](https://ariongj.github.io/Hotel/)

## Preview

[Download the single-file preview](https://github.com/ariongj/Hotel/raw/refs/heads/global-hotel-site/Global-Hotel.zip) and extract the HTML file. Open it with an internet connection. It loads the images from this project. For the full source and a local copy of every image, use the ZIP option below.

[Download this branch](https://github.com/ariongj/Hotel/archive/refs/heads/global-hotel-site.zip), extract the folder and open `index.html` in a modern browser. For a local HTTP preview, run `python3 -m http.server 3000` from the site folder. The page requires no build step.

Select **Explore in 3D**. Switch rooms with the menu and choose the seating layout. Drag the model, pinch or scroll to zoom, choose the interior view to look around or select the plan to see the arrangement from above. With the model focused, use arrow keys, +, − and 0. The live 3D viewer requires WebGL 2 and downloads Three.js from jsDelivr. It falls back to an embedded seating plan. Google Fonts supplies the typefaces.

![Website preview in Chrome](preview/home.jpg)

[View the mobile venue planner](preview/tour.jpg)

[Garden aisle](preview/garden.jpg) · [Indoor reception](preview/hall.jpg)

## Direct tour links

- [Garden ceremony](https://ariongj.github.io/Hotel/?tour=garden&layout=ceremony&view=inside#spaces)
- [Indoor reception](https://ariongj.github.io/Hotel/?tour=grand&layout=banquet&view=inside#spaces)
- [Workshop with a U-shaped table](https://ariongj.github.io/Hotel/?tour=studio&layout=boardroom&view=inside#spaces)
- [Guest room](https://ariongj.github.io/Hotel/?tour=room&layout=default&view=model#rooms)

## Photography and 3D views

The opening photograph comes from [Global Hotel’s wedding film](https://www.facebook.com/reel/1758114325830566). The [hotel](https://www.facebook.com/p/Global-Hotel-61579776927993/) and [Global Events](https://www.instagram.com/globaleventsks/) posts are linked from the gallery. The wordmark comes from the hotel’s public profile. The photographs and branding belong to their respective owners.

All 15 gallery photos have a direct link to their source. The interactive views interpret the furniture, finishes and lighting shown in the venue photographs. Check dimensions, seating capacities and room categories with the hotel. The purpose of the layouts is to help plan a visit. Visitors can share a link to a particular layout.

The enquiry form opens a text message draft or lets the visitor copy it. Sending the enquiry and confirming a reservation are separate steps. No enquiry data is stored on a server. The two phone numbers come from the Global Events profile.

## Technical notes

The site is served from the root of the `gh-pages` branch. The editable source is on `global-hotel-site`. Run `node tests/check.mjs` for source and asset checks. The browser tests use Chrome with `playwright-core@1.56.1` and save example screens in `captures/`. The downloadable HTML version loads images from the repository.
