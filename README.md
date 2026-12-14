# Banners of Peakkk

A 2D isometric medieval RTS for one player. You lead the **Green** kingdom against an AI-controlled **Yellow** realm. Gather resources, build a base, raise an army and destroy every Yellow building to win.

## Play

Open `index.html` in a browser. There is no server or build step; the compiled C core is already embedded in `js/wasm_blob.js`, so it works straight from `file://`.

Press **F1** in game for the full controls.

## What's in the game

- **Economy:** builders chop trees, work farms (3 per farm), and mine gold and stone. Resources are carried back to a Town Center or Storehouse, so placing Storehouses near forests and mines matters.
- **Population:** every unit costs pop. Build Houses (+5) to raise the cap, up to 120.
- **Buildings and what they train:** Town Center (builders, spearmen), Barracks (swordsmen), Bowyer (archers), Stable (cavalry), Port (warships, lake shore only), Hunters Lodge (wardens, Ironwood only), Siege Camp (catapults, Sunhold only), Wizard Tower (wizards). Also House, Farm, Storehouse, Blacksmith (upgrades) and Watch Tower. The builder's command card has a **More** button for the second page (Hunters Lodge / Siege Camp / Wizard Tower).
- **Wizard:** a frail spellcaster (range 6 magic bolts) who can also cast **Fireball** (button or `D`, then click a target within 9 tiles): 55 damage in a 2.6-tile blast, ignoring armor (40% against buildings), 22 s cooldown. The AI casts it at clumps of enemies it can see.
- **Units:** Builder, Swordsman, Spearman, Archer, Cavalry and Warship (built at the Port, fights on the central lake).
- **Counters:** swordsmen beat spearmen, spearmen beat cavalry, cavalry beat archers, archers beat swordsmen.
- **Upgrades:** the Blacksmith researches weapon and armor levels.
- **Save and load:** **F5** saves the game, **F9** loads it (also a Load Game button in the main menu). The browser version keeps one save in local storage (the 💾 / 📂 buttons do the same); the SDL version writes `peakkk.sav` in your user data folder (set `PEAKKK_SAVE=/some/file` to use another file). The simulation saves its whole state, so a loaded game plays out exactly as the original would have; saves from a different build of the game are refused instead of being misread.
- **End screen:** after a win or a defeat you see how the game went for you and for Yellow: units trained, killed and lost, buildings built and destroyed, and resources gathered.
- **Smarter AI (Normal and Hard):** the AI picks counters to what you field (spearmen against cavalry, swordsmen against spears, no more archers into a cavalry army), saves up for key buildings such as the stable once it has a standing army, and sends small cavalry raids at your builders that fall back when its base is threatened. Easy keeps the simple behaviour. Win rates against the test bot stay close to the earlier balance table.
- **Two factions:** pick one in the main menu (or `--faction 0|1` for the SDL binary); the AI plays the other. **Ironwood Rangers**: archers and spearmen cost 15% less, archers hit 20% harder, spearmen +10% health; cavalry is frailer (-10% health, +10% cost) and swordsmen hit 5% softer. Unique unit: the **Warden**, a fast skirmisher trained at the Hunters Lodge (good against cavalry, shorter reach than an archer). **Sunhold Legion**: swordsmen +15% health and +10% damage, cavalry +10% health and +8% speed, builders +10% speed, warships +10% health; archers -5% health. Unique unit: the **Catapult**, a slow siege engine trained at the Siege Camp (long range, big damage to buildings, helpless in melee). The modifiers live in `FAC` in `c/game.c` and the unit stats in `js/defs.js` (`faction:` field; `g_set_faction(team, f)` before `g_init`; 0 is the neutral classic setup that tests and bots use, with no faction units). Balance was tuned with `build/bot_player SEEDS MIN STRAT DIFF MAP BOTFAC AIFAC [AIFAIR]`: over 108 games on three maps the two sides split 54/54, though single maps swing (the Legion does better on the lake map, the Rangers on open plains).
- **Fog of war:** on by default (toggle in the main menu, or `--no-fog` for the SDL binary). You only see what your units and buildings can see; explored ground stays dimly visible, enemy units and unexplored resources vanish from view, and enemy buildings you have scouted are remembered where you last saw them. The simulation filters the snapshot itself (`g_set_fog`, `g_fog`), so neither front end can draw or pick what it should not see. The enemy AI plays fair too while fog is on: it only counts and targets what its own units and buildings can see (same radii), remembers enemy buildings it has spotted, knows where your start is, and scouts the map when it has nothing left to attack. With fog off it sees everything, as before (`g_set_ai_fair` overrides this for bots and tests).
- **Maps:** pick one in the main menu (web and SDL). *Central Lake* is the classic; *Open Plains* has no water and few trees; *Twin Fords* is a winding river with three crossings; *Pond Country* scatters small ponds (Ports work on any water); *Deep Forest* fills the map with woods and leaves a road between the bases. Each seed generates a different layout, and every map is checked for a land route between the bases and for enough resources.
- **Enemy AI:** three difficulties (Easy, Normal, Hard). It builds an economy, expands its base, researches upgrades and sends growing attack waves.
- **Ranks and veterancy.** Soldiers earn experience for every enemy soldier they kill (equal to its population cost) and are promoted at 3, 8 and 16 points: Veteran, Elite, Champion. Each rank gives +1 armor against melee and pierce attacks (stacking with Blacksmith upgrades), +6% damage and +8% health, and a promotion heals a quarter of the new maximum. Gold chevrons over a unit show its rank, a golden flash marks a promotion, and the info panel shows rank and progress. Workers, siege and Fireball kills do not count.
- **More faction units and upgrades.** Rangers add the **Treant** (Hunters Lodge: a slow, towering tank, 210 HP, heavy pierce armor, pop 3) and Legion add the **Paladin** (Stable: heavy plate cavalry, 160 HP, pop 3). Each faction building also researches two upgrades (two levels each): Rangers get *Ironwood Fletching* (+15% archer and warden damage per level) and *Woodland Stride* (+8% soldier speed); Legion get *Siegecraft* (+20% catapult and warship damage) and *Legion Discipline* (+10% melee damage). The AI trains the new units and researches the upgrades on Normal and Hard.
- **More natural map features.** *Berry bushes* (180 food each) grow near every base and in the middle of every map: builders gather them like any resource, and the AI uses nearby ones too. A sixth map, *Highlands*, adds *rock ridges*: raised, impassable cliffs laid out in point-symmetric pairs with deliberate gaps, so the land breaks into passes and choke points (the generator checks that the two bases stay connected). Pick it from the menu or with `--map highlands`.
- **Hills and marsh.** Grassy *hills* (lighter turf) give ranged units standing on them +1.5 range; melee units get nothing. *Marsh* (dark boggy ground with puddles and reeds) slows land units to 60% speed, makes pathfinding prefer to go around it, and cannot be built on. Both are laid out in point-symmetric pairs on open ground after resources are placed, so they never remove a mine or tree and stay fair. Plains and Highlands have hills only; Central Lake, River and Pond Country have both; Deep Forest has hills only.

