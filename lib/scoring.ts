import { QUESTIONS_30Q, IndexCode } from "@/lib/questions";

export type Answers30Q = number[]; // length 30, each 1..5

export type IndexScores = Record<IndexCode, { raw: number; minRaw: number; maxRaw: number; percent: number }>;

export type Levels = {
  R: { base: 1 | 2 | 3 | 4; code: string };
  L: { base: 1 | 2 | 3 | 4; code: string };
  S: { base: 1 | 2 | 3 | 4; code: string };
  W: { base: 1 | 2 | 3 | 4; code: string };
  P: { base: 1 | 2 | 3 | 4; code: string };
  C: { base: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; code: string; group: 1 | 2 };
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function validateAnswers30Q(answers: unknown): asserts answers is Answers30Q {
  if (!Array.isArray(answers) || answers.length !== QUESTIONS_30Q.length) {
    throw new Error(`answers must be an array of length ${QUESTIONS_30Q.length}`);
  }
  for (const a of answers) {
    if (typeof a !== "number" || !Number.isInteger(a) || a < 1 || a > 5) {
      throw new Error("each answer must be an integer 1..5");
    }
  }
}

export function computeIndexScores(answers: Answers30Q): IndexScores {
  const sums: Record<IndexCode, number> = { R: 0, L: 0, S: 0, W: 0, P: 0, C: 0 };

  for (let i = 0; i < QUESTIONS_30Q.length; i++) {
    const q = QUESTIONS_30Q[i];
    const a = answers[i];
    sums[q.index_code] += a;
  }

  const scores = {} as IndexScores;
  (Object.keys(sums) as IndexCode[]).forEach((code) => {
    const raw = sums[code];
    const minRaw = 5; // 5 items * 1
    const maxRaw = 25; // 5 items * 5
    const percent = ((raw - minRaw) / (maxRaw - minRaw)) * 100;
    scores[code] = { raw, minRaw, maxRaw, percent: clamp(Number(percent.toFixed(2)), 0, 100) };
  });

  return scores;
}

export function computeLevels(scores: IndexScores): Levels {
  const to4 = (raw: number): 1 | 2 | 3 | 4 => {
    // Equal-width bins over 5..25: [5-10]=1, [11-15]=2, [16-20]=3, [21-25]=4
    if (raw <= 10) return 1;
    if (raw <= 15) return 2;
    if (raw <= 20) return 3;
    return 4;
  };

  const cPercent = scores.C.percent;
  const cBase = (Math.floor(cPercent / 12.5) + 1) as Levels["C"]["base"]; // 1..8
  const c = clamp(cBase, 1, 8) as Levels["C"]["base"];
  const cGroup: 1 | 2 = c <= 4 ? 1 : 2;

  const rBase = to4(scores.R.raw);
  const lBase = to4(scores.L.raw);
  const sBase = to4(scores.S.raw);
  const wBase = to4(scores.W.raw);
  const pBase = to4(scores.P.raw);

  const split = (base: 1 | 2 | 3 | 4, codeLetter: "R" | "L" | "S"): string => {
    if (base !== 4) return String(base);
    return cGroup === 1 ? "4-1" : "4-2";
  };

  return {
    R: { base: rBase, code: split(rBase, "R") },
    L: { base: lBase, code: split(lBase, "L") },
    S: { base: sBase, code: split(sBase, "S") },
    W: { base: wBase, code: String(wBase) },
    P: { base: pBase, code: String(pBase) },
    C: { base: c, code: String(c), group: cGroup },
  };
}

export function buildTypeCode(levels: Levels): string {
  // Example: R3-L2-S4-2-W3-P2-C6
  return `R${levels.R.code}-L${levels.L.code}-S${levels.S.code}-W${levels.W.code}-P${levels.P.code}-C${levels.C.code}`;
}

export function buildTypeId(levels: Levels): number {
  // 8 * 4^5 = 8192 combinations, using BASE levels for R/L/S/W/P.
  // Ordering: C, R, L, S, W, P
  const c = levels.C.base - 1; // 0..7
  const r = levels.R.base - 1; // 0..3
  const l = levels.L.base - 1;
  const s = levels.S.base - 1;
  const w = levels.W.base - 1;
  const p = levels.P.base - 1;

  let idx = c;
  idx = idx * 4 + r;
  idx = idx * 4 + l;
  idx = idx * 4 + s;
  idx = idx * 4 + w;
  idx = idx * 4 + p;

  return idx + 1; // 1..8192
}
