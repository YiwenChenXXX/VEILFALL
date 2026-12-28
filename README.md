# VEILFALL

**A single-player roguelite tower defense game for the browser**  
English / 简体中文 · v1.1 · [中文玩法与技术说明](GUIDE.zh.md)

The dragon you fight today can defend your next settlement. Hold a gate for twelve waves, bind the local boss as a spirit, and rebuild reclaimed territory. Your next expedition starts with the benefits of the towns you designed.

## Play locally

Open `index.html` in a desktop browser, or serve the project directory with `python3 -m http.server 8413 --bind 127.0.0.1` and open [the local game](http://127.0.0.1:8413/). There is no build step. The game runs without external asset requests.

On first launch choose English or 简体中文. Switch from the top right of the main menu. The browser saves language, campaign progress and daily best locally. Different origins have separate saves. Reloading ends the active battle.

- **Expedition** — Select China, then Deploy. Pick a tower and click a + beside the road. Upgrade it to level three to choose a permanent specialization. Reclaim seven regions on three difficulties.
- **Daily run** — Start with equal resources on a rotating map. Reroll your rewards without changing the encounter sequence. Try to beat your local score by taking optional trials and keeping waves leak-free.
- **Controls** — 1–3 pick towers, Space starts or pauses a wave, and F casts Stillwater. Select a placed tower to upgrade, sell or change target priority.

## Engineering

| Area | Implementation |
| --- | --- |
| Simulation | `engine.js` advances combat at fixed 1/60 second steps. Canvas rendering runs independently in `game.js`. |
| Daily challenge | Separate date-seeded streams drive rewards and encounters. The same local date produces the same map, trial order and elite modifiers. |
| Campaign | `campaign.js` reveals territory with a distance mask. `village.js` directs workers to reachable doors using grid paths. |
| Presentation | `vista.js` caches a procedurally drawn pixel landscape and animates the foreground. `locale.js` maps the UI and content to English. |

Run `node test.cjs` without a browser or third-party packages. Tests include all 21 region and difficulty combinations using a fixed strategy and a late-game save, daily seed consistency, building placement, save migration and one-time rewards. These simulations check correctness rather than human win rates.

## Development notes

Built with JavaScript, HTML5 Canvas, CSS and local browser storage. AI tools assisted with code and visual assets. Scores are local and there is no online leaderboard.
