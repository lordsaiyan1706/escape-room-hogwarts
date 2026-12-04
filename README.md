# The Enchanted Chamber — A Magical Adventure for Two

A cinematic, two-player online co-op escape room for the browser (desktop and mobile), made as an anniversary surprise. Two people play together from different places while talking on a call. It takes about 45–60 minutes.

**Five chapters:** The Mysterious Letter · The Potion Master's Challenge · The Enchanted Chessboard · The Forbidden Library · The Enchanted Chamber. Each player sees different clues, so you have to talk to each other. Every puzzle has three hint levels, and a hidden memory waits in each chapter. The ending is a personal anniversary message.

All art, characters and music are original (see [ASSETS.md](ASSETS.md)). A full walkthrough with every answer is in [SOLUTIONS.md](SOLUTIONS.md). Spoilers, so keep it from your partner!

---

## 1. Run it on your computer

Needs Node.js 22.12 or newer (Node 20 works from 20.19). Check with `node -v`. Works on Windows, macOS and Linux.

```bash
npm install
npm run build
npm start
```

Open http://localhost:3001. The terminal prints the **Gift Setup PIN**.

For development with live reload: `npm run dev` (opens on http://localhost:5173).

## 2. Personalize the surprise (do this before playing!)

1. Open the site and choose **Gift setup** at the bottom of the menu (or go to `/?setup`).
2. Enter the PIN from the server log. You can also set your own with the `SETUP_PIN` environment variable.
3. Fill in:
   - both names and your anniversary date
   - **five hidden memories**, one per chapter (inside jokes, first date, your song…), each with an optional photo
   - the three lines the young wizard says at the end, and the name he goes by (defaults to "Harry")
   - your final message, your sign-off and an optional final photo
4. Press **Save**, then **Preview the ending** to watch the finale privately.

Your partner never sees any of this until it unlocks in the game. The final surprise is sent by the server only once both players finish chapter 5.

## 3. Put it online so you can play from two places

The game is a single Node server. It serves the website and runs the multiplayer over WebSockets on the same port. Any host that runs Docker or Node and supports WebSockets will work. It needs **one instance** and a **persistent disk** for `DATA_DIR` (that is where progress, your personalization and photos live).

### Render (easiest)
1. Push this repository to GitHub.
2. On render.com choose **New → Blueprint** and pick the repository. `render.yaml` creates the web service and a 1 GB disk.
3. Add the `SETUP_PIN` environment variable with a PIN of your choice.
4. Open the URL Render gives you, go to Gift Setup and personalize.

### Docker anywhere (Fly.io, Railway, a VPS…)
```bash
docker build -t enchanted-chamber .
```
```bash
docker run -p 3001:3001 -e SETUP_PIN=123456 -v chamber-data:/data enchanted-chamber
```

Environment variables:

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3001` | HTTP port |
| `DATA_DIR` | `./data` | Where rooms, personalization and photos are saved |
| `SETUP_PIN` | random, saved in `DATA_DIR/setup-pin.txt` | PIN for Gift Setup |

## 4. How to play

1. Start a voice or video call with each other. Headphones help.
2. **Player 1** opens the site, watches the letter arrive and chooses **Create a private chamber**. Share the 6-letter code or the invite link.
3. **Player 2** opens the invite link (or chooses **Join with a code** and types the code).
4. Each of you picks a name, a house and a look, then presses **Ready**. Player 1 starts the adventure.
5. Talk! You each see different things. Describe what you see, read your clues aloud and act together.

**Solo mode (play both parts yourself).** On the menu choose **Play both parts (solo)**. One browser joins the chamber as both players. Use the two portraits on the left edge (or the `` ` `` key) to switch between Player 1's and Player 2's view. Each view still shows only that player's clues. A hold-together button holds for both players at once. Progress for both is saved, so a refresh brings both back.

Good to know:
- **Hints:** the lightbulb gives three levels per puzzle, from gentle to the full answer. Nobody can get permanently stuck.
- **Journal** (book icon) keeps every clue you have found. **Satchel** holds items. **Memory Book** (heart) holds unlocked memories. **Map** shows progress.
- **Disconnects and refreshes are fine.** Progress is saved on the server. Reopen the site on the same device and you will be put back in.
- **Settings** (gear): music and effects volume, mute, reduced motion and the wand cursor. Sound only starts after your first tap.

## 5. Developer mode (for testing)

Open **Sound & settings** at the bottom of the menu, or the pause button (⏸) in game, scroll down and choose **Developer mode**. Then enter the password. The default password is **`mischief-managed`**. Set your own with the `DEV_PASSWORD` environment variable; the server prints the current one when it starts.

Once it's unlocked you can:
- **Solve this puzzle:** plays the correct moves, so clues, items and memories arrive as in real play.
- **Jump to a puzzle:** go straight to any of the 14 puzzles.
- **Skip to finale:** watch the ending right away.
- **Show all hints** and **Unlock memories**.
- **Restart game:** back to chapter 1.
- **Back to lobby:** clears progress.

Every action changes the game for **both** players, and the other player sees a short note each time. The password is checked by the server and never sent to the other player's browser. Developer mode stays unlocked until you close the tab or press **Lock**.

## 6. Tests

```bash
npm run typecheck
```
```bash
npm test
```
The end-to-end test plays the whole game in two real browsers (desktop and iPhone-sized) against a running server:
```bash
BASE=http://localhost:3001 SHOTS=./test-results npm run e2e
```
Developer mode end to end:
```bash
BASE=http://localhost:3001 npm run e2e:dev
```

## Project layout

| Path | What |
|---|---|
| `server/` | WebSocket server, rooms, persistence, setup API. `server/game/` is the puzzle engine; every answer is checked on the server |
| `shared/` | Protocol types and chess rules shared by client and server |
| `src/screens/` | Intro cinematic, menu, lobby, finale, gift setup |
| `src/game/` | In-game HUD, dialogue, panels and the puzzle UIs (`puzzles/ch1…ch5.tsx`) |
| `src/scenes/` | The illustrated rooms (SVG) |
| `src/audio/` | Synthesized music and sound effects |
| `tests/` | Unit tests for every puzzle and the two-browser playthrough |
