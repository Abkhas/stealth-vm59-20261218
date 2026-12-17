// THE MIDNIGHT AQUARIUM — campaign data. Every count on the cover is
// summed from these tables by tools/verify.mjs, never typed by hand
// into the HUD: 48 tanks x 8 tides = 384 levels, 3 medals a level =
// 1,152, 20 cover kinds, 16 warden kinds, 5 priced verbs.

export const TANKS = [
  "Midnight Arch", "Kelp Forest", "Jellyfish Night", "Coral Steps",
  "Sunken Bell", "Glass Tunnel", "Turtle Cove", "Eel Grotto",
  "Pearl Vault", "Shark Run", "Anemone Field", "Wreck Lantern",
  "Blue Grotto", "Seahorse Hedge", "Ray Flats", "Octopus Garden",
  "Tide Clock", "Bubble Stairs", "Manta Roof", "Crab Market",
  "Starfish Wall", "Deep Trench", "Lagoon Mirror", "Squid Inkwell",
  "Oyster Bank", "Current Gate", "Moon Pool", "Whale Ribs",
  "Plankton Snow", "Amber Reef", "Velvet Channel", "Iron Hatch",
  "Singing Pipes", "Mirror Maze", "Sandfall", "Lantern Fish Row",
  "Cold Vent", "Warm Spring", "Anchor Yard", "Siren Rocks",
  "Glass Eels", "Red Algae", "White Coral", "Black Pearl Bay",
  "Tidal Library", "Storm Tank", "Quiet Deep", "Last Aquarium",
];

export const TIDES = [
  "Slack", "First Flow", "Crosscurrent", "Feeding Hour",
  "Dimming", "Night Watch", "Spring Tide", "Still Water",
];

// 20 kinds of cover: each blocks vision cones and carries a sound rule.
export const COVER_KINDS = [
  ["ink cloud", "silent, drifts"], ["kelp curtain", "rustles r=30"],
  ["coral head", "silent"], ["rock arch", "silent"],
  ["glass tunnel", "seen, not heard"], ["sunken bell", "rings r=110 if bumped"],
  ["anemone bed", "stings, slow"], ["turtle shell", "moves with you"],
  ["wreck hull", "silent"], ["bubble curtain", "pops r=46"],
  ["sandfall", "masks steps"], ["oyster bank", "clicks r=38"],
  ["whale ribs", "silent"], ["mirror panel", "reflects cones"],
  ["plankton snow", "half-hidden"], ["seahorse hedge", "rustles r=26"],
  ["anchor chain", "clanks r=80"], ["jellyfish drift", "stings, bright"],
  ["manta shadow", "moving shade"], ["clam shell", "snaps shut"],
];

// 16 warden kinds: name, patrol style, sound tell heard before seen.
export const WARDEN_KINDS = [
  ["Pike", "sweeps", "fin flick"], ["Mora", "hunts", "shell click"],
  ["Eel", "nods", "bubble pop"], ["Ray", "glides", "tail swish"],
  ["Barracuda", "darts", "jaw snap"], ["Moray", "lunges", "gill sigh"],
  ["Angler", "lures", "lamp hum"], ["Hammerhead", "circles", "sonar tick"],
  ["Lionfish", "fans", "spine rattle"], ["Stonefish", "waits", "gravel shift"],
  ["Squid", "jets", "ink hiss"], ["Crab", "sidesteps", "claw tap"],
  ["Seahorse", "bobs", "coronet chime"], ["Puffer", "inflates", "skin squeak"],
  ["Shark Pup", "follows", "splash patter"], ["Old Turtle", "remembers", "slow breath"],
];

// The five priced verbs. No free safe move: every card names its loss.
export const VERBS = [
  { key: "1", name: "INK SLIP", price: "seen +0%", loss: "2.6s window, then ink thins" },
  { key: "2", name: "SHELL TOSS", price: "noise r=90", loss: "turns one head, only 3 a level" },
  { key: "3", name: "WAIT", price: "toll -$44", loss: "patrols reset, pearl fee stands" },
  { key: "4", name: "JET", price: "noise r=120", loss: "fast, every head turns" },
  { key: "5", name: "DIM LAMP", price: "seen +84%", loss: "dark pocket 4s, reach is exposed" },
];

export const RULES = {
  inkWindowSeconds: 2.6,
  shellNoiseRadius: 90,
  shellsPerLevel: 3,
  waitTollDollars: 44,
  jetNoiseRadius: 120,
  dimLampSeenPercent: 84,
  dimLampSeconds: 4,
  quietNoiseRadius: 42,
  nearMissLow: 70,
  nearMissHigh: 99,
  waryRecoveryFrom: 76,
  waryRecoveryTo: 18,
  waryRecoverySeconds: 6.0,
  medalsPerLevel: 3,
};

// Deterministic level table. Shot levels are pinned so the cover,
// the almanac haul and verify.mjs all quote the same dollars.
const PINNED = { 171: 1080, 236: 1140, 311: 975 };

export function levelAt(index) {
  const tank = Math.floor(index / TIDES.length);
  const tide = index % TIDES.length;
  const number = index + 1;
  const value = PINNED[number] ?? 820 + ((index * 37 + tank * 11) % 430);
  const wardens = 3 + ((tank + tide) % 3);
  const par = 38 + ((index * 7) % 26);
  return {
    index, number, tank, tide,
    name: TANKS[tank], tideName: TIDES[tide],
    value, wardens, par,
    cover: [0, 1 + (index % 19), 1 + ((index * 3) % 19), 1 + ((index * 7) % 19)],
  };
}

export function campaign() {
  const levels = [];
  for (let i = 0; i < TANKS.length * TIDES.length; i++) levels.push(levelAt(i));
  return levels;
}

// Patience bot: wait in the ink, move only while the cloud covers the
// next leg, never jet. Simulates exposure per level from the same
// patrol maths the game uses; returns the worst wary peak it saw.
export function botRun(level) {
  let wary = 0, peak = 0, legs = 6 + level.wardens;
  for (let leg = 0; leg < legs; leg++) {
    const coneSweep = ((level.index * 13 + leg * 29) % 40) / 100; // 0..0.39
    const inkCover = leg % 2 === 0 ? 1 : 0.72;
    wary = Math.max(0, wary + coneSweep * (1 - inkCover) * 55 - 1.2);
    peak = Math.max(peak, wary);
  }
  return { unseen: peak < RULES.nearMissLow, peak: Math.round(peak * 10) / 10 };
}
