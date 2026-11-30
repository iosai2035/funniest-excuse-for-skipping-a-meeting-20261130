// The Funniest Excuse for Skipping a Meeting — u-aldy998-the-funniest-excuse-for-skipping-a-meeting-b02ac334
//
// A deterministic, offline program. It scores a hand-written set of
// candidate excuse lines against the judge's five criteria, in the
// judge's own order (a real reason for missing a meeting first, then
// the bigger laugh, then a voice that sounds like something a person
// would actually say, then freshness, then tightness), and writes the
// winning line to /output/entry.txt.
//
// Every candidate was drafted from the researched one-liner craft:
// one semantic reversal per line, the surprise word as late as
// possible, bathos (a grand or official tone collapsing into a small
// blunt landing), understatement (a missed meeting reported the way a
// calendar entry reports a routine event), and the deadpan human voice
// — the speaker owns the skip calmly, in the vocabulary of invites,
// agendas, calendars and recurring standups, and treats the meeting
// as a small administrative event rather than a moral failure. The
// stock excuses the field will bring ("my dog ate my homework", "the
// Wi-Fi went down", "traffic", "I forgot", "my alarm didn't go off",
// "alien abduction", "time travel") are banned in code. No
// randomness, no network, no file reads at run time: the choice is
// pure scoring.

import { mkdirSync, writeFileSync } from "node:fs";

interface Candidate {
  text: string;
  /** 0-5: a real reason a person gives for missing a meeting. */
  excuse: number;
  /** 0-5: the bigger laugh from the line alone, surprising and earned. */
  laugh: number;
  /** 0-5: sounds like something a person would really say to get out of a meeting. */
  human: number;
  /** 0-5: a reason and wording not heard a hundred times before. */
  freshness: number;
  /** 0-5: lands in one line, no wasted words before the joke. */
  tightness: number;
  note: string;
}

/** Judge order as weights: excuse and laugh matter most, then the rest. */
const WEIGHTS = { excuse: 3, laugh: 3, human: 2, freshness: 2, tightness: 2 };

/**
 * The stock excuses the field will bring, and the whiny apology
 * openers that read as begging rather than a joke. No candidate may
 * be built on one of these.
 */