## Linux download (no terminal needed)

On the GitHub page open **Releases**, download `peakkk-linux-x86_64.tar.gz`, right-click it and choose *Extract*, then double-click the file `peakkk` (if nothing happens: right-click it > Properties > Permissions > allow executing as a program). It is one self-contained file: SDL2 is built in, so nothing needs installing. Press F1 in the game for the controls.

Releases are built automatically by GitHub when a version tag such as `v1.0` is pushed (or by running the *Linux build* workflow by hand). To build the same files yourself, run `make dist-linux` (see `tools/build_static.sh` for the dependencies).

## How it's built

The simulation (map generation, A* pathfinding, units, buildings, economy, combat and the enemy AI) is written in **C** (`c/game.c`) and compiled to **WebAssembly**. The browser side (`js/ui.js`) only draws the isometric view, the HUD and handles input.

```
c/game.c          the whole simulation, freestanding C99 (no libc)
c/defs.h          generated from js/defs.js by tools/gen_defs.js
js/defs.js        unit / building / tech data tables (single source of truth)
js/game_wasm.js   JS bridge: loads the wasm and exposes the game state to the UI
js/wasm_blob.js   the compiled game.wasm, embedded as base64 (generated)
js/ui.js          isometric renderer, minimap, HUD, input
tests/sim_test.c  native C tests
sdl/              native SDL2 front end (see below): ui.h input + HUD, render.h world drawing, gfx.h 2D batch layer, main.c
tests/sdl_smoke.c headless smoke test of the SDL2 front end
```

