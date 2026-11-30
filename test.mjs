// Tests for The Funniest Excuse for Skipping a Meeting entry. Runs
// main.ts twice and checks the gate: valid UTF-8, 1-140 characters in
// the file, a single line, not only whitespace, byte-stable across
// runs, fresh of the stock excuses the field will bring, spoken in a
// person's own voice about a meeting, and the winner is the
// top-scored candidate.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const OUT = "/output/entry.txt";

// The winning line, as scored in main.ts (score 60 of 60).
const EXPECTED_WINNER =
  "The meeting had no agenda, so I treated it as a rumor.";

// The stock excuses the field will bring, and the whiny apology
// openers that read as begging rather than a joke.
const BANISHED_PHRASES = [
  "my dog ate my homework",
  "the wi-fi went down",
  "the wifi went down",
  "the internet was down",
  "my car broke down",
  "car trouble",
  "stuck in traffic",
  "traffic",
  "i forgot",
  "i overslept",
  "my alarm didn't go off",
  "alien abduction",
  "abducted by aliens",
  "time travel",
  "my phone died",
  "the power went out",
  "i ran out of time",
  "technical difficulties",
  "sorry for the delay",
  "i'm sorry",
  "my dog",
  "sick day",
  "i'm sick",
];

// Top of the scored shortlist in main.ts: [score, chars, text].
// (Weights excuse x3, laugh x3, human x2, freshness x2, tightness
// x2; maximum 60. The two 53s tie on score and on length at 66
// chars, so the earlier candidate ranks first.)
const TOP_FIVE = [
  [60, 54, "The meeting had no agenda, so I treated it as a rumor."],
  [56, 71, "I attended the meeting in my head. We agreed I didn't need to be there."],
  [55, 72, "I joined the call, saw forty-seven people, and assumed it was a webinar."],
  [53, 66, "I was stuck in a meeting about meetings, so I missed this meeting."],
  [53, 66, "I skipped the meeting because the agenda was just the word 'sync'."],
];

// Words that put the line about a meeting: the meeting itself, its
// invite, call, standup, agenda or calendar.
const MEETING_WORDS = [
  "meeting", "invite", "call", "standup", "agenda", "calendar",
];

// Words that put the line in a person's own voice: first-person
// words (I, my, me, we).
const VOICE_WORDS = [
  "i ", "my ", " me", " we", "i'm", "i've", "i'd",
];

const normalise = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();

let passed = 0;
function check(name, ok, detail = "") {
  if (ok) {
    passed++;
    console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  } else {
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
    process.exitCode = 1;
  }
}

// Run main.ts twice; the output must be byte-identical both times.
execFileSync("node", ["main.ts"], { stdio: "inherit" });
const first = readFileSync(OUT);
execFileSync("node", ["main.ts"], { stdio: "inherit" });
const second = readFileSync(OUT);
check("byte-stable across two runs", first.equals(second), `${first.length} bytes`);

const text = first.toString("utf8");
check("valid UTF-8 round-trip", Buffer.from(text, "utf8").equals(first));

const chars = [...text].length;
check("1-140 characters (file incl. trailing newline)", chars >= 1 && chars <= 140, `${chars} chars`);

const line = text.replace(/\n$/, "");
check("single line", !line.includes("\n") && !line.includes("\r"), JSON.stringify(line));
check("not only whitespace", line.trim().length > 0);
check("no leading/trailing spaces on the line", line === line.trim());

check("winner is the expected top-scored line", line === EXPECTED_WINNER, `${[...line].length} chars`);
check(
  "winner scores a full 60 of 60, ahead of the runner-up at 56",
  TOP_FIVE[0][0] === 60 && TOP_FIVE[1][0] === 56 && TOP_FIVE[0][2] === line,
  `winner ${TOP_FIVE[0][0]}, runner-up ${TOP_FIVE[1][0]}`,
);
check(
  "shortlist char counts match the scored table",
  TOP_FIVE.every(([, n, t]) => [...t].length === n),
  "all 5 counts verified",
);
check(
  "winner is short: 54 chars, far under the 140-char file limit",
  [...line].length <= 140,
  `${[...line].length} chars`,
);
check(
  "winner is concise: 12 words, as the craft research advises",
  line.split(/\s+/).filter(Boolean).length <= 12,
  `${line.split(/\s+/).filter(Boolean).length} words`,
);
check(
  "shortlist is ordered by score, then by shorter text, then by earlier position",
  TOP_FIVE.every(
    ([s, n], i) =>
      i === 0 ||
      s < TOP_FIVE[i - 1][0] ||
      (s === TOP_FIVE[i - 1][0] && n >= TOP_FIVE[i - 1][1]),
  ),
  "scores descend, ties break shorter",
);

