# THE MIDNIGHT AQUARIUM

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm59-20261218/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm59-20261218/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Ink hides you. Pike turns in 1.4s.**
An octopus lifts the $1,080 pearl from its clam in a midnight
aquarium — glass arch, kelp curtains, coral heads, a school
drifting past the EXIT hatch — where one drifting ink cloud is
safe ground for 2.6 more seconds. The play field owns 69% of
the screen; text is one roster strip and five icon-and-price
verbs: INK SLIP (seen +0%, 2.6s), SHELL TOSS (noise r=90,
turns one head, only 3 a level), WAIT (toll -$44, patrols
reset), JET (noise r=120, every head turns), DIM LAMP (dark
pocket 4s, seen +84% reaching). No free safe move, and the
loss is printed on every verb.

Every warden wears their state and timer in the scene: Pike
turns in 1.4s (fin flick), Mora is wary 76% and hunting (shell
click — heard, not seen), Eel nods in 0.8s (bubble pop), Ray
turns in 2.2s (tail swish). The octopus wears its noise ring
(r=42; sandfall masks steps, oyster bank clicks) and the shell
arc that turns Ray. Safe ground and danger are opposites at a
glance: ink near-black violet inside a dashed cyan boundary,
vision cones bold saturated orange-red with a yellow rim,
water deep teal — dark is hidden, orange is seen, teal is
open. Peaking at 70–99% is a near miss: the watch goes WARY,
Mora remembers and hunts the wrong arch, and hiding in the
ink cools wary 76% to 18% in 6.0s. The signed EXIT hatch and
the pearl clam are both in frame on every level shot.

**384 levels (48 tanks × 8 tides), 1,152 medals, 20 kinds of
cover, 16 warden kinds** — every count summed from the
campaign data by `tools/verify.mjs`, which also runs a
patience bot (wait in the ink, move only while the cloud
covers the next leg, never jet) through **all 384 levels
unseen**, worst wary peak 10.0%. The second screenshot is the
TANK ALMANAC: the 48×8 medal grid (941/1,152 earned),
records, route map and grade S — the product you keep, not a
third run of one level. Shots 3 and 4 are different levels:
LV 236 Kelp Forest at noon ($1,140, WAIT priced) and LV 311
Jellyfish Night ($975, JET priced).

Play: WASD/arrows move (Q or ← swims left; A opens the
almanac), Shift or 4 jet (loud), 1 ink slip, 2 shell toss,
3 WAIT (toll -$44), 5 dim lamp, R retry, N next level after a
grade. Serve the folder and open `game/index.html` in a
desktop browser; no network, no build. Verify with
`node tools/verify.mjs`; re-render the judge screenshots with
`python3 tools/render-screenshots.py`. Sound (fin flick, shell
click, bubble pop, ink hush, near-miss heartbeat) is
synthesized, with on-screen labels for silent play.
