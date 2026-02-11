import indexTypes from "@/data/index_types.json";
import { QUESTIONS_VERSION } from "@/lib/questions";
import { buildTypeCode, buildTypeId, computeLevels, computeIndexScores, type Answers30Q } from "@/lib/scoring";

type Lang = "en" | "es" | "fr" | "de" | "ko";
type LocalizedText = Record<Lang, string>;
type LocalizedRich = Record<Lang, string>;

function t(en: string, ko: string, es?: string, fr?: string, de?: string): LocalizedText {
  return {
    en,
    ko,
    es: es ?? en,
    fr: fr ?? en,
    de: de ?? en,
  };
}

function r(en: string, ko: string, es?: string, fr?: string, de?: string): LocalizedRich {
  // Keep as small HTML-safe rich text.
  return {
    en,
    ko,
    es: es ?? en,
    fr: fr ?? en,
    de: de ?? en,
  };
}

function htmlP(text: string) {
  return `<p>${text}</p>`;
}

function joinPs(...paras: string[]) {
  return paras.map((p) => htmlP(p)).join("");
}

function getIndexDisplayName(code: string): LocalizedText {
  switch (code) {
    case "R":
      return t("Receptivity", "감수성", "Receptividad", "Réceptivité", "Empfänglichkeit");
    case "W":
      return t("Work Completion", "실천성", "Ejecución", "Réalisation", "Umsetzung");
    case "L":
      return t("Leadership", "리더십", "Liderazgo", "Leadership", "Führung");
    case "C":
      return t("Cognitive Style", "인지 스타일", "Estilo cognitivo", "Style cognitif", "Kognitiver Stil");
    case "P":
      return t("Activity Level", "신체활동", "Nivel de actividad", "Niveau d’activité", "Aktivitätsniveau");
    case "S":
      return t("Sociability", "사회성", "Sociabilidad", "Sociabilité", "Sozialität");
    default:
      return t(code, code);
  }
}

function levelLabelGeneric(base: number): LocalizedText {
  return t(`Level ${base}`, `레벨 ${base}`, `Nivel ${base}`, `Niveau ${base}`, `Stufe ${base}`);
}

function getTypeName(indexCode: string, levelCode: string): { en: string; ko: string } {
  // indexTypes is Record<index_code, Record<level_code, {name_en,name_ko}>>
  const rec = (indexTypes as any)[indexCode]?.[levelCode];
  return {
    en: rec?.name_en || levelCode,
    ko: rec?.name_ko || levelCode,
  };
}

