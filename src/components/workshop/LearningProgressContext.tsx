"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { ConceptId } from "@/lib/concepts";
import { CONCEPTS } from "@/lib/concepts";
import {
  createInitialProgress,
  getConceptIdByStep,
  isConceptFullyDone,
  loadProgress,
  nextPhase,
  overallProgressPercent,
  saveProgress,
  type LearningPhase,
  type LearningProgressState,
} from "@/lib/learning-progress";

type LearningProgressContextValue = {
  progress: LearningProgressState;
  overallPercent: number;
  completeWelcome: () => void;
  goToPhase: (phase: LearningPhase) => void;
  goToStep: (step: number) => void;
  advancePhase: () => void;
  skipPhase: () => void;
  markPhaseComplete: (
    phaseKey: "preQuiz" | "learn" | "exercise" | "postQuiz",
    score?: number,
    maxScore?: number,
  ) => void;
  markErrorPlaygroundComplete: () => void;
  markErrorPlaygroundSkipped: () => void;
  markDemoTasksComplete: () => void;
  markElaborationComplete: (text: string) => void;
  markElaborationSkipped: () => void;
  markCapstoneDownloaded: () => void;
  markCapstoneVerified: () => void;
  navigateTo: (step: number, phase: LearningPhase) => void;
  goToCapstone: () => void;
  resetAllProgress: () => void;
  currentConceptId: ConceptId;
  canAdvance: boolean;
};

const LearningProgressContext =
  createContext<LearningProgressContextValue | null>(null);

function phaseToKey(
  phase: LearningPhase,
): "preQuiz" | "learn" | "exercise" | "postQuiz" | null {
  switch (phase) {
    case "pre-quiz":
      return "preQuiz";
    case "learn":
      return "learn";
    case "exercise":
      return "exercise";
    case "post-quiz":
      return "postQuiz";
    default:
      return null;
  }
}

function firstIncompletePhase(
  cp: LearningProgressState["concepts"][ConceptId],
  ep: LearningProgressState["errorPlayground"][ConceptId],
  elaborationDone: boolean,
): LearningPhase {
  if (!cp.preQuiz.completed && !cp.preQuiz.skipped) return "pre-quiz";
  if (!cp.learn.completed && !cp.learn.skipped) return "learn";
  if (!cp.exercise.completed && !cp.exercise.skipped) return "exercise";
  if (!ep?.completed && !ep?.skipped) return "error-playground";
  if (!cp.postQuiz.completed && !cp.postQuiz.skipped) return "post-quiz";
  if (!elaborationDone) return "elaboration";
  return "concept-complete";
}