## Building and testing

You only need this if you change the C code or the data tables.

Requirements: `node`, `clang` with the wasm32 target and `wasm-ld`, and `gcc` (or clang) for the native tests.

```
make          # regenerate c/defs.h, build build/game.wasm, embed it in js/wasm_blob.js
make test     # build and run the native C tests
make clean
```

The native tests include the real `c/game.c`, so they test exactly the code that ships. They check map generation, pathfinding between the bases, gathering and farming, combat counters, and full AI-vs-AI games on Normal and Hard, plus an idle player against the AI on every difficulty.

To change a unit's stats or a building's cost, edit `js/defs.js` and run `make`.

## Balance testing

`tests/bot_player.c` is a scripted player (economy, production, upgrades, defence, attack waves) that plays team 0 against the AI headless, using only the public `g_*` API. It is there to measure difficulty instead of guessing at it:

```
make bot BOT_ARGS="30 45 both all"     # seeds, max minutes, strategy (boom|rush|both), difficulty (0|1|2|all), map (0 lake, 1 plains, 2 river, 3 ponds, 4 forest)
BOT_TRACE=1 ./build/bot_player 1 15 boom 1   # print the bot's economy every 20 s of game time
```

Win rates of the bot's sensible `boom` strategy over 30 maps (`rush` is a deliberate all-in at 12 soldiers):

| AI difficulty | boom | rush |
|---|---|---|
| Easy | 87% | 87% |
| Normal | 47% | 27% |
| Hard | 17% | 27% |

The bot is a mediocre player, so read these as a curve, not as what a person would score. Hard used to win against the bot 0 times in 30 (its +300 starting resources, x1.25 gathering and 33% faster build order were too much); it is now beatable but still clearly harder than Normal. If you retune `DIFFS` in `js/defs.js`, re-run the sweep: a first guess of "delay the AI's first attack" made Normal *harder* (the AI just built a bigger economy), which is why the numbers are worth checking.

## Native SDL2 front end

The same C simulation also runs as a desktop game, with the browser UI replaced by an SDL2 one (`sdl/`). It links `c/game.c` as a separate object and talks to it through the same `g_*` functions the WebAssembly build exports (declared in `sdl/sim.h`), so both front ends play identically.

Requirements: SDL2 >= 2.0.18 with development files (`libsdl2-dev` on Debian/Ubuntu) and a C compiler.

```
make sdl            # build build/peakkk_sdl
make run-sdl        # build and start it
make test-sdl       # headless smoke test: injects mouse / keyboard events into the real UI (no display needed)
make fuzz-sdl       # random-input fuzz of the UI under ASan + UBSan (./build/sdl_fuzz [events] [seed])
./build/peakkk_sdl --start --difficulty hard --map river --seed 7
```

Controls are the same as in the browser (press **F1**), except that the HUD uses a built-in ASCII bitmap font, so units, buildings and commands are labelled with letters and short names instead of emoji. Sound uses the same tiny synth as the web version (UI blips, melee hits, arrows, deaths, victory and defeat jingles and an original medieval-style background tune - a 6/8 dance in D Dorian with a plucked lute lead, a flute answer, a held drone and a soft tabor, defined in `js/defs.js` as `MUSIC` so both front ends play the same piece; **M** mutes everything, **N** just the music); if no audio device can be opened the game just runs silent. `--frames N --shot out.bmp` runs N frames at a fixed timestep and saves a screenshot, which is handy for CI.

The core picks the terrain with `g_set_map(n)` before `g_init` (default 0, the classic lake). Map names live in `js/defs.js` (`MAPS`). `sdl/gamedata.h` (names, descriptions, team colours, map names) is generated from `js/defs.js` by `tools/gen_sdl_data.js`; `make` keeps it up to date.