// Long-form narratives (education tone). You can replace these with your final editorial copy later.
function narrativeLong(indexCode: string, levelCode: string, cGroup: 1 | 2): LocalizedRich {
  // Provide EN+KO fully; other langs fallback to EN for now (structure supports future localization).
  const splitHint = cGroup === 1
    ? "With a more intuitive cognitive style, your strengths tend to show up as quick pattern-sensing and originality."
    : "With a more analytical cognitive style, your strengths tend to show up as structured refinement and precision.";

  const splitHintKo = cGroup === 1
    ? "인지 스타일이 비교적 직관형일수록, 빠른 패턴 감지와 독창성으로 강점이 나타나는 편입니다."
    : "인지 스타일이 비교적 분석형일수록, 구조화·정교화·정확성으로 강점이 나타나는 편입니다.";

  const base = indexCode === "C" ? Number(levelCode) : Number(levelCode.split("-")[0]);

  // Receptivity (R)
  if (indexCode === "R") {
    if (base === 1) {
      const en = joinPs(
        "You prefer clear expectations and practical outcomes. You tend to judge ideas by whether they work in the real world.",
        "In school, you learn best when the goal is concrete: examples, step-by-step demonstrations, and “show me how” activities help you move quickly.",
        "A useful growth move is to practice noticing “why it feels off” or “what could be improved” even when something is already acceptable. This builds your creative sensitivity without forcing you to become overly subjective."
      );
      const ko = joinPs(
        "본인은 기대치가 명확하고 결과가 실용적으로 연결되는 활동을 선호하는 편입니다. 아이디어를 평가할 때도 ‘현실에서 작동하느냐’를 중요하게 봅니다.",
        "학교에서는 목표가 구체적일 때 학습 효율이 높습니다. 예시, 단계별 시범, ‘어떻게 하는지’가 분명한 과제가 잘 맞습니다.",
        "성장 포인트는 ‘이미 괜찮은 것’에서도 ‘왜 어딘가 아쉬운지’ ‘어떤 점을 개선할 수 있는지’를 한 번 더 관찰해보는 습관입니다. 과도한 감정이입 없이도 감수성과 창의성을 확장할 수 있습니다."
      );
      return r(en, ko);
    }
    if (base === 2) {
      const en = joinPs(
        "You balance practicality with aesthetic and emotional awareness. You can appreciate creativity while staying grounded.",
        "You tend to do well in assignments that require both quality and completion—projects where you can make something “useful and well-made.”",
        "To grow, try keeping a small “idea notebook” (notes, sketches, screenshots) and revisiting it weekly. This turns sensitivity into a repeatable habit."
      );
      const ko = joinPs(
        "본인은 실용성과 감각·정서적 인식을 균형 있게 사용하는 편입니다. 창의적인 요소를 좋아하지만 현실감도 유지합니다.",
        "‘완성도’와 ‘완료’가 모두 필요한 과제에서 강점을 보일 가능성이 큽니다. ‘쓸모 있고 잘 만든 결과물’을 만드는 프로젝트가 잘 맞습니다.",
        "성장 방법으로는 작은 ‘아이디어 노트(메모/스케치/스크린샷)’를 만들고 주 1회 다시 보는 습관을 권합니다. 감수성을 ‘재현 가능한 능력’으로 바꾸는 방식입니다."
      );
      return r(en, ko);
    }
    if (base === 3) {
      const en = joinPs(
        "You are naturally sensitive to atmosphere, design, and meaning. You quickly notice differences in quality and style.",
        "You may enjoy expressive work—writing, design, music, storytelling, visual thinking—especially when you have room to explore.",
        "Watch out for perfectionism. A strong strategy is to set a “version rule”: first draft fast, second draft improve. This protects your creativity and time."
      );
      const ko = joinPs(
        "본인은 분위기, 디자인, 의미에 대한 감각이 비교적 예민한 편입니다. 완성도나 스타일의 차이를 빠르게 알아차립니다.",
        "표현적 활동(글쓰기, 디자인, 음악, 스토리텔링, 시각적 사고)을 즐길 가능성이 높고, 탐색의 여지가 있을 때 몰입이 잘 됩니다.",
        "주의할 점은 완벽주의입니다. ‘버전 규칙(초안은 빠르게, 2차에서 개선)’을 정하면 창의성과 시간을 동시에 지킬 수 있습니다."
      );
      return r(en, ko);
    }
    // base 4 (split by C group)
    const en = joinPs(
      "Your receptivity is very high: you pick up subtle cues, aesthetics, and emotions quickly. This often shows up as strong taste, originality, and expressive power.",
      splitHint,
      "Your best learning environments are project-based and feedback-rich: portfolios, critiques, performances, or iterative design. Pairing your sensitivity with clear deadlines helps you translate inspiration into results."
    );
    const ko = joinPs(
      "본인의 감수성은 매우 높은 편입니다. 미묘한 분위기·미감·정서를 빠르게 포착하며, 강한 취향과 독창성, 표현력으로 나타나기 쉽습니다.",
      splitHintKo,
      "프로젝트 기반 + 피드백이 풍부한 환경(포트폴리오, 크리틱, 공연, 반복 설계)에서 성장이 빠릅니다. 명확한 마감과 함께하면 ‘영감 → 결과’로 연결하는 힘이 커집니다."
    );
    return r(en, ko);
  }

  // Work Completion (W)
  if (indexCode === "W") {
    if (base === 1) {
      const en = joinPs(
        "You may prefer flexibility and may get bored with routine maintenance tasks. When tasks feel repetitive, motivation can drop.",
        "You learn best when work is broken into short steps with visible progress. Simple checklists and mini-deadlines can dramatically improve completion.",
        "A good strategy is “start small on purpose”: begin with 5 minutes. Momentum often follows."
      );
      const ko = joinPs(
        "본인은 유연함을 선호하고, 반복적 관리 업무에는 쉽게 지루함을 느낄 수 있습니다. 과제가 단조롭게 느껴지면 동기가 떨어질 수 있습니다.",
        "짧은 단계로 쪼개고 진행 상황이 보일 때 완료력이 좋아집니다. 체크리스트와 미니 마감일만으로도 결과가 크게 달라질 수 있습니다.",
        "‘일부러 작게 시작하기(5분만 시작)’ 전략이 효과적입니다. 시작이 되면 탄력이 붙는 경우가 많습니다."
      );
      return r(en, ko);
    }
    if (base === 2) {
      const en = joinPs(
        "You can complete work reliably when expectations are clear. You may still need structure for long projects.",
        "You tend to do well with routines that are light but consistent: weekly planning, using reminders, and cleaning up notes after class.",
        "To grow, practice closing loops: finish, review, and submit—then move on without over-editing."
      );
      const ko = joinPs(
        "본인은 기대치가 명확할 때 과제를 안정적으로 완수하는 편입니다. 다만 장기 프로젝트에서는 구조가 필요할 수 있습니다.",
        "가볍지만 꾸준한 루틴(주간 계획, 리마인더, 수업 후 노트 정리)이 잘 맞습니다.",
        "성장 포인트는 ‘루프 닫기’입니다. 완성→검토→제출의 순서를 습관화하고, 과도한 수정 없이 다음으로 넘어가는 연습이 도움이 됩니다."
      );
      return r(en, ko);
    }
    if (base === 3) {
      const en = joinPs(
        "You are steady and organized. You can manage time, follow instructions, and deliver work with consistency.",
        "You may enjoy roles that require reliability: planning, documentation, operations, project coordination, or structured problem solving.",
        "A next step is learning to prioritize: not everything deserves equal effort. Use a simple rule—‘high impact first.’"
      );
      const ko = joinPs(
        "본인은 꾸준함과 정리 능력이 비교적 좋은 편입니다. 시간 관리, 지시 이해, 결과 제출이 안정적으로 이어질 가능성이 큽니다.",
        "신뢰성과 일관성이 필요한 역할(계획, 문서화, 운영, 프로젝트 코디네이션, 구조화된 문제 해결)에서 강점을 발휘할 수 있습니다.",
        "다음 성장 단계는 ‘우선순위’입니다. 모든 것에 같은 에너지를 쓰지 않고, ‘임팩트가 큰 것부터’ 처리하는 규칙이 도움이 됩니다."
      );
      return r(en, ko);
    }
    const en = joinPs(
      "Your work completion strength is very high. You can push through complexity, track details, and reliably finish what you start.",
      "In academic settings, this often becomes a competitive advantage: you convert plans into output. Over time, this skill compounds into trust and leadership opportunities.",
      "Watch-out: over-responsibility. Build boundaries and delegation so that your reliability doesn't turn into burnout."
    );
    const ko = joinPs(
      "본인의 실천성(완료력)은 매우 높은 편입니다. 복잡한 과제에서도 끝까지 밀고 나가며, 디테일을 추적하고 시작한 일을 마무리하는 힘이 큽니다.",
      "교육 환경에서는 이 능력이 큰 경쟁력이 됩니다. ‘계획’을 ‘결과물’로 바꾸는 사람이기 때문입니다. 시간이 갈수록 신뢰와 리더십 기회로 누적됩니다.",
      "주의점은 과도한 책임 부담입니다. 경계 설정과 위임을 배우면 ‘완료력’이 번아웃으로 이어지지 않게 관리할 수 있습니다."
    );
    return r(en, ko);
  }

  // Leadership (L)
  if (indexCode === "L") {
    if (base === 1) {
      const en = joinPs(
        "You may prefer focusing on your own tasks rather than directing others. In groups, you may contribute quietly and steadily.",
        "You can still lead in small ways: by preparing well, sharing resources, or supporting teammates.",
        "A growth move is to practice speaking up once per meeting—ask a question, summarize, or propose a next step."
      );
      const ko = joinPs(
        "본인은 다른 사람을 지휘하기보다는 본인 과제에 집중하는 것을 선호할 수 있습니다. 팀에서는 조용하지만 성실하게 기여하는 형태가 나타날 수 있습니다.",
        "작은 리더십은 충분히 가능합니다. 사전 준비, 자료 공유, 팀원 지원처럼 ‘팀을 앞으로 가게 하는 행동’ 자체가 리더십입니다.",
        "성장 포인트는 ‘회의/모임에서 한 번은 발언하기’입니다. 질문하기, 요약하기, 다음 단계 제안하기 중 하나만 해도 영향력이 커집니다."
      );
      return r(en, ko);
    }
    if (base === 2) {
      const en = joinPs(
        "You can take leadership when needed, especially in familiar situations. You may not always want the spotlight, but you can coordinate effectively.",
        "You do well with clear roles and shared rules. You may be the person who keeps the group on track.",
        "To grow, practice giving feedback: specific, kind, and actionable."
      );
      const ko = joinPs(
        "필요할 때 리더십을 발휘할 수 있는 편입니다. 항상 주목받는 역할을 원하지는 않더라도, 상황에 따라 조율을 잘 해낼 수 있습니다.",
        "역할이 명확하고 규칙이 공유될 때 팀을 안정적으로 이끌 수 있습니다. ‘팀이 벗어나지 않게 잡아주는 사람’이 될 가능성이 큽니다.",
        "성장 방법은 피드백 기술입니다. 구체적이고, 친절하며, 실행 가능한 피드백을 연습하면 리더십의 질이 올라갑니다."
      );
      return r(en, ko);
    }
    if (base === 3) {
      const en = joinPs(
        "You naturally step into leadership: you organize, motivate, and communicate direction. Others may follow you because you bring clarity.",
        "You may enjoy roles that involve coordinating people and decisions—team captain, project lead, facilitator.",
        "Watch-out: taking over too fast. Build the habit of asking others first, then aligning the team."
      );
      const ko = joinPs(
        "본인은 자연스럽게 리더 역할을 맡는 편입니다. 조직화, 동기부여, 방향 제시가 강점으로 나타날 수 있습니다.",
        "사람과 의사결정을 조율하는 역할(팀장/주장, 프로젝트 리드, 진행자)에서 만족감을 느낄 가능성이 큽니다.",
        "주의점은 ‘너무 빨리 주도권을 가져오는 것’입니다. 먼저 의견을 묻고, 그다음 팀을 정렬시키는 습관이 도움이 됩니다."
      );
      return r(en, ko);
    }
    const en = joinPs(
      "Your leadership potential is very high. You influence groups, set standards, and are comfortable representing the team.",
      splitHint,
      "Your best growth path is learning leadership depth: decision quality, empathy, delegation, and resilience under pressure."
    );
    const ko = joinPs(
      "본인의 리더십 잠재력은 매우 높은 편입니다. 집단에 영향을 주고 기준을 세우며, 대표로 나서는 역할도 비교적 편하게 수행할 수 있습니다.",
      splitHintKo,
      "성장 방향은 리더십의 ‘깊이’입니다. 의사결정의 질, 공감과 소통, 위임, 압박 속 회복탄력성을 함께 키우면 강력한 리더로 발전합니다."
    );
    return r(en, ko);
  }

  // Sociability (S)
  if (indexCode === "S") {
    if (base === 1) {
      const en = joinPs(
        "You may prefer smaller circles and quiet environments. Social situations can feel draining, especially when they are unstructured.",
        "You often build trust through consistency rather than quick friendliness.",
        "A helpful strategy is choosing one ‘safe role’ in group settings—timekeeper, note-taker, or helper—so you can participate comfortably."
      );
      const ko = joinPs(
        "본인은 작은 관계와 조용한 환경을 선호할 수 있습니다. 구조가 없는 모임은 에너지가 많이 소모될 수 있습니다.",
        "빠른 친화력보다는 ‘꾸준함’으로 신뢰를 쌓는 편일 가능성이 큽니다.",
        "도움이 되는 전략은 모임에서 ‘안전한 역할’을 하나 정하는 것입니다(시간 관리, 기록, 지원 역할). 편안하게 참여할 수 있습니다."
      );
      return r(en, ko);
    }
    if (base === 2) {
      const en = joinPs(
        "You can connect with others when needed and generally work well in teams, especially with clear purposes.",
        "You may prefer meaningful conversations over small talk.",
        "To grow, practice initiating: a simple greeting, asking one question, or offering help first."
      );
      const ko = joinPs(
        "필요할 때 관계를 맺고 팀 활동도 무난히 해낼 수 있는 편입니다. 특히 목적이 분명한 팀에서 편안할 수 있습니다.",
        "가벼운 수다보다는 의미 있는 대화를 선호할 수 있습니다.",
        "성장 포인트는 ‘먼저 시작하기’입니다. 인사 한마디, 질문 하나, 먼저 돕기 같은 작은 시작이 관계의 문을 엽니다."
      );
      return r(en, ko);
    }
    if (base === 3) {
      const en = joinPs(
        "You are socially proactive. You tend to notice others’ needs and can work well in collaborative settings.",
        "You may enjoy activities that include helping, teaching, mentoring, or community engagement.",
        "Watch-out: people-pleasing. Keep boundaries and remember your own priorities."
      );
      const ko = joinPs(
        "본인은 사회적 접근성이 비교적 높은 편입니다. 다른 사람의 필요를 잘 알아차리고 협업 환경에서 강점을 보일 수 있습니다.",
        "돕기, 가르치기, 멘토링, 커뮤니티 활동과 같은 경험에서 만족감을 느낄 가능성이 큽니다.",
        "주의점은 과도한 ‘맞춰주기’입니다. 경계를 세우고 본인의 우선순위를 잊지 않는 연습이 필요합니다."
      );
      return r(en, ko);
    }
    const en = joinPs(
      "Your sociability is very high. You connect easily, energize groups, and can act as a bridge between people.",
      splitHint,
      "Your best learning environment includes interaction: discussions, group projects, presentations, and real-world practice with people."
    );
    const ko = joinPs(
      "본인의 사회성은 매우 높은 편입니다. 사람들과 쉽게 연결되고, 집단에 에너지를 주며, 관계 사이를 이어주는 역할을 잘할 수 있습니다.",
      splitHintKo,
      "대화, 팀 프로젝트, 발표, 실제 사람과의 실습처럼 ‘상호작용’이 있는 학습 환경에서 성장이 빠를 가능성이 큽니다."
    );
    return r(en, ko);
  }

  // Activity Level (P)
  if (indexCode === "P") {
    if (base === 1) {
      const en = joinPs(
        "You may prefer sedentary or calm activities. Physical tasks are not necessarily your first choice, and that is okay.",
        "You can still build healthy routines by choosing low-barrier movement: short walks, stretching, or light sports.",
        "In learning, you may prefer reading, writing, and thinking tasks over hands-on building."
      );
      const ko = joinPs(
        "본인은 앉아서 하는 활동이나 차분한 환경을 선호할 수 있습니다. 신체 활동이 항상 1순위는 아닐 수 있으며, 그것 자체가 문제는 아닙니다.",
        "다만 건강 루틴을 위해 문턱이 낮은 움직임(짧은 산책, 스트레칭, 가벼운 스포츠)을 추천합니다.",
        "학습에서는 손으로 만드는 과제보다 읽기/쓰기/생각하기 중심 과제가 더 편할 수 있습니다."
      );
      return r(en, ko);
    }
    if (base === 2) {
      const en = joinPs(
        "You are moderately active. You can participate in physical activities when needed and can benefit from routine movement.",
        "You may enjoy structured activities such as PE classes, team sports, or hobby-based making (robots, crafts).",
        "To grow, connect movement to goals: stamina for sports, focus for studying, or stress relief."
      );
      const ko = joinPs(
        "본인은 중간 정도의 활동성을 갖고 있습니다. 필요할 때 신체 활동에 참여할 수 있고, 꾸준한 움직임이 도움이 됩니다.",
        "체육 수업, 팀 스포츠, 취미 기반 만들기(로봇/공작)처럼 구조가 있는 활동이 잘 맞을 수 있습니다.",
        "성장 포인트는 ‘목표와 연결하기’입니다. 체력, 집중력, 스트레스 해소 등 목적을 정하면 루틴이 유지됩니다."
      );
      return r(en, ko);
    }
    if (base === 3) {
      const en = joinPs(
        "You are active and tend to prefer hands-on learning. You may perform well in labs, workshops, sports, or field experiences.",
        "Your energy can be a strength in leadership and teamwork, especially when combined with discipline.",
        "Watch-out: impulsive rushing. Use warm-up planning—‘plan for 2 minutes, execute for 20.’"
      );
      const ko = joinPs(
        "본인은 활동성이 높은 편이며, 손으로 직접 해보는 학습에 강점을 보일 수 있습니다. 실험, 공작, 스포츠, 현장 체험에서 성과가 잘 나올 가능성이 있습니다.",
        "에너지는 리더십과 팀워크에서도 장점이 될 수 있습니다. 여기에 규율이 더해지면 매우 강력해집니다.",
        "주의점은 급하게 밀어붙이는 습관입니다. ‘2분 계획 후 20분 실행’ 같은 워밍업 계획이 도움이 됩니다."
      );
      return r(en, ko);
    }
    const en = joinPs(
      "Your activity level is very high. You thrive in dynamic environments and often learn best by doing.",
      "You may be well suited to fields that involve movement, equipment, fieldwork, sports, or hands-on building.",
      "Balance your energy with recovery: sleep, hydration, and scheduled rest keep performance sustainable."
    );
    const ko = joinPs(
      "본인의 활동성은 매우 높은 편입니다. 역동적인 환경에서 에너지가 살아나고, ‘직접 해보며’ 가장 잘 배우는 스타일일 수 있습니다.",
      "움직임, 장비, 현장 경험, 스포츠, 손으로 만드는 활동이 포함된 분야에서 적성이 나타날 가능성이 큽니다.",
      "에너지의 지속 가능성을 위해 회복(수면, 수분, 휴식 스케줄)을 함께 관리하는 것이 중요합니다."
    );
    return r(en, ko);
  }

  // Cognitive Style (C) — 1..8 types
  if (indexCode === "C") {
    const type = getTypeName("C", levelCode);
    const en = joinPs(
      `Your cognitive style is **${type.en}** (C${levelCode}).`,
      base <= 4
        ? "You tend to start from intuition: you sense patterns quickly and explore possibilities before locking into one answer."
        : "You tend to start from analysis: you prefer structure, evidence, and step-by-step reasoning before making a conclusion.",
      "In learning, your best strategy is to pair your natural approach with its complement: intuitive learners benefit from adding checks and evidence; analytical learners benefit from adding exploration and creativity."
    ).replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    const ko = joinPs(
      `본인의 인지 스타일은 <strong>${type.ko}</strong>(C${levelCode})입니다.`,
      base <= 4
        ? "직관에서 출발하는 경향이 있어, 패턴을 빠르게 감지하고 가능성을 탐색한 뒤 답을 정하는 편일 수 있습니다."
        : "분석에서 출발하는 경향이 있어, 구조와 근거, 단계적 추론을 확인한 뒤 결론을 내리는 편일 수 있습니다.",
      "학습에서는 ‘보완 짝’이 핵심입니다. 직관형은 근거·검증을 더하고, 분석형은 탐색·창의성을 더할 때 성과가 커집니다."
    );
    return r(en, ko);
  }

  // Fallback
  return r(htmlP("Narrative coming soon."), htmlP("해설 준비 중입니다."));
}

