"use client";

import { useState } from "react";

import type { ConceptId } from "@/lib/concepts";
import {
  getQuiz,
  scoreQuiz,
  type Quiz,
  type QuizQuestion,
} from "@/lib/quizzes";

type QuizPanelProps = {
  conceptId: ConceptId;
  phase: "pre" | "post";
  onComplete: (score: number, maxScore: number) => void;
  onSkip: () => void;
  onReviewLearn?: () => void;
};

export function QuizPanel({
  conceptId,
  phase,
  onComplete,
  onSkip,
  onReviewLearn,
}: QuizPanelProps) {
  const quiz = getQuiz(conceptId, phase);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | number[]>>({});
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [selectedMulti, setSelectedMulti] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);

  const question = quiz.questions[currentIndex];
  const isLast = currentIndex === quiz.questions.length - 1;

  const submitAnswer = () => {
    if (!question) return;

    let answer: number | number[];
    if (question.type === "multi_select") {
      answer = [...selectedMulti].sort();
    } else {
      answer = selectedOption ?? -1;
    }

    const updated = { ...answers, [question.id]: answer };
    setAnswers(updated);
    setRevealed(true);
  };

  const goNext = () => {
    if (isLast) {
      const result = scoreQuiz(quiz, answers);
      setShowResult(true);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedOption(null);
    setSelectedMulti([]);
    setRevealed(false);
  };

  const handleFinish = () => {
    const result = scoreQuiz(quiz, { ...answers });
    onComplete(result.score, result.maxScore);
  };

  if (showResult) {
    return (
      <QuizResult
        quiz={quiz}
        answers={answers}
        phase={phase}
        onContinue={handleFinish}
        onReviewLearn={onReviewLearn}
      />
    );
  }

  return (
    <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-sm">
      <div className="border-b border-[var(--border)] px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              {phase === "pre" ? "Warm-up quiz" : "Knowledge check"}
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-instrument-serif)] text-xl text-[var(--ink)]">
              {quiz.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {quiz.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="shrink-0 text-xs text-[var(--ink-muted)] underline hover:text-[var(--ink)]"
          >
            Skip
          </button>
        </div>
        <div className="mt-4 flex gap-1">
          {quiz.questions.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full ${
                i < currentIndex
                  ? "bg-[var(--accent)]"
                  : i === currentIndex
                    ? "bg-[var(--accent)]/60"
                    : "bg-[var(--border)]"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="px-6 py-5">
        <QuestionView
          question={question}
          questionNumber={currentIndex + 1}
          total={quiz.questions.length}
          selectedOption={selectedOption}
          selectedMulti={selectedMulti}
          revealed={revealed}
          onSelectOption={setSelectedOption}
          onToggleMulti={(index) => {
            setSelectedMulti((prev) =>
              prev.includes(index)
                ? prev.filter((i) => i !== index)
                : [...prev, index],
            );
          }}
        />

        <div className="mt-6 flex gap-3">
          {!revealed ? (
            <button
              type="button"
              onClick={submitAnswer}
              disabled={
                question.type === "multi_select"
                  ? selectedMulti.length === 0
                  : selectedOption === null
              }
              className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              Check answer
            </button>
          ) : (
            <button
              type="button"
              onClick={goNext}
              className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              {isLast ? "See results" : "Next question →"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function QuestionView({
  question,
  questionNumber,
  total,
  selectedOption,
  selectedMulti,
  revealed,
  onSelectOption,
  onToggleMulti,
}: {
  question: QuizQuestion;
  questionNumber: number;
  total: number;
  selectedOption: number | null;
  selectedMulti: number[];
  revealed: boolean;
  onSelectOption: (index: number) => void;
  onToggleMulti: (index: number) => void;
}) {
  const isCorrect = (index: number) => {
    if (question.type === "multi_select") {
      return question.correctIndices?.includes(index) ?? false;
    }
    return index === question.correctIndex;
  };

  return (
    <div>
      <p className="text-xs text-[var(--ink-muted)]">
        Question {questionNumber} of {total}
      </p>
      <h3 className="mt-2 text-base font-medium text-[var(--ink)]">
        {question.question}
      </h3>

      <div className="mt-4 space-y-2">
        {question.options.map((option, index) => {
          const selected =
            question.type === "multi_select"
              ? selectedMulti.includes(index)
              : selectedOption === index;
          const correct = isCorrect(index);

          let style = "quiz-option-default";
          if (revealed && correct) {
            style = "quiz-option-correct";
          } else if (revealed && selected && !correct) {
            style = "quiz-option-wrong";
          } else if (selected) {
            style = "quiz-option-selected";
          }

          return (
            <button
              key={option}
              type="button"
              disabled={revealed}
              onClick={() =>
                question.type === "multi_select"
                  ? onToggleMulti(index)
                  : onSelectOption(index)
              }
              className={`quiz-option flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition ${style}`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  revealed && correct
                    ? "quiz-badge-correct"
                    : revealed && selected && !correct
                      ? "quiz-badge-wrong"
                      : selected
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--border)] text-[var(--ink-muted)]"
                }`}
              >
                {question.type === "multi_select"
                  ? selected
                    ? "✓"
                    : ""
                  : String.fromCharCode(65 + index)}
              </span>
              <span className="text-[var(--ink)]">{option}</span>
              {revealed && correct ? (
                <span className="quiz-check-icon ml-auto">✓</span>
              ) : null}
              {revealed && selected && !correct ? (
                <span className="quiz-x-icon ml-auto">✗</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {revealed ? (
        <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
            Explanation
          </p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            {question.explanation}
          </p>
        </div>
      ) : null}
    </div>
  );
}

function QuizResult({
  quiz,
  answers,
  phase,
  onContinue,
  onReviewLearn,
}: {
  quiz: Quiz;
  answers: Record<string, number | number[]>;
  phase: "pre" | "post";
  onContinue: () => void;
  onReviewLearn?: () => void;
}) {
  const result = scoreQuiz(quiz, answers);
  const percent = Math.round((result.score / result.maxScore) * 100);
  const needsReview = phase === "post" && !result.passed;

  return (
    <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm">
      <div className="text-center">
        <div
          className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold ${
            phase === "pre" || result.passed
              ? "score-ring-pass"
              : "score-ring-review"
          }`}
        >
          {result.score}/{result.maxScore}
        </div>
        <h2 className="mt-4 font-[family-name:var(--font-instrument-serif)] text-2xl text-[var(--ink)]">
          {phase === "pre"
            ? "Great — let's learn!"
            : result.passed
              ? "You passed!"
              : "Review recommended"}
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          {phase === "pre"
            ? `You scored ${percent}%. The demo will fill in the gaps.`
            : result.passed
              ? `${percent}% — you're ready for the next concept.`
              : `You scored ${percent}%. We recommend reviewing the learn & demo section before moving on.`}
        </p>
      </div>

      {needsReview && onReviewLearn ? (
        <button
          type="button"
          onClick={onReviewLearn}
          className="mt-4 w-full rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] px-4 py-3 text-sm font-medium text-[var(--warning-text)]"
        >
          Review learn & demo first
        </button>
      ) : null}

      <button
        type="button"
        onClick={onContinue}
        className="mt-4 w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white"
      >
        {phase === "pre"
          ? "Continue to lesson →"
          : needsReview
            ? "Continue anyway →"
            : "Continue →"}
      </button>
    </section>
  );
}