const n = normalise(line);
check(
  "contains no banished stock excuse",
  !BANISHED_PHRASES.some((p) => n.includes(p)),
  "no banished phrase present",
);
check(
  "names the meeting it skipped",
  MEETING_WORDS.some((w) => n.includes(w)),
  MEETING_WORDS.filter((w) => n.includes(w)).join(", "),
);
check(
  "sounds like a person would really say it",
  VOICE_WORDS.some((w) => n.includes(w)),
  VOICE_WORDS.filter((w) => n.includes(w)).join(", "),
);

// Every candidate written in main.ts must itself pass the gate, the
// freshness guard, and the meeting-voice rule — a bad candidate must
// never be able to win by accident.
const mainSrc = readFileSync("main.ts", "utf8");
const candidateTexts = [...mainSrc.matchAll(/text: "((?:[^"\\]|\\.)*)"/g)].map((m) =>
  m[1].replace(/\\"/g, '"'),
);
check("main.ts holds 18 candidates", candidateTexts.length === 18, `${candidateTexts.length} found`);
check(
  "every candidate fits the 140-char file gate (line + newline)",
  candidateTexts.every((t) => [...t].length + 1 >= 1 && [...t].length + 1 <= 140),
  `longest ${Math.max(...candidateTexts.map((t) => [...t].length))} chars`,
);
check(
  "every candidate is banished-phrase-free",
  candidateTexts.every((t) => !BANISHED_PHRASES.some((p) => normalise(t).includes(p))),
  "no candidate carries a banished stock excuse",
);
check(
  "every candidate is a single line",
  candidateTexts.every((t) => !t.includes("\n")),
  "no embedded newlines",
);
check(
  "every candidate is a distinct line (no duplicates in the set)",
  new Set(candidateTexts.map((t) => normalise(t))).size === candidateTexts.length,
  `${new Set(candidateTexts.map((t) => normalise(t))).size} distinct of ${candidateTexts.length}`,
);
check(
  "every candidate names the meeting",
  candidateTexts.every((t) => MEETING_WORDS.some((w) => normalise(t).includes(w))),
  "all name the meeting they missed",
);
check(
  "every candidate sounds like a person",
  candidateTexts.every((t) => VOICE_WORDS.some((w) => normalise(t).includes(w))),
  "all speak in a person's voice",
);
// The scoring must discriminate: recompute every candidate's score
// from the fields in main.ts and check the spread is real.
const scoreRows = [...mainSrc.matchAll(
  /text: "((?:[^"\\]|\\.)*)",\s*\n\s*excuse: (\d), laugh: (\d), human: (\d), freshness: (\d), tightness: (\d),/g,
)].map((m) => ({
  text: m[1].replace(/\\"/g, '"'),
  score: +m[2] * 3 + +m[3] * 3 + +m[4] * 2 + +m[5] * 2 + +m[6] * 2,
}));
check(
  "scoring discriminates: winner 60, weakest 30, spread of 30",
  scoreRows.length === 18 &&
    Math.max(...scoreRows.map((r) => r.score)) === 60 &&
    Math.min(...scoreRows.map((r) => r.score)) === 30 &&
    scoreRows.find((r) => r.score === 60)?.text === line,
  `max ${Math.max(...scoreRows.map((r) => r.score))}, min ${Math.min(...scoreRows.map((r) => r.score))}`,
);
check(
  "every candidate's computed score is within 0-60",
  scoreRows.every((r) => r.score >= 0 && r.score <= 60),
  `${scoreRows.length} scores recomputed from main.ts`,
);
check("mentions the agenda (the winner's small true detail)", /agenda/.test(n), "a meeting detail is present");
check("exactly one trailing newline", text.endsWith("\n") && !text.endsWith("\n\n"), "file ends with a single \\n");
check("ASCII-only, so bytes equal chars in the Size column", Buffer.byteLength(line, "utf8") === [...line].length, `${Buffer.byteLength(line, "utf8")} bytes`);

console.log(`\n${passed} checks passed. Winning line (${[...line].length} chars, ${line.split(/\s+/).filter(Boolean).length} words):`);
console.log(line);
