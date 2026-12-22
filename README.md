# Nasib — Developer Portfolio

React 19 and Vite 8. The site has five main pages and seven stand-alone project case studies. It runs as a static site served at the domain root.

## Run locally

Use Node 22.12+ or Node 24 and npm. From the extracted directory run

```sh
npm ci
npm run dev
```

Run the interaction and asset checks with `node --test tests/*.test.js`.

## Production

```sh
npm run build
npm run preview
```

Deploy the contents of `dist/` on a static host at its root. If connecting a repository, set the build command to `npm run build` and the output directory to `dist`. Keep dev dependencies installed while building for the SVG imports. Serve the files over HTTP when testing locally. Clipboard access requires localhost or HTTPS.

## Interactions

- Hover or focus the Nasib signature to see 运气 (Yùnqi). The greeting and About heading also support a tap. The two Chinese characters use a local Noto Serif CJK SC font subset.
- Relay opens the collection. The case study links to the live lab and repo, and compares three sets of results from its documented 420 packets/s simulation. The comparison displays those fixed benchmark results.
- The game tilts in response to a pointer within a fixed area. Pausing motion disables the interactive tilt.
- Move over the portrait to bend the foil ribbons. Tap the portrait or focus it and press Enter or Space for a burst. The animation respects the motion preference, pauses offscreen and stops while the tech stack is active.
- The homepage starts with a rotating switch. Select Flip me! to show the moving language ribbons. Select again or use Escape to return. The floating objects can be dragged.
- Home includes an S-shaped project strip, a binary search puzzle and illustrated hobby cards. Scroll or drag the strip, use the controls, or focus it and use the arrow keys. Enter opens the selected project.
- Projects starts as a ring, then folds into a stack as the page scrolls. The Ring and Stack controls also switch views. Select a project by name or number. Use View project to read the case study. Pausing motion makes all navigation manual.
- In the number game, the hidden value is between 1 and 15. Starting at 8 and always choosing the middle of the remaining interval finds it in four or fewer guesses.
- The case studies contain local interactive examples. The MyRedis prompt simulates a small subset of commands. No remote database or AI model is invoked.
- About opens with seven of Nasib’s drawings with handwritten captions. Swipe or use the arrow buttons to turn pages and select a drawing to enlarge it. Scroll on larger screens, or choose a numbered pin or arrow on any screen. The route represents the five chapters of the story. The Paint canvas supports thirteen colours, three widths, erasing, undo and redo, clear, restore and local PNG export. Drawings reset when leaving the page.
- The sound and motion controls store preferences locally. The opening audio depends on autoplay support. Effects are synthesized in the browser using Web Audio. Muting does not stop animation.
- The contact form opens a draft in the visitor’s email app. It does not submit to a server.

## Editing

The profile, skills and project links are in `src/data/portfolio.js`. Project cover layouts are in `src/components/Projects/posters.js`. Update the introduction, About story and contact copy in their respective components. Replace `public/nasib-black.webp` with a square transparent cutout with the head and shoulders centered. Review contact details and availability before public sharing.

Vite builds the HTML files in the root and in `projects/`. Keep the file names, project IDs and Vite entries consistent. The earlier hash-based links redirect to the corresponding pages.

## Credits

The supplied Dynamic Portfolio reference inspired the opening switch, language ribbons and road. The NIT Kurukshetra emblem is used for identification only. The image comes from https://upload.wikimedia.org/wikipedia/en/7/75/National_Institute_of_Technology%2C_Kurukshetra_Logo.png . The local font and Devicon license files are in `public/`. The seven covers, hobby illustrations and portrait are artwork or edits created for this portfolio.
