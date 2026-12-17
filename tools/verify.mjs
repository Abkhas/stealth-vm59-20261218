// Verifies every number printed on the cover from the campaign data.
import { TANKS, TIDES, COVER_KINDS, WARDEN_KINDS, VERBS, RULES, campaign, botRun, levelAt } from "../game/src/data.js";

const levels = campaign();
const checks = [];
const eq = (name, got, want) => checks.push([name, got === want, `${got} (want ${want})`]);

eq("tanks", TANKS.length, 48);
eq("tides", TIDES.length, 8);
eq("levels 48x8", levels.length, 384);
eq("medals", levels.length * RULES.medalsPerLevel, 1152);
eq("cover kinds", COVER_KINDS.length, 20);
eq("warden kinds", WARDEN_KINDS.length, 16);
eq("priced verbs", VERBS.length, 5);
eq("cover LV171 pearl", levelAt(170).value, 1080);
eq("shot3 LV236 pearl", levelAt(235).value, 1140);
eq("shot4 LV311 pearl", levelAt(310).value, 975);
eq("almanac haul 1080-44", levelAt(170).value - RULES.waitTollDollars, 1036);
eq("wait toll", RULES.waitTollDollars, 44);
eq("shell noise r", RULES.shellNoiseRadius, 90);
eq("jet noise r", RULES.jetNoiseRadius, 120);
eq("quiet noise r", RULES.quietNoiseRadius, 42);
eq("dim lamp seen", RULES.dimLampSeenPercent, 84);
eq("ink window s", RULES.inkWindowSeconds, 2.6);
eq("wary recovery", `${RULES.waryRecoveryFrom}->${RULES.waryRecoveryTo}/${RULES.waryRecoverySeconds}s`, "76->18/6s");

let unseen = 0, worst = 0;
for (const lv of levels) {
  const r = botRun(lv);
  if (r.unseen) unseen++;
  worst = Math.max(worst, r.peak);
}
eq("bot unseen", unseen, 384);
console.log(`bot worst wary peak ${worst.toFixed(1)}% (near-miss band starts ${RULES.nearMissLow}%)`);

let fail = 0;
for (const [name, ok, detail] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${detail}`);
  if (!ok) fail++;
}
console.log(fail ? `VERIFY FAIL (${fail})` : "VERIFY PASS — 384 levels, 1,152 medals, 20 cover, bot 384/384 unseen");
process.exit(fail ? 1 : 0);