export function LearningProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<LearningProgressState>(
    createInitialProgress,
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveProgress(progress);
  }, [progress, hydrated]);

  const currentConceptId = getConceptIdByStep(progress.currentStep);

  const persist = useCallback(
    (updater: (prev: LearningProgressState) => LearningProgressState) => {
      setProgress((prev) => updater(prev));
    },
    [],
  );

  const completeWelcome = useCallback(() => {
    persist((prev) => ({
      ...prev,
      welcomeCompleted: true,
      currentPhase: "pre-quiz",
    }));
  }, [persist]);

  const goToPhase = useCallback(
    (phase: LearningPhase) => {
      persist((prev) => ({ ...prev, currentPhase: phase }));
    },
    [persist],
  );

  const goToStep = useCallback(
    (step: number) => {
      persist((prev) => {
        const conceptId = getConceptIdByStep(step);
        const cp = prev.concepts[conceptId];
        const ep = prev.errorPlayground[conceptId];
        const elaborationDone = prev.elaborationComplete[conceptId];
        const phase = firstIncompletePhase(cp, ep, elaborationDone);
        return { ...prev, currentStep: step, currentPhase: phase };
      });
    },
    [persist],
  );

  const markPhaseComplete = useCallback(
    (
      phaseKey: "preQuiz" | "learn" | "exercise" | "postQuiz",
      score?: number,
      maxScore?: number,
    ) => {
      persist((prev) => {
        const conceptId = getConceptIdByStep(prev.currentStep);
        return {
          ...prev,
          concepts: {
            ...prev.concepts,
            [conceptId]: {
              ...prev.concepts[conceptId],
              [phaseKey]: {
                completed: true,
                skipped: false,
                score,
                maxScore,
              },
            },
          },
        };
      });
    },
    [persist],
  );

  const advancePhase = useCallback(() => {
    persist((prev) => {
      if (prev.currentPhase === "concept-complete") {
        if (prev.currentStep >= CONCEPTS.length) {
          return {
            ...prev,
            currentPhase: "course-complete",
            courseCompleted: true,
          };
        }
        return {
          ...prev,
          currentPhase: "pre-quiz",
          currentStep: prev.currentStep + 1,
        };
      }

      const conceptId = getConceptIdByStep(prev.currentStep);
      const phaseKey = phaseToKey(prev.currentPhase);

      let updated = prev;
      if (phaseKey && !prev.concepts[conceptId][phaseKey].completed) {
        updated = {
          ...prev,
          concepts: {
            ...prev.concepts,
            [conceptId]: {
              ...prev.concepts[conceptId],
              [phaseKey]: {
                ...prev.concepts[conceptId][phaseKey],
                completed: true,
              },
            },
          },
        };
      }

      if (
        prev.currentPhase === "error-playground" &&
        !prev.errorPlayground[conceptId]?.completed
      ) {
        updated = {
          ...updated,
          errorPlayground: {
            ...updated.errorPlayground,
            [conceptId]: { completed: true, skipped: false },
          },
        };
      }

      if (
        prev.currentPhase === "elaboration" &&
        !prev.elaborationComplete[conceptId]
      ) {
        updated = {
          ...updated,
          elaborationComplete: {
            ...updated.elaborationComplete,
            [conceptId]: true,
          },
        };
      }

      const next = nextPhase(prev.currentPhase);
      if (next) {
        return { ...updated, currentPhase: next };
      }

      if (prev.currentStep >= CONCEPTS.length) {
        return {
          ...updated,
          currentPhase: "course-complete",
          courseCompleted: true,
        };
      }

      return {
        ...updated,
        currentPhase: "pre-quiz",
        currentStep: prev.currentStep + 1,
      };
    });
  }, [persist]);

  const skipPhase = useCallback(() => {
    persist((prev) => {
      const conceptId = getConceptIdByStep(prev.currentStep);
      const phaseKey = phaseToKey(prev.currentPhase);

      let updated = prev;
      if (phaseKey) {
        updated = {
          ...prev,
          concepts: {
            ...prev.concepts,
            [conceptId]: {
              ...prev.concepts[conceptId],
              [phaseKey]: { completed: false, skipped: true },
            },
          },
        };
      }

      if (prev.currentPhase === "error-playground") {
        updated = {
          ...updated,
          errorPlayground: {
            ...updated.errorPlayground,
            [conceptId]: { completed: false, skipped: true },
          },
        };
      }

      if (prev.currentPhase === "elaboration") {
        updated = {
          ...updated,
          elaborationComplete: {
            ...updated.elaborationComplete,
            [conceptId]: true,
          },
        };
      }

      const next = nextPhase(prev.currentPhase);
      if (next) {
        return { ...updated, currentPhase: next };
      }

      if (prev.currentStep >= CONCEPTS.length) {
        return {
          ...updated,
          currentPhase: "course-complete",
          courseCompleted: true,
        };
      }

      return {
        ...updated,
        currentPhase: "pre-quiz",
        currentStep: prev.currentStep + 1,
      };
    });
  }, [persist]);

  const markErrorPlaygroundComplete = useCallback(() => {
    persist((prev) => {
      const conceptId = getConceptIdByStep(prev.currentStep);
      return {
        ...prev,
        errorPlayground: {
          ...prev.errorPlayground,
          [conceptId]: { completed: true, skipped: false },
        },
      };
    });
  }, [persist]);

  const markErrorPlaygroundSkipped = useCallback(() => {
    persist((prev) => {
      const conceptId = getConceptIdByStep(prev.currentStep);
      return {
        ...prev,
        errorPlayground: {
          ...prev.errorPlayground,
          [conceptId]: { completed: false, skipped: true },
        },
      };
    });
  }, [persist]);

  const markDemoTasksComplete = useCallback(() => {
    persist((prev) => {
      const conceptId = getConceptIdByStep(prev.currentStep);
      if (prev.demoTasksComplete[conceptId]) {
        return prev;
      }
      return {
        ...prev,
        demoTasksComplete: {
          ...prev.demoTasksComplete,
          [conceptId]: true,
        },
      };
    });
  }, [persist]);

  const markElaborationComplete = useCallback(
    (text: string) => {
      persist((prev) => {
        const conceptId = getConceptIdByStep(prev.currentStep);
        return {
          ...prev,
          elaborations: {
            ...prev.elaborations,
            [conceptId]: text,
          },
          elaborationComplete: {
            ...prev.elaborationComplete,
            [conceptId]: true,
          },
        };
      });
    },
    [persist],
  );

  const markElaborationSkipped = useCallback(() => {
    persist((prev) => {
      const conceptId = getConceptIdByStep(prev.currentStep);
      return {
        ...prev,
        elaborationComplete: {
          ...prev.elaborationComplete,
          [conceptId]: true,
        },
      };
    });
  }, [persist]);

  const markCapstoneDownloaded = useCallback(() => {
    persist((prev) => ({ ...prev, capstoneDownloaded: true }));
  }, [persist]);

  const markCapstoneVerified = useCallback(() => {
    persist((prev) => ({
      ...prev,
      capstoneVerified: true,
      capstoneDownloaded: true,
    }));
  }, [persist]);

  const navigateTo = useCallback(
    (step: number, phase: LearningPhase) => {
      persist((prev) => ({
        ...prev,
        currentStep: step,
        currentPhase: phase,
      }));
    },
    [persist],
  );

  const goToCapstone = useCallback(() => {
    persist((prev) => ({
      ...prev,
      currentPhase: "course-complete",
      courseCompleted: true,
    }));
  }, [persist]);

  const resetAllProgress = useCallback(() => {
    setProgress(createInitialProgress());
  }, []);

  const canAdvance = useMemo(() => {
    const cp = progress.concepts[currentConceptId];
    return isConceptFullyDone(cp);
  }, [progress.concepts, currentConceptId]);

  const value = useMemo(
    () => ({
      progress,
      overallPercent: overallProgressPercent(progress),
      completeWelcome,
      goToPhase,
      goToStep,
      advancePhase,
      skipPhase,
      markPhaseComplete,
      markErrorPlaygroundComplete,
      markErrorPlaygroundSkipped,
      markDemoTasksComplete,
      markElaborationComplete,
      markElaborationSkipped,
      markCapstoneDownloaded,
      markCapstoneVerified,
      navigateTo,
      goToCapstone,
      resetAllProgress,
      currentConceptId,
      canAdvance,
    }),
    [
      progress,
      completeWelcome,
      goToPhase,
      goToStep,
      advancePhase,
      skipPhase,
      markPhaseComplete,
      markErrorPlaygroundComplete,
      markErrorPlaygroundSkipped,
      markDemoTasksComplete,
      markElaborationComplete,
      markElaborationSkipped,
      markCapstoneDownloaded,
      markCapstoneVerified,
      navigateTo,
      goToCapstone,
      resetAllProgress,
      currentConceptId,
      canAdvance,
    ],
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-[var(--ink-muted)]">Loading workshop…</p>
      </div>
    );
  }

  return (
    <LearningProgressContext.Provider value={value}>
      {children}
    </LearningProgressContext.Provider>
  );
}

export function useLearningProgress() {
  const context = useContext(LearningProgressContext);
  if (!context) {
    throw new Error(
      "useLearningProgress must be used within LearningProgressProvider",
    );
  }
  return context;
}
