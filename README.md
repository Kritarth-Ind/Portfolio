# Kritarth Dubey — Portfolio Website

A zero-dependency animated personal portfolio built for **Kritarth Dubey** (B.Tech Biotechnology, 2nd Year, **NIT Allahabad / MNNIT**) with vanilla **HTML5**, **CSS3**, and **ES6+ JavaScript**.

## Key Features

- **SVG Curved Preloader** (`#preloader`) with multi-language greetings and replay button.
- **Interactive 3D Canvas** (`js/canvas3d.js`) rendering a mouse-reactive geodesic wireframe sphere and rotating Bento mini-globe.
- **Custom Dual-Ring Lerp Cursor & Magnetic Controls** (`js/animations.js`).
- **Responsive Bento Grid** (`#about`) with radial pointer spotlights, live IST clock, toolkit pills, and one-click email copy.
- **Dual-View Projects Showcase** (`#work`) with category filters, cursor-following hover preview list, 3D tilt cards, and case-study modal.
- **Scroll-Linked Academic Timeline & Skills Matrix** (`#experience`).
- **Dark / Light Theme Switcher** and **Command Palette (`Ctrl+K` / `⌘K`)**.

## Project Structure

- `index.html` — Semantic page structure, modals, and command palette.
- `css/styles.css` — Theme tokens, Bento grid, glassmorphic header, and responsive breakpoints.
- `js/data.js` — Centralized profile, projects, tech stack, and timeline data.
- `js/canvas3d.js` — Pure 3D perspective projection canvas renderer.
- `js/animations.js` — Preloader, cursor physics, 3D tilt, scroll timeline, theme toggle, and command palette.

## Running Locally

Open `index.html` directly in a browser or serve locally:

```powershell
python -m http.server 8080
```

Then visit `http://localhost:8080`.
