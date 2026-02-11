"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Lang = "en" | "es" | "fr" | "de" | "ko";

function pick(obj: any, keys: string[], fallback = ""): string {
  for (const k of keys) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v);
  }
  return fallback;
}

function htmlByLang(obj: any, lang: Lang): string {
  if (!obj) return "";
  return String(obj?.[lang] ?? obj?.en ?? "");
}

export default function ReportPage({ params }: { params: { id: string } }) {
  const [lang, setLang] = useState<Lang>("en");
  const [report, setReport] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/report/${encodeURIComponent(params.id)}?format=json`, { cache: "no-store" });
        const text = await res.text();
        if (!res.ok) throw new Error(text || `Failed to load report (${res.status})`);
        const data = JSON.parse(text);
        if (!cancelled) setReport(data);
      } catch (e: any) {
        if (!cancelled) setErr(e?.message ?? "Unknown error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const t = useMemo(() => {
    const dict: Record<string, Record<Lang, string>> = {
      title: { en: "BrainDot Education Profile", es: "Perfil Educativo BrainDot", fr: "Profil Éducatif BrainDot", de: "BrainDot Bildungsprofil", ko: "BrainDot 교육 프로파일" },
      subtitle: { en: "Learning & Academic Pathways Report", es: "Informe de aprendizaje y trayectorias académicas", fr: "Rapport d’apprentissage et parcours académiques", de: "Bericht zu Lernen & akademischen Wegen", ko: "학습·학업 경로 리포트" },

      studentInfo: { en: "Student Information", es: "Información del estudiante", fr: "Informations sur l’élève", de: "Schülerinformationen", ko: "학생 정보" },
      printable: { en: "Open Printable View", es: "Abrir vista imprimible", fr: "Ouvrir la vue imprimable", de: "Druckansicht öffnen", ko: "인쇄용 보기" },
      printPdf: { en: "Print / Save PDF", es: "Imprimir / Guardar PDF", fr: "Imprimer / Enregistrer en PDF", de: "Drucken / Als PDF speichern", ko: "인쇄 / PDF 저장" },

      student: { en: "Student", es: "Estudiante", fr: "Élève", de: "Schüler/in", ko: "이름" },
      school: { en: "School", es: "Escuela", fr: "École", de: "Schule", ko: "학교" },
      grade: { en: "Grade", es: "Grado", fr: "Niveau", de: "Klasse", ko: "학년" },
      birth: { en: "Birth year", es: "Año de nacimiento", fr: "Année de naissance", de: "Geburtsjahr", ko: "출생연도" },
      generated: { en: "Generated", es: "Generado", fr: "Généré", de: "Erstellt", ko: "생성일시" },

      snapshot: { en: "Snapshot", es: "Resumen", fr: "Aperçu", de: "Überblick", ko: "스냅샷" },
      topStrengths: { en: "Top strengths", es: "Fortalezas", fr: "Forces", de: "Stärken", ko: "상위 강점" },
      growthEdges: { en: "Growth edges", es: "Áreas de mejora", fr: "Axes de progrès", de: "Wachstumsfelder", ko: "성장 포인트" },

      overview: { en: "Cognitive Index Overview", es: "Resumen de índices", fr: "Aperçu des indices", de: "Index-Übersicht", ko: "인지 지표 개요" },
      deepDive: { en: "Index Deep Dive (Long Form)", es: "Análisis profundo (largo)", fr: "Analyse détaillée (longue)", de: "Detailanalyse (lang)", ko: "지표 상세(롱폼)" },

      pathways: { en: "Academic Pathways (Major Index)", es: "Rutas académicas (Majors)", fr: "Parcours académiques (Majors)", de: "Akademische Wege (Majors)", ko: "학업 경로(전공)" },
      majors: { en: "Recommended majors to explore", es: "Carreras recomendadas", fr: "Majors recommandés", de: "Empfohlene Studienfächer", ko: "추천 전공" },

      nextSteps: { en: "Next Steps", es: "Próximos pasos", fr: "Prochaines étapes", de: "Nächste Schritte", ko: "다음 단계" },
      about: { en: "About BrainDot", es: "Sobre BrainDot", fr: "À propos de BrainDot", de: "Über BrainDot", ko: "BrainDot 소개" },
      disclaimer: { en: "Disclaimer", es: "Aviso", fr: "Avertissement", de: "Hinweis", ko: "면책" },
    };

    return (key: string) => dict[key]?.[lang] ?? dict[key]?.en ?? key;
  }, [lang]);

  if (err) {
    return (
      <div className="card">
        <h1 className="h1">Report Error</h1>
        <p className="p" style={{ color: "var(--danger)" }}>{err}</p>
        <p className="p"><Link href="/assessment">Back to assessment</Link></p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="card">
        <h1 className="h1">Loading…</h1>
        <p className="p">Fetching report data…</p>
      </div>
    );
  }

  const studentObj = report?.student ?? {};
  const studentName = pick(studentObj, ["display_name", "displayName"], "");
  const school = pick(studentObj, ["school"], "");
  const grade = pick(studentObj, ["grade_level", "gradeLevel"], "");
  const birthYear = pick(studentObj, ["birth_year", "birthYear"], "");
  const generatedAt = report?.meta?.generated_at ? new Date(report.meta.generated_at).toLocaleString() : "";

  const profileHtml = report?.results?.type_profile?.summary ? htmlByLang(report.results.type_profile.summary, lang) : "";
  const indices: any[] = Array.isArray(report?.results?.indices) ? report.results.indices : [];

  // Snapshot (prefer top-level highlights; fallback to results.highlights)
  const strengths = Array.isArray(report?.highlights?.strengths) ? report.highlights.strengths : [];
  const growth = Array.isArray(report?.highlights?.growth_focus) ? report.highlights.growth_focus : [];

  const majorInsights = report?.major_insights ?? {};
  const majors: any[] = Array.isArray(majorInsights?.top_majors) ? majorInsights.top_majors : [];

  const manifestoHtml = report?.results?.manifesto_excerpt ? htmlByLang(report.results.manifesto_excerpt, lang) : "";
  const disclaimerHtml = report?.results?.disclaimer ? htmlByLang(report.results.disclaimer, lang) : "";

  return (
    <div className="card">
      {/* Header + language */}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ minWidth: 280, flex: 1 }}>
          <h1 style={{ margin: 0 }}>{t("title")}</h1>
          <div style={{ opacity: 1 }}>{t("subtitle")}</div>

          {/* Student card + print */}
          <div style={{ marginTop: 10, border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ fontWeight: 700 }}>{t("studentInfo")}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <a className="btn" href={`/api/report/${encodeURIComponent(params.id)}?format=html`} target="_blank" rel="noreferrer">
                  {t("printable")}
                </a>
                <button className="btn secondary" onClick={() => window.print()}>
                  {t("printPdf")}
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", rowGap: 6, columnGap: 10, fontSize: 14, marginTop: 10 }}>
              {studentName ? (<><div style={{ opacity: 1 }}>{t("student")}</div><div>{studentName}</div></>) : null}
              {school ? (<><div style={{ opacity: 1 }}>{t("school")}</div><div>{school}</div></>) : null}
              {grade ? (<><div style={{ opacity: 1 }}>{t("grade")}</div><div>{grade}</div></>) : null}
              {birthYear ? (<><div style={{ opacity: 1 }}>{t("birth")}</div><div>{birthYear}</div></>) : null}
              {generatedAt ? (<><div style={{ opacity: 1 }}>{t("generated")}</div><div>{generatedAt}</div></>) : null}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {(["en", "es", "fr", "de", "ko"] as Lang[]).map((l) => (
            <button
              key={l}
              className={`btn ${lang === l ? "" : "secondary"}`}
              onClick={() => setLang(l)}
              style={{ padding: "6px 10px" }}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="hr" />

      {/* Type profile summary */}
      {profileHtml ? (
        <div className="prose" dangerouslySetInnerHTML={{ __html: profileHtml }} />
      ) : null}

      <div className="hr" />

      {/* Snapshot */}
      <h2 className="h2">{t("snapshot")}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>{t("topStrengths")}</div>
          {strengths.length ? strengths.map((s: any, i: number) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ fontWeight: 700 }}>{s.title}</div>
              <div style={{ opacity: 1 }}>{s.detail}</div>
            </div>
          )) : <div style={{ opacity: 1 }}>—</div>}
        </div>

        <div style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>{t("growthEdges")}</div>
          {growth.length ? growth.map((g: any, i: number) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ fontWeight: 700 }}>{g.title}</div>
              <div style={{ opacity: 1 }}>{g.detail}</div>
            </div>
          )) : <div style={{ opacity: 1 }}>—</div>}
        </div>
      </div>

      <div className="hr" />

      {/* Overview */}
      <h2 className="h2">{t("overview")}</h2>
      <div style={{ display: "grid", gap: 12 }}>
        {indices.map((idx: any) => {
          const nm = pick(idx?.name, [lang, "en"], "");
          const scorePct = idx?.score?.percent ?? idx?.chart?.value ?? null;
          const lvl = pick(idx?.level?.label, [lang, "en"], "");
          return (
            <div key={idx.code} style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div style={{ fontWeight: 800 }}>{nm} ({idx.code})</div>
                {scorePct !== null ? <div style={{ opacity: 1 }}>Score: {scorePct}%</div> : null}
              </div>
              {lvl ? <div style={{ marginTop: 6, opacity: 1 }}>Level: {lvl}</div> : null}
            </div>
          );
        })}
      </div>

      <div className="hr" />

      {/* Long form deep dive */}
      <h2 className="h2">{t("deepDive")}</h2>
      <div style={{ display: "grid", gap: 12 }}>
        {indices.map((idx: any) => {
          const nm = pick(idx?.name, [lang, "en"], "");
          const longHtml = idx?.narrative_long ? htmlByLang(idx.narrative_long, lang) : "";
          if (!longHtml) return null;
          return (
            <div key={idx.code} style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }}>
              <div style={{ fontWeight: 800, marginBottom: 8 }}>{nm} ({idx.code})</div>
              <div className="prose" dangerouslySetInnerHTML={{ __html: longHtml }} />
            </div>
          );
        })}
      </div>

      <div className="hr" />

      {/* Academic Pathways / Majors */}
      <h2 className="h2">{t("pathways")}</h2>
      <div style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }}>
        <div className="prose">
          <p style={{ marginTop: 0, opacity: 1 }}>
            {String(majorInsights?.summary ?? "")}
          </p>
        </div>

        <h3 className="h3" style={{ marginTop: 12 }}>{t("majors")}</h3>
        {majors.length ? (
          <div style={{ display: "grid", gap: 12 }}>
            {majors.map((m: any, i: number) => (
              <div key={i} style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }}>
                <div style={{ fontWeight: 800 }}>{m.title}</div>
                {m.why_fit ? <div style={{ opacity: 1, marginTop: 6 }}>{m.why_fit}</div> : null}
                {Array.isArray(m.related_majors) && m.related_majors.length ? (
                  <div style={{ marginTop: 8, opacity: 1 }}>
                    <strong>Related:</strong> {m.related_majors.join(", ")}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ opacity: 1 }}>—</div>
        )}
      </div>

      <div className="hr" />

      {/* Next steps */}
      <h2 className="h2">{t("nextSteps")}</h2>
      <div style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }}>
        <ul style={{ marginTop: 0 }}>
          <li>Try one course + one project + one extracurricular that matches your top cluster. Keep a short reflection log (what energized you, what drained you, what you would do again).</li>
          <li>Build a weekly routine: 3 priorities + visible deadlines + a 30-minute weekly review. Consistency matters more than intensity.</li>
          <li>Schedule a conversation with a counselor/mentor: share this report, ask for 2–3 “real-world” exposure ideas (shadowing, volunteering, club role).</li>
        </ul>
      </div>

      <div className="hr" />

      {/* About / manifesto / disclaimer */}
      <h2 className="h2">{t("about")}</h2>
      {manifestoHtml ? (
        <div style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }} className="prose" dangerouslySetInnerHTML={{ __html: manifestoHtml }} />
      ) : null}

      <h3 className="h3" style={{ marginTop: 14 }}>{t("disclaimer")}</h3>
      {disclaimerHtml ? (
        <div style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "#fff" }} className="prose" dangerouslySetInnerHTML={{ __html: disclaimerHtml }} />
      ) : null}

      <div className="hr" />
      <div style={{ opacity: 1, fontSize: 13 }}>
        BrainDot.ai • Live report rendered from stored scores (not sample template)
      </div>
    </div>
  );
}
