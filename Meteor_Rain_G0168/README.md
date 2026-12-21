# G0168: METEOR RAIN

A single-screen 2D HTML5 Canvas survival game built with vanilla JavaScript, CSS and HTML.

## Run in VS Code
1. Extract `Meteor_Rain_G0168.zip`.
2. Open the extracted `Meteor_Rain_G0168` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code **Live Server** extension and choose **Open with Live Server**.
4. Press **START MISSION**.

## Controls
- Click an empty area in the playfield to deploy the selected shield.
- Select Steel Plate (2 hits) or Foam Barrier (1 hit) in the Defence Builder.
- `R` restarts the current level.
- `Space` pauses or resumes.

## Levels
- **Level 1 — First Impact:** one shelter, static rock formations, six build materials.
- **Level 2 — Double Trouble:** two shelters, faster meteor waves, shifting wind and eight build materials.

## Project structure
- `index.html` — game interface
- `style.css` — responsive visual design
- `js/config.js` — level and game settings
- `js/main.js` — startup and input
- `js/game.js` — game loop, collisions, scoring and level flow
- `js/entities.js` — meteor and shield entities
- `js/ui.js` — HUD and overlay updates
- `assets/` — reserved for future sprites, audio and effects

No frameworks, build tools, server or external game engine required. Google Fonts are optional; local system fallbacks are included.
