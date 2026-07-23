import type { ConceptId } from "@/lib/concepts";
import { CONCEPTS } from "@/lib/concepts";

export type LearningPhase =
  | "welcome"
  | "pre-quiz"
  | "learn"
  | "exercise"
  | "error-playground"
  | "post-quiz"
  | "elaboration"
  | "concept-complete"
  | "course-complete";

export type PhaseProgress = {
  completed: boolean;
  skipped: boolean;
  score?: number;
  maxScore?: number;
};

export type ConceptProgress = {
  preQuiz: PhaseProgress;
  learn: PhaseProgress;
  exercise: PhaseProgress;
  postQuiz: PhaseProgress;
};

export type LearningProgressState = {
  welcomeCompleted: boolean;
  currentStep: number;
  currentPhase: LearningPhase;
  concepts: Record<ConceptId, ConceptProgress>;
  courseCompleted: boolean;
  capstoneDownloaded?: boolean;
  capstoneVerified?: boolean;
  errorPlayground: Record<ConceptId, PhaseProgress>;
  elaborations: Record<ConceptId, string>;
  elaborationComplete: Record<ConceptId, boolean>;
  demoTasksComplete: Record<ConceptId, boolean>;
};

const STORAGE_KEY = "ai-workshop-progress-v3";

export const PHASE_ORDER: LearningPhase[] = [
  "pre-quiz",
  "learn",
  "exercise",
  "error-playground",
  "post-quiz",
  "elaboration",
  "concept-complete",
];

export function createEmptyConceptProgress(): ConceptProgress {
  return {
    preQuiz: { completed: false, skipped: false },
    learn: { completed: false, skipped: false },
    exercise: { completed: false, skipped: false },
    postQuiz: { completed: false, skipped: false },
  };
}

function createEmptyPhaseMap(): Record<ConceptId, PhaseProgress> {
  const map = {} as Record<ConceptId, PhaseProgress>;
  for (const concept of CONCEPTS) {
    map[concept.id] = { completed: false, skipped: false };
  }
  return map;
}

function createEmptyBooleanMap(): Record<ConceptId, boolean> {
  const map = {} as Record<ConceptId, boolean>;
  for (const concept of CONCEPTS) {
    map[concept.id] = false;
  }
  return map;
}

function createEmptyStringMap(): Record<ConceptId, string> {
  const map = {} as Record<ConceptId, string>;
  for (const concept of CONCEPTS) {
    map[concept.id] = "";
  }
  return map;
}

export function createInitialProgress(): LearningProgressState {
  const concepts = {} as Record<ConceptId, ConceptProgress>;
  for (const concept of CONCEPTS) {
    concepts[concept.id] = createEmptyConceptProgress();
  }

  return {
    welcomeCompleted: false,
    currentStep: 1,
    currentPhase: "welcome",
    concepts,
    courseCompleted: false,
    capstoneDownloaded: false,
    capstoneVerified: false,
    errorPlayground: createEmptyPhaseMap(),
    elaborations: createEmptyStringMap(),
    elaborationComplete: createEmptyBooleanMap(),
    demoTasksComplete: createEmptyBooleanMap(),
  };
}

export function loadProgress(): LearningProgressState {
  if (typeof window === "undefined") return createInitialProgress();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const legacy = localStorage.getItem("ai-workshop-progress-v2");
      if (legacy) {
        const parsed = JSON.parse(legacy) as Partial<LearningProgressState>;
        const initial = createInitialProgress();
        return {
          ...initial,
          ...parsed,
          concepts: { ...initial.concepts, ...parsed.concepts },
          errorPlayground: {
            ...initial.errorPlayground,
            ...(parsed.errorPlayground ?? {}),
          },
          elaborations: {
            ...initial.elaborations,
            ...(parsed.elaborations ?? {}),
          },
          elaborationComplete: {
            ...initial.elaborationComplete,
            ...(parsed.elaborationComplete ?? {}),
          },
          demoTasksComplete: {
            ...initial.demoTasksComplete,
            ...(parsed.demoTasksComplete ?? {}),
          },
          capstoneVerified: parsed.capstoneVerified ?? false,
        };
      }
      return createInitialProgress();
    }
    const parsed = JSON.parse(raw) as LearningProgressState;
    const initial = createInitialProgress();
    return {
      ...initial,
      ...parsed,
      concepts: { ...initial.concepts, ...parsed.concepts },
      errorPlayground: {
        ...initial.errorPlayground,
        ...(parsed.errorPlayground ?? {}),
      },
      elaborations: {
        ...initial.elaborations,
        ...(parsed.elaborations ?? {}),
      },
      elaborationComplete: {
        ...initial.elaborationComplete,
        ...(parsed.elaborationComplete ?? {}),
      },
      demoTasksComplete: {
        ...initial.demoTasksComplete,
        ...(parsed.demoTasksComplete ?? {}),
      },
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(state: LearningProgressState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getConceptIdByStep(step: number): ConceptId {
  return CONCEPTS.find((c) => c.step === step)?.id ?? "openrouter";
}

export function isConceptFullyDone(progress: ConceptProgress): boolean {
  const phases = [
    progress.preQuiz,
    progress.learn,
    progress.exercise,
    progress.postQuiz,
  ];
  return phases.every((p) => p.completed || p.skipped);
}

export function overallProgressPercent(state: LearningProgressState): number {
  const unitsPerConcept = 5;
  const totalPhases = CONCEPTS.length * unitsPerConcept;
  let done = 0;

  for (const concept of CONCEPTS) {
    const cp = state.concepts[concept.id];
    const ep = state.errorPlayground[concept.id];
    if (cp.preQuiz.completed || cp.preQuiz.skipped) done += 1;
    if (cp.learn.completed || cp.learn.skipped) done += 1;
    if (cp.exercise.completed || cp.exercise.skipped) done += 1;
    if (ep?.completed || ep?.skipped) done += 1;
    if (cp.postQuiz.completed || cp.postQuiz.skipped) done += 1;
  }

  return Math.round((done / totalPhases) * 100);
}

export function nextPhase(phase: LearningPhase): LearningPhase | null {
  const index = PHASE_ORDER.indexOf(phase);
  if (index === -1 || index >= PHASE_ORDER.length - 1) return null;
  return PHASE_ORDER[index + 1];
}

export function resetProgress(): LearningProgressState {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

export function learningGain(
  pre?: number,
  post?: number,
  preMax?: number,
  postMax?: number,
): { prePct: number; postPct: number; delta: number } | null {
  if (pre === undefined || post === undefined || !preMax || !postMax) return null;
  const prePct = Math.round((pre / preMax) * 100);
  const postPct = Math.round((post / postMax) * 100);
  return { prePct, postPct, delta: postPct - prePct };
}
