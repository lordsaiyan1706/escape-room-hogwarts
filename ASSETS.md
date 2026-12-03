# Asset manifest

Every visual and audio asset in this game is **original**, made specifically for this project. Nothing is downloaded, hotlinked or ripped from films, games or soundtracks.

## Copyright decision

The Wizarding World / Harry Potter names, logos, film stills, character likenesses, music and fonts belong to Warner Bros. and J.K. Rowling and are **not** licensed for this project, so none of them are used. Instead:

| Element | What we did |
|---|---|
| Castle, rooms, props | Hand-written SVG and CSS (`src/scenes/*`, `src/ui/*`) |
| Characters (the two players, Headmaster Aldous Everhart, Bramble, the Lady in Violet, Professor Corvinus Vane, the White Queen, Madam Sybil Pennyworth, the young wizard of the finale) | Original parametric SVG busts (`src/ui/Bust.tsx`) |
| The young wizard in the finale | An original cartoon figure in a generic school uniform; the name he is given ("Harry" by default) is a private, configurable setting in Gift Setup |
| House crests (lion, eagle, badger, serpent) | Original simple SVG shields (`src/ui/Crest.tsx`); no official crest artwork |
| Cipher glyphs, runes, chess pieces | Original SVG (`src/ui/Glyphs.tsx`) |
| Music | Composed and synthesized live in the browser by the Web Audio engine (`src/audio/engine.ts`): original melodies and chord progressions, no samples and no film themes |
| Sound effects (doors, wand, potion, success, failure, footsteps, owl, wind, fire, fireworks…) | Synthesized in code (`src/audio/engine.ts`), no audio files |
| Particles, fireworks, hearts | Canvas code (`src/ui/Particles.tsx`, `src/ui/Fireworks.tsx`) |
| Photos | Only those uploaded by the gift-giver in Gift Setup (stored in `data/uploads/`, never committed) |

## Fonts (bundled through npm, self-hosted)

| Font | Package | License |
|---|---|---|
| Cinzel Decorative | `@fontsource/cinzel-decorative` | SIL Open Font License 1.1 |
| Cinzel | `@fontsource/cinzel` | SIL Open Font License 1.1 |
| Cormorant Garamond | `@fontsource/cormorant-garamond` | SIL Open Font License 1.1 |
| IM Fell English | `@fontsource/im-fell-english` | SIL Open Font License 1.1 |

## Code libraries

React, React DOM (MIT), framer-motion (MIT), ws (MIT), Vite (MIT), Tailwind CSS (MIT), tsx (MIT), TypeScript (Apache-2.0), Vitest (MIT).
