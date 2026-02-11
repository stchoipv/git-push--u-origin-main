import questionsData from "@/data/questions_30q.json";

export type Language = "en" | "es" | "fr" | "de" | "ko";
export type IndexCode = "R" | "L" | "S" | "W" | "P" | "C";

export type Question = {
  id: number;
  index_code: IndexCode;
  index_name_en: string;
  index_name_ko: string;
  sub_index_no: number;
  source_item_no: number;
  question: { en: string; ko: string };
};

export const QUESTIONS_VERSION = questionsData.version as string;
export const QUESTIONS_30Q = questionsData.questions as Question[];

export function getQuestionText(q: Question, lang: Language): string {
  if (lang === "ko") return q.question.ko;
  return q.question.en; // default English
}
