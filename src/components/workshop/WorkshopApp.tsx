"use client";

import { useEffect, useMemo, useState } from "react";

import { BadgesDisplay } from "@/components/workshop/BadgesDisplay";
import { ConceptSearch } from "@/components/workshop/ConceptSearch";
import { ConceptStepBar } from "@/components/workshop/ConceptStepBar";
import { ElaborationPanel } from "@/components/workshop/ElaborationPanel";
import { ErrorPlaygroundPanel } from "@/components/workshop/ErrorPlaygroundPanel";
import { ConceptCompleteCard } from "@/components/workshop/ConceptCompleteCard";
import { CourseCompleteScreen } from "@/components/workshop/CourseCompleteScreen";
import { ExercisePanel } from "@/components/workshop/ExercisePanel";
import { LearnDemoSection } from "@/components/workshop/LearnDemoSection";
import {
  LearningPhaseStepper,
  ProgressBar,
} from "@/components/workshop/LearningPhaseStepper";
import {
  LearningProgressProvider,
  useLearningProgress,
} from "@/components/workshop/LearningProgressContext";
import { OpenRouterKeyPanel } from "@/components/workshop/OpenRouterKeyPanel";
import {
  OpenRouterKeyProvider,
} from "@/components/workshop/OpenRouterKeyContext";
import { QuizPanel } from "@/components/workshop/QuizPanel";
import { StarterKitView } from "@/components/workshop/StarterKitView";
import { ThemeApplier } from "@/components/workshop/ThemeApplier";
import { WelcomeScreen } from "@/components/workshop/WelcomeScreen";
import { WorkshopProvider, useWorkshop } from "@/components/workshop/WorkshopContext";
import {
  CONCEPTS,
  DEFAULT_MODEL,
  getConceptByStep,
  type ConceptId,
} from "@/lib/concepts";
import type { LearningPhase } from "@/lib/learning-progress";

type AppView = "workshop" | "starter-kit";

export function WorkshopApp() {
  return (
    <OpenRouterKeyProvider>
      <LearningProgressProvider>
        <WorkshopProvider>
          <WorkshopShell />
        </WorkshopProvider>
      </LearningProgressProvider>
    </OpenRouterKeyProvider>
  );
}