export type ReportInput = {
  languageDefault?: Lang;
  student: {
    displayName: string;
    studentId?: string | null;
    birthYear?: number | null;
    gradeLevel?: string | null;
    school?: string | null;
    counselor?: string | null;
  };
  answers30Q: Answers30Q;
  payment?: { provider: "stripe" | "none"; receiptEmail?: string | null; transactionId?: string | null };
};

export function generateEducationReport(input: ReportInput) {
  const langDefault: Lang = input.languageDefault ?? "en";
  const scores = computeIndexScores(input.answers30Q);
  const levels = computeLevels(scores);
  const typeCode = buildTypeCode(levels);
  const typeId = buildTypeId(levels);

  const supportedLanguages: Lang[] = ["en", "es", "fr", "de", "ko"];

  // Strength & growth highlight
  const sortable = (Object.entries(scores) as any[])
    .filter(([code]) => code !== "C")
    .map(([code, s]) => ({ code, percent: s.percent }))
    .sort((a, b) => b.percent - a.percent);

  const top = sortable.slice(0, 2).map((x) => getIndexDisplayName(x.code));
  const low = sortable.slice(-2).map((x) => getIndexDisplayName(x.code));

  const summaryEn = joinPs(
    `Your BrainDot profile code is <strong>${typeCode}</strong> (Type ID: ${typeId}).`,
    `Your current strengths show up most strongly in <strong>${top[0].en}</strong> and <strong>${top[1].en}</strong>.`,
    `A good growth focus right now is building routines around <strong>${low[0].en}</strong> and <strong>${low[1].en}</strong>.`
  );

  const summaryKo = joinPs(
    `본인의 BrainDot 프로파일 코드는 <strong>${typeCode}</strong> (Type ID: ${typeId})입니다.`,
    `현재 강점은 <strong>${top[0].ko}</strong>, <strong>${top[1].ko}</strong>에서 두드러지게 나타납니다.`,
    `성장 포인트는 <strong>${low[0].ko}</strong>, <strong>${low[1].ko}</strong> 영역에 루틴을 만드는 것입니다.`
  );

  const disclaimer = r(
    joinPs(
      "This report is designed for educational guidance and self-understanding. It is not a medical or clinical diagnosis, and it should not be used as the sole basis for high-stakes decisions.",
      "Scores reflect a snapshot in time. Growth, environment, and practice can meaningfully change your profile."
    ),
    joinPs(
      "이 리포트는 교육적 안내와 자기 이해를 돕기 위한 자료입니다. 의학적/임상적 진단이 아니며, 중요한 결정을 내리는 유일한 근거로 사용해서는 안 됩니다.",
      "점수는 ‘현재 시점의 스냅샷’이며, 성장·환경·훈련에 따라 충분히 변화할 수 있습니다."
    )
  );

  const manifesto = r(
    joinPs(
      "BrainDot believes people are not fixed by labels. Your mind changes with time, effort, and context.",
      "AI is used here not to judge you, but to help you notice patterns—so you can choose your next steps with more clarity."
    ),
    joinPs(
      "BrainDot은 인간이 ‘정해진 존재’가 아니라 시간과 노력, 환경에 따라 계속 변화한다고 믿습니다.",
      "AI는 당신을 판단하기 위해서가 아니라, 패턴을 더 잘 ‘보게’ 하여 다음 선택을 선명하게 만들기 위해 사용됩니다."
    )
  );

  // Build index results array in a stable order.
  const order: Array<keyof typeof scores> = ["R", "W", "L", "C", "P", "S"];

  const indices = order.map((code) => {
    const s = scores[code];
    const lvl = (levels as any)[code];
    const typeName = getTypeName(code, lvl.code);

    return {
      code,
      name: getIndexDisplayName(code),
      score: { raw: s.raw, min_raw: s.minRaw, max_raw: s.maxRaw, percent: s.percent },
      level: {
        base: lvl.base,
        code: lvl.code,
        label: t(typeName.en, typeName.ko),
      },
      narrative_long: narrativeLong(code, lvl.code, levels.C.group),
      strengths: [],
      watch_outs: [],
      growth_tips: [],
      learning_activities: [],
      chart: { display_max: 100, value: s.percent },
    };
  });


// --- Compatibility payload for the HTML template pack (legacy keys) ---
const bandFromLevel = (levelCode: string): string => {
  const base = Number(levelCode.split("-")[0]);
  if (base === 1) return "A";
  if (base === 2) return "B";
  if (base === 3) return "C";
  // base === 4
  if (levelCode === "4-1") return "D1";
  if (levelCode === "4-2") return "D2";
  return "D";
};

const compatIndex = (code: "R" | "F" | "L" | "C" | "P" | "S", rawCode: "R" | "W" | "L" | "C" | "P" | "S") => {
  const s = scores[rawCode as any];
  const lvl = (levels as any)[rawCode];
  const typeName = getTypeName(rawCode, lvl.code);
  if (rawCode === "C") {
    const cLvl = levels.C.base;
    const tilt =
      cLvl <= 2 ? "Intuitive" :
      cLvl <= 4 ? "Intuitive-leaning" :
      cLvl <= 6 ? "Analytical-leaning" : "Analytical";
    const band =
      cLvl === 4 || cLvl === 5 ? "Balanced" :
      cLvl <= 3 ? "Intuitive" : "Analytical";
    return {
      name: "Cognitive Style",
      label: "Analytical ↔ Intuitive",
      score: Math.round(s.percent),
      percentile: Math.round(s.percent),
      band,
      tilt,
      type_label: { en: typeName.en, ko: typeName.ko },
    };
  }
  const labelMap: Record<string, string> = {
    R: "Receptivity",
    F: "Work Completion",
    L: "Leadership",
    P: "Activity Level",
    S: "Sociability",
  };
  return {
    name: labelMap[code],
    label: labelMap[code],
    score: Math.round(s.percent),
    percentile: Math.round(s.percent),
    band: bandFromLevel(lvl.code),
    level_code: lvl.code,
    type_label: { en: typeName.en, ko: typeName.ko },
  };
};

const compatScores = {
  type_code: typeCode,
  type_id: typeId,
  R: compatIndex("R", "R"),
  F: compatIndex("F", "W"), // legacy key F = Work Completion (W)
  L: compatIndex("L", "L"),
  C: compatIndex("C", "C"),
  P: compatIndex("P", "P"),
  S: compatIndex("S", "S"),
};

const compatHighlights = {
  strengths: [
    { title: `${top[0].en}`, detail: "This is a natural advantage you can use to create momentum." },
    { title: `${top[1].en}`, detail: "You tend to learn faster when activities align with this strength." },
  ],
  growth_focus: [
    { title: `${low[0].en}`, detail: "Build a small weekly routine to support this area." },
    { title: `${low[1].en}`, detail: "Simple habits here can improve overall performance." },
  ],
};

const inferMajors = () => {
  // Very light inference for now (real Major Index module will replace this).
  const rP = scores.R.percent, wP = scores.W.percent, lP = scores.L.percent, sP = scores.S.percent, pP = scores.P.percent, cP = scores.C.percent;
  const analytical = levels.C.base >= 6;
  const creative = rP >= 65;
  const people = (sP + lP) / 2 >= 60;
  const execution = wP >= 60;
  const active = pP >= 65;

  const picks: Array<{ title: string; why_fit: string; related_majors: string[] }> = [];

  if (analytical && execution) {
    picks.push({
      title: "Computer Science / Data Science",
      why_fit: "Your profile suggests you can learn structured systems and finish complex projects. Analytical thinking + completion strength supports coding and data work.",
      related_majors: ["Software Engineering", "Information Systems", "Applied Mathematics", "Statistics"],
    });
  }
  if (people && lP >= 55) {
    picks.push({
      title: "Business Administration / Management",
      why_fit: "Leadership and sociability can translate into coordinating people and decisions. Business programs provide structured opportunities to practice this.",
      related_majors: ["Marketing", "Human Resources", "Entrepreneurship", "Supply Chain Management"],
    });
  }
  if (creative) {
    picks.push({
      title: "Design (Graphic / UX) or Media Arts",
      why_fit: "High receptivity often correlates with strong taste, sensitivity to quality, and expressive learning—useful in design and media creation.",
      related_majors: ["UX Research", "Film & Media Studies", "Communication Design", "Digital Arts"],
    });
  }
  if (active) {
    picks.push({
      title: "Kinesiology / Sports Science",
      why_fit: "High activity level and hands-on preference can fit well with movement-centered learning and applied practice.",
      related_majors: ["Physical Therapy (pre-PT)", "Athletic Training", "Public Health", "Exercise Physiology"],
    });
  }
  if (!picks.length) {
    picks.push({
      title: "Psychology / Education",
      why_fit: "If you're exploring, these majors provide broad foundations to understand learning, people, and development, and can pair with many minors.",
      related_majors: ["Cognitive Science", "Sociology", "Communication", "Child Development"],
    });
  }

  return picks.slice(0, 5);
};

const compatMajorInsights = {
  is_available: false,
  summary: "These are preliminary suggestions based on your BrainDot profile. For a personalized shortlist, add the Major Index module.",
  top_majors: inferMajors(),
};

  const report = {
    meta: {
      schema_version: "1.0.0",
      product: "BrainDot",
      report_type: "education",
      generated_at: new Date().toISOString(),
      language_default: langDefault,
      supported_languages: supportedLanguages,
      branding: {
        brand_name: "BrainDot",
        logo_url: "",
        theme: "education",
      },
      privacy: { sharing: "private" },
    },
    student: {
      display_name: input.student.displayName,
      student_id: input.student.studentId ?? null,
      birth_year: input.student.birthYear ?? null,
      grade_level: input.student.gradeLevel ?? null,
      school: input.student.school ?? null,
      counselor: input.student.counselor ?? null,
    },
    assessment: {
      form_id: "braindot-30q",
      questions_version: QUESTIONS_VERSION,
      scale: {
        type: "likert",
        min: 1,
        max: 5,
        labels: {
          en: ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"],
          es: ["Muy en desacuerdo", "En desacuerdo", "Neutral", "De acuerdo", "Muy de acuerdo"],
          fr: ["Pas du tout d’accord", "Plutôt pas d’accord", "Neutre", "Plutôt d’accord", "Tout à fait d’accord"],
          de: ["Stimme gar nicht zu", "Stimme eher nicht zu", "Neutral", "Stimme eher zu", "Stimme voll zu"],
          ko: ["전혀 아니다", "아니다", "보통이다", "그렇다", "매우 그렇다"],
        },
      },
      completed_at: new Date().toISOString(),
      payment: input.payment ?? { provider: "none" },
    },
    scores: compatScores,
    highlights: compatHighlights,
    major_insights: compatMajorInsights,
    results: {
      type_profile: {
        type_id: typeId,
        type_code: typeCode,
        summary: r(summaryEn, summaryKo),
        one_line_label: t("A snapshot of your learning strengths", "학습 강점의 현재 스냅샷"),
      },
      indices,
      highlights: {
        top_strengths: top,
        growth_edges: low,
        learning_style: r(
          joinPs(
            "Use your top strengths to create momentum, then build small routines to support the areas that need growth.",
            "If you want a deeper plan (courses, activities, major exploration), the Major Index module can be added next."
          ),
          joinPs(
            "상위 강점을 활용해 추진력을 만들고, 성장 영역은 작은 루틴으로 받쳐주는 전략이 효과적입니다.",
            "수업·활동·전공 탐색까지 포함한 더 깊은 플랜이 필요하다면, 향후 Major Index 모듈을 추가할 수 있습니다."
          )
        ),
      },
      major_fit: {
        is_available: false,
        basis: "none",
        themes: [],
        top_majors: [],
        notes: r(
          htmlP("Major recommendations will appear when the optional Major Index module is taken."),
          htmlP("전공 추천은 선택형 Major Index 모듈 응시 후 표시됩니다.")
        ),
      },
      disclaimer,
      manifesto_excerpt: manifesto,
    },
    debug: {
      answers: input.answers30Q,
      raw_by_index: {
        R: scores.R.raw,
        W: scores.W.raw,
        L: scores.L.raw,
        C: scores.C.raw,
        P: scores.P.raw,
        S: scores.S.raw,
      },
      thresholds: {
        four_level_bins: "5-10, 11-15, 16-20, 21-25",
        c_bins: "percent / 12.5 => 1..8",
        split_rule: "If R/L/S base level is 4, use 4-1 when C in 1..4; use 4-2 when C in 5..8",
      },
    },
  };

  return report;
}
