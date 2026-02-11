"use client";

import { useMemo, useState } from "react";
import questionsData from "@/data/questions_30q.json";

type Lang = "en" | "ko";
type Question = (typeof questionsData.questions)[number];

const scaleLabels: Record<Lang, string[]> = {
  en: ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"],
  ko: ["전혀 아니다", "아니다", "보통이다", "그렇다", "매우 그렇다"],
};

export default function AssessmentClient({ purchaseId }: { purchaseId: string }) {
  const [lang, setLang] = useState<Lang>("en");

  // ✅ Student fields
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [birthYear, setBirthYear] = useState("");

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const questions = questionsData.questions as Question[];

  const allAnswered = useMemo(() => {
    return questions.every((q) => answers[q.id] >= 1 && answers[q.id] <= 5);
  }, [answers, questions]);

  async function submit() {
    setError(null);

    if (!name.trim()) {
      setError(lang === "ko" ? "이름을 입력해 주세요." : "Please enter a name.");
      return;
    }
    if (!allAnswered) {
      setError(lang === "ko" ? "모든 문항에 답해주세요." : "Please answer all questions.");
      return;
    }

    setLoading(true);
    try {
      const arr = questions.map((q) => answers[q.id]);
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          purchaseId,
          languageDefault: lang === "ko" ? "ko" : "en",
          student: {
            displayName: name.trim(),
            school: school.trim() || null,
            gradeLevel: gradeLevel.trim() || null,
            birthYear: birthYear.trim() || null,
          },
          answers30Q: arr,
        }),
      });

      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      window.location.href = `/report/${encodeURIComponent(data.reportId)}`;
    } catch (e: any) {
      setError(e?.message ?? "Unknown error");
      setLoading(false);
    }
  }

  return (
    <div>
      {/* ✅ Student + language row */}
      <div className="row">
        <div>
          <label className="label">{lang === "ko" ? "이름" : "Name"}</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === "ko" ? "예: Young Ju Kim" : "e.g., Young Ju Kim"}
          />
        </div>

        <div>
          <label className="label">{lang === "ko" ? "언어" : "Language"}</label>
          <select className="input" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            <option value="en">English</option>
            <option value="ko">한국어</option>
          </select>
          <p className="small">More languages are supported in the report view (EN/ES/FR/DE/KO).</p>
        </div>
      </div>

      <div className="row">
        <div>
          <label className="label">{lang === "ko" ? "학교(선택)" : "School (optional)"}</label>
          <input
            className="input"
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            placeholder={lang === "ko" ? "예: ABC High School" : "e.g., ABC High School"}
          />
        </div>

        <div>
          <label className="label">{lang === "ko" ? "학년(선택)" : "Grade (optional)"}</label>
          <input
            className="input"
            value={gradeLevel}
            onChange={(e) => setGradeLevel(e.target.value)}
            placeholder={lang === "ko" ? "예: 10" : "e.g., 10"}
          />
        </div>
      </div>

      <div className="row">
        <div>
          <label className="label">{lang === "ko" ? "출생연도(선택)" : "Birth year (optional)"}</label>
          <input
            className="input"
            value={birthYear}
            onChange={(e) => setBirthYear(e.target.value)}
            placeholder={lang === "ko" ? "예: 2010" : "e.g., 2010"}
          />
        </div>
        <div />
      </div>

      <div className="hr" />

      {questions.map((q, idx) => (
        <div key={q.id} className="q">
          <div className="q-title">
            {idx + 1}. {lang === "ko" ? q.question.ko : q.question.en}
          </div>
          <div className="scale">
            {[1, 2, 3, 4, 5].map((v) => (
              <label key={v}>
                <input
                  type="radio"
                  name={`q_${q.id}`}
                  value={v}
                  checked={answers[q.id] === v}
                  onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
                />
                <span>{scaleLabels[lang][v - 1]}</span>
              </label>
            ))}
          </div>
        </div>
      ))}

      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <button className="btn" disabled={loading} onClick={submit}>
          {loading ? (lang === "ko" ? "제출 중…" : "Submitting…") : (lang === "ko" ? "결과 보기" : "Generate Report")}
        </button>
        <a className="btn secondary" href="/">Home</a>
      </div>

      {error && <p className="p" style={{ color: "var(--danger)", marginTop: 12 }}>{error}</p>}
    </div>
  );
}