function WorkshopShell() {
  const {
    progress,
    overallPercent,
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
    resetAllProgress,
    currentConceptId,
  } = useLearningProgress();
  const { setLiveData, liveData, clearPendingDemoMessage, setLastChatResult } = useWorkshop();
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [walkthroughComplete, setWalkthroughComplete] = useState(false);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);
  const [appView, setAppView] = useState<AppView>("workshop");

  const concept = useMemo(
    () => getConceptByStep(progress.currentStep),
    [progress.currentStep],
  );
  const conceptProgress = progress.concepts[currentConceptId];

  useEffect(() => {
    setLiveData({});
    setWalkthroughComplete(false);
    clearPendingDemoMessage();
    setLastChatResult(null);
  }, [concept.id, setLiveData, clearPendingDemoMessage, setLastChatResult]);

  const openStarterKit = () => setAppView("starter-kit");

  const ep = progress.errorPlayground[currentConceptId];

  if (!progress.welcomeCompleted) {
    return <WelcomeScreen onStart={completeWelcome} />;
  }

  if (appView === "starter-kit") {
    return (
      <StarterKitView
        onBack={() => setAppView("workshop")}
        onDownloaded={markCapstoneDownloaded}
        onVerified={markCapstoneVerified}
      />
    );
  }

  if (progress.currentPhase === "course-complete") {
    return (
      <div className="workshop-grid min-h-screen">
        <CourseCompleteScreen
          progress={progress}
          onRestart={resetAllProgress}
          onReviewConcept={goToStep}
          onCapstoneDownloaded={markCapstoneDownloaded}
          onCapstoneVerified={markCapstoneVerified}
          onOpenStarterKit={openStarterKit}
        />
      </div>
    );
  }

  const completedPhases = new Set<LearningPhase>();
  const skippedPhases = new Set<LearningPhase>();
  if (conceptProgress.preQuiz.completed) completedPhases.add("pre-quiz");
  if (conceptProgress.preQuiz.skipped) skippedPhases.add("pre-quiz");
  if (conceptProgress.learn.completed) completedPhases.add("learn");
  if (conceptProgress.learn.skipped) skippedPhases.add("learn");
  if (conceptProgress.exercise.completed) completedPhases.add("exercise");
  if (conceptProgress.exercise.skipped) skippedPhases.add("exercise");
  if (ep?.completed) completedPhases.add("error-playground");
  if (ep?.skipped) skippedPhases.add("error-playground");
  if (conceptProgress.postQuiz.completed) completedPhases.add("post-quiz");
  if (conceptProgress.postQuiz.skipped) skippedPhases.add("post-quiz");
  if (progress.elaborationComplete[currentConceptId]) {
    completedPhases.add("elaboration");
  }

  const handleSkip = () => {
    setShowSkipConfirm(false);
    skipPhase();
  };

  return (
    <div className="workshop-grid min-h-screen">
      <ThemeApplier conceptId={concept.id} />
      <header className="border-b border-[var(--border)] bg-[var(--bg-elevated)]/90 backdrop-blur">
        <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-8">
          {/* Row 1: title (fixed height) + actions */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-h-[3.5rem] min-w-0 flex-1">
              <h1 className="truncate font-[family-name:var(--font-instrument-serif)] text-2xl text-[var(--ink)] md:text-3xl">
                {concept.title}
              </h1>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                AI Concepts Workshop
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <ConceptSearch
                onNavigate={navigateTo}
                onGoCapstone={openStarterKit}
              />
              <BadgesDisplay progress={progress} compact />
              <button
                type="button"
                onClick={openStarterKit}
                className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)]/30 px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
              >
                Starter Kit
              </button>
            </div>
          </div>

          {/* Row 2: concept pills — no prev/next layout shift */}
          <div className="mt-3">
            <ConceptStepBar
              currentStep={progress.currentStep}
              onSelectStep={goToStep}
            />
          </div>

          <div className="mt-4">
            <ProgressBar percent={overallPercent} />
          </div>

          <div className="mt-3">
            <LearningPhaseStepper
              currentPhase={progress.currentPhase}
              completedPhases={completedPhases}
              skippedPhases={skippedPhases}
              onPhaseClick={(phase) => goToPhase(phase)}
            />
          </div>

          <div className="mt-3">
            <OpenRouterKeyPanel />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] gap-6 px-4 py-6 md:px-8">
        <div
          className={`space-y-6 ${
            progress.currentPhase === "learn" ||
            progress.currentPhase === "exercise" ||
            progress.currentPhase === "error-playground"
              ? "w-full"
              : "mx-auto max-w-3xl"
          }`}
        >
          {progress.currentPhase === "pre-quiz" ? (
            <QuizPanel
              conceptId={currentConceptId}
              phase="pre"
              onComplete={(score, maxScore) => {
                markPhaseComplete("preQuiz", score, maxScore);
                advancePhase();
              }}
              onSkip={() => setShowSkipConfirm(true)}
            />
          ) : null}

          {progress.currentPhase === "learn" ? (
            <LearnDemoSection
              conceptId={concept.id as ConceptId}
              model={model}
              modelSelectable={concept.features.modelSelectable}
              onModelChange={setModel}
              panel={concept.features.panel}
              walkthroughComplete={walkthroughComplete}
              cache={liveData.cache}
              onWalkthroughComplete={() => setWalkthroughComplete(true)}
              onDemoTasksComplete={markDemoTasksComplete}
              demoTasksComplete={progress.demoTasksComplete[currentConceptId]}
              onCompleteLesson={() => {
                markPhaseComplete("learn");
                advancePhase();
              }}
            />
          ) : null}

          {progress.currentPhase === "exercise" ? (
            <ExercisePanel
              conceptId={currentConceptId}
              onComplete={() => {
                markPhaseComplete("exercise");
                advancePhase();
              }}
              onSkip={() => setShowSkipConfirm(true)}
            />
          ) : null}

          {progress.currentPhase === "error-playground" ? (
            <ErrorPlaygroundPanel
              conceptId={currentConceptId}
              alreadyDone={ep?.completed}
              onComplete={() => {
                markErrorPlaygroundComplete();
                advancePhase();
              }}
              onSkip={() => {
                markErrorPlaygroundSkipped();
                advancePhase();
              }}
            />
          ) : null}

          {progress.currentPhase === "post-quiz" ? (
            <QuizPanel
              conceptId={currentConceptId}
              phase="post"
              onComplete={(score, maxScore) => {
                markPhaseComplete("postQuiz", score, maxScore);
                advancePhase();
              }}
              onSkip={() => setShowSkipConfirm(true)}
              onReviewLearn={() => goToPhase("learn")}
            />
          ) : null}

          {progress.currentPhase === "elaboration" ? (
            <ElaborationPanel
              key={currentConceptId}
              conceptId={currentConceptId}
              initialValue={progress.elaborations[currentConceptId]}
              onComplete={(text) => {
                markElaborationComplete(text);
                advancePhase();
              }}
              onSkip={() => {
                markElaborationSkipped();
                advancePhase();
              }}
            />
          ) : null}

          {progress.currentPhase === "concept-complete" ? (
            <ConceptCompleteCard
              conceptId={currentConceptId}
              step={progress.currentStep}
              progress={conceptProgress}
              isLast={progress.currentStep >= CONCEPTS.length}
              onNextConcept={advancePhase}
              onReview={() => goToPhase("learn")}
            />
          ) : null}
        </div>
      </main>

      {showSkipConfirm ? (
        <SkipConfirmDialog
          onConfirm={handleSkip}
          onCancel={() => setShowSkipConfirm(false)}
        />
      ) : null}
    </div>
  );
}

function SkipConfirmDialog({
  onConfirm,
  onCancel,
}: {
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-xl">
        <h3 className="font-[family-name:var(--font-instrument-serif)] text-xl text-[var(--ink)]">
          Skip this section?
        </h3>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          We recommend completing every step — each one maps directly to building
          your own agent. You can always come back later.
        </p>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--ink-muted)]"
          >
            Skip anyway
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Keep going
          </button>
        </div>
      </div>
    </div>
  );
}