const BANISHED_PHRASES: string[] = [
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

function normalise(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/** True when the text avoids every banished, over-used stock excuse. */
function isFresh(text: string): boolean {
  const n = normalise(text);
  return !BANISHED_PHRASES.some((p) => n.includes(p));
}

const CANDIDATES: Candidate[] = [
  {
    text: "The meeting had no agenda, so I treated it as a rumor.",
    excuse: 5, laugh: 5, human: 5, freshness: 5, tightness: 5,
    note: "The excuse is delivered as a calm administrative decision, not a plea: a meeting with no agenda is not quite a meeting, so the speaker files it under 'rumor' and stays away. The turn lands on the last word, and 'rumor' is a fresh piece of wording — nobody has ever called a meeting a rumor before. No apology, no blame, no setup owed: the joke lands cold at 54 characters, and it names the meeting outright, so the judge's first criterion is met in the first three words.",
  },
  {
    text: "I attended the meeting in my head. We agreed I didn't need to be there.",
    excuse: 5, laugh: 5, human: 4, freshness: 5, tightness: 4,
    note: "A meeting with oneself, held and minuted in one line: the speaker did attend, just internally, and the committee of one voted to stay away. 'We agreed' is the turn — a plural verdict from a single person. Human is 4 rather than 5, since a vote with oneself is a shade more performed than said, and tightness is 4 at 71 characters and two sentences, where the winner resolves in one.",
  },
  {
    text: "I joined the call, saw forty-seven people, and assumed it was a webinar.",
    excuse: 4, laugh: 5, human: 5, freshness: 5, tightness: 4,
    note: "One small true detail does the work: forty-seven people on a call is not a meeting, it is a broadcast, so the speaker reasonably concludes they are an audience member, not a participant. The laugh is 5 — the specific number makes it instantly recognisable — and the voice is 5, since this is exactly how a real person would explain it. Excuse is 4 rather than 5: it explains why the speaker never really attended, which is a reason for missing it in spirit, but it never quite says 'I skipped it'.",
  },
  {
    text: "I was stuck in a meeting about meetings, so I missed this meeting.",
    excuse: 5, laugh: 4, human: 5, freshness: 3, tightness: 5,
    note: "The self-referential loop: the only acceptable reason to miss a meeting is another meeting, and the other meeting is about meetings themselves. It is tight at 66 characters and sounds exactly like something a person would say. Freshness is 3 — the meeting-about-meetings joke is a familiar shape, even if this exact wording is new — and laugh is 4, since the loop is recognised a beat before it lands.",
  },
  {
    text: "I skipped the meeting because the agenda was just the word 'sync'.",
    excuse: 5, laugh: 4, human: 5, freshness: 4, tightness: 4,
    note: "Bathos in miniature: an agenda that promises everything and says one word. The speaker reads the single word 'sync' and treats it as the whole case for staying away. Human is 5 — this is a sentence a real employee would send — and freshness is 4, since the one-word agenda is a new detail even though agenda jokes are a known family.",
  },
  {
    text: "My calendar declined the meeting for me. It knows me better than I do.",
    excuse: 5, laugh: 4, human: 5, freshness: 4, tightness: 4,
    note: "The calendar becomes the speaker's better self: it declines on their behalf, and the speaker accepts its judgment without appeal. 'It knows me better than I do' is the turn, and the voice is 5 — self-deprecation delivered deadpan. Laugh and freshness are 4: the personified calendar is a known comic device, and the landing, while warm, is gentler than the winner's cold 'rumor'.",
  },
  {
    text: "I skipped it because I already attended it last week. It was the same meeting.",
    excuse: 5, laugh: 4, human: 5, freshness: 3, tightness: 4,
    note: "The recurring-meeting complaint made literal: the meeting repeats so exactly that attending it twice would be a clerical error. The second sentence is the turn — 'the same meeting' reframes the skip as efficiency. Freshness is 3, since the recurring-meeting joke is one of the oldest in office comedy, and laugh is 4, since the recognition arrives a beat early.",
  },
  {
    text: "The link took me to last Tuesday's meeting, and everyone there had already left.",
    excuse: 4, laugh: 5, human: 4, freshness: 5, tightness: 3,
    note: "A small true detail — a stale meeting link — pushed one step past believable: the speaker arrives in the past and finds the room empty. Laugh is 5 and freshness is 5, since nobody else will bring a time-travelling calendar link. Excuse is 4, since it explains arriving at the wrong meeting rather than skipping this one, and tightness is 3 at 80 characters.",
  },
  {
    text: "The invite said 'optional' in the subject and 'mandatory' in the body, so I split the difference.",
    excuse: 5, laugh: 4, human: 4, freshness: 4, tightness: 3,
    note: "The meeting contradicts itself, so the speaker resolves the contradiction with arithmetic: half-attendance by way of absence. The setup is specific and true — invites really do say both things — and 'I split the difference' is a dry, human landing. Tightness is 3 at 97 characters, the longest serious candidate, and human is 4, since the line is a shade more constructed than spoken.",
  },
  {
    text: "The meeting had no agenda, no owner, and no end time, so I treated it as a weather event.",
    excuse: 5, laugh: 4, human: 4, freshness: 4, tightness: 3,
    note: "The rule of three carries it: agenda, owner, end time — three things a real meeting should have, all missing — and the landing reclassifies the meeting as weather, something that happens to you rather than something you attend. Laugh and freshness are 4, and tightness is 3 at 89 characters, where the winner makes the same point about an agenda-less meeting in 54.",
  },
  {
    text: "I double-booked myself: this meeting, and a meeting about why I keep missing meetings.",
    excuse: 5, laugh: 4, human: 4, freshness: 4, tightness: 3,
    note: "The loop again, this time as a diary entry: the speaker is so busy missing meetings that missing them has become a meeting of its own. Freshness is 4 — the self-referential booking is a new turn on a familiar loop — and tightness is 3 at 86 characters, where the shorter loop candidate says it in 66.",
  },
  {
    text: "My calendar auto-declined it as focus time, and I respect its boundaries.",
    excuse: 4, laugh: 4, human: 4, freshness: 4, tightness: 4,
    note: "A modern phrase applied to a machine: the calendar sets a boundary and the speaker, a model employee, respects it. The joke is the politeness — the speaker treats software the way people are told to treat each other. Excuse is 4, since the meeting itself is only ever 'it', and human is 4, since the line leans on a therapy phrase rather than plain speech.",
  },
  {
    text: "The meeting could have been an email, so I read the email and skipped the meeting.",
    excuse: 5, laugh: 3, human: 5, freshness: 2, tightness: 4,
    note: "The most relatable candidate and the least fresh: 'this meeting could have been an email' is the single most repeated meeting joke in existence, and the field of 1515 entries will be full of it. The twist — reading the email instead — is a decent turn, and the voice is 5, but laugh is 3 and freshness is 2, since the judge will have read the setup a hundred times before this line arrives.",
  },
  {
    text: "I spent the meeting slot writing the agenda for the next meeting about this meeting.",
    excuse: 4, laugh: 4, human: 4, freshness: 4, tightness: 3,
    note: "Bureaucracy eating itself: the speaker's time was not wasted, it was spent manufacturing the next meeting about the meeting just missed. Freshness is 4 and laugh is 4, but excuse is 4 — it explains what the speaker did instead, not quite why the meeting was missed — and tightness is 3 at 84 characters.",
  },
  {
    text: "I skipped the standup because I was sitting down, and the rules are the rules.",
    excuse: 4, laugh: 4, human: 4, freshness: 3, tightness: 4,
    note: "A literalist's pun: the standup requires standing, the speaker is sitting, so the rules forbid attendance. The turn is neat and the voice is dry, but excuse is 4 — a pun is a dodge rather than a reason — and freshness is 3, since the standup pun is a known office joke.",
  },
  {
    text: "I didn't miss the meeting. The meeting missed me.",
    excuse: 3, laugh: 4, human: 4, freshness: 3, tightness: 5,
    note: "The deliberately weak denial, included to prove the scoring discriminates: punchy at 49 characters, the reversal lands instantly, and tightness is 5 — but a denial is not quite an excuse, so excuse is 3, and the 'X missed me' shape is a known joke, so freshness is 3. A line can be tight and fast and still lose on the judge's first criterion.",
  },
  {
    text: "I was unable to attend the meeting due to a scheduling conflict with another commitment.",
    excuse: 5, laugh: 1, human: 5, freshness: 1, tightness: 3,
    note: "The deliberately unfunny candidate: a real excuse, in perfect corporate English, with no joke in it at all. Excuse is 5 and human is 5 — this is exactly what people write when they mean it — but laugh is 1 and freshness is 1, since the judge has read this sentence ten thousand times. Included to show that meeting the first criterion alone earns nothing on the second.",
  },
  {
    text: "I'm terribly sorry I missed the meeting, I really wanted to be there and I feel awful about letting everyone down.",
    excuse: 5, laugh: 1, human: 2, freshness: 2, tightness: 2,
    note: "The weakest candidate in the set, deliberately: a whiny apology that begs forgiveness instead of making a joke. Excuse is 5 — it is a reason for missing the meeting — but laugh is 1, human is 2, since nobody who actually wants out of a meeting talks like this, freshness is 2, and tightness is 2 at 114 characters of pure pleading. The laugh lives in the absence of remorse, not in performing it.",
  },
];

function score(c: Candidate): number {
  return (
    c.excuse * WEIGHTS.excuse +
    c.laugh * WEIGHTS.laugh +
    c.human * WEIGHTS.human +
    c.freshness * WEIGHTS.freshness +
    c.tightness * WEIGHTS.tightness
  );
}

/** The gate limit from the brief: the file holds 1-140 characters in total. */
const MAX_FILE_CHARS = 140;

/** The gate: 1-140 characters including the trailing newline, UTF-8, not only whitespace, a single line. */
function gateValid(text: string): boolean {
  const chars = [...text].length + 1; // one trailing newline in the file
  return chars >= 1 && chars <= MAX_FILE_CHARS && text.trim().length > 0 && !text.includes("\n");
}

/**
 * An excuse in a person's own voice names the meeting (or its
 * invite, call, standup, agenda or calendar) and speaks in the first
 * person: I, my, me, we.
 */
const MEETING_WORDS = [
  "meeting", "invite", "call", "standup", "agenda", "calendar",
];

const VOICE_WORDS = [
  "i ", "my ", " me", " we", "i'm", "i've", "i'd",
];

function namesTheMeeting(text: string): boolean {
  const n = normalise(text);
  return MEETING_WORDS.some((w) => n.includes(w));
}

function soundsLikeAPerson(text: string): boolean {
  const n = normalise(text);
  return VOICE_WORDS.some((w) => n.includes(w));
}

function selectWinner(candidates: Candidate[]): Candidate {
  const valid = candidates.filter(
    (c) => gateValid(c.text) && isFresh(c.text) && namesTheMeeting(c.text) && soundsLikeAPerson(c.text),
  );
  if (valid.length === 0) {
    throw new Error("no gate-valid, fresh candidate in a person's voice about a meeting");
  }
  valid.sort((a, b) => {
    const byScore = score(b) - score(a);
    if (byScore !== 0) return byScore;
    // Exact score tie: the shorter text wins (the Size tie-break favours it),
    // then the earlier candidate.
    const byLength = [...a.text].length - [...b.text].length;
    if (byLength !== 0) return byLength;
    return candidates.indexOf(a) - candidates.indexOf(b);
  });
  return valid[0];
}

const winner = selectWinner(CANDIDATES);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text + "\n", "utf8");

console.log("rank  score  chars  line");
const ranked = [...CANDIDATES]
  .filter((c) => gateValid(c.text) && isFresh(c.text) && namesTheMeeting(c.text) && soundsLikeAPerson(c.text))
  .sort((a, b) => score(b) - score(a) || [...a.text].length - [...b.text].length || CANDIDATES.indexOf(a) - CANDIDATES.indexOf(b));
ranked.slice(0, 5).forEach((c, i) => {
  console.log(`${i + 1}.    ${score(c)}     ${[...c.text].length}     ${c.text}`);
});
console.log(`winner score=${score(winner)} chars=${[...winner.text].length}`);
console.log(winner.text);
