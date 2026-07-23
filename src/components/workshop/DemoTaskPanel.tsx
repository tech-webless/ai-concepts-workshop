"use client";

import { useEffect, useRef, useState } from "react";

import { useWorkshop } from "@/components/workshop/WorkshopContext";
import type { ConceptId } from "@/lib/concepts";
import { getDemoTasks } from "@/lib/demo-tasks";

type DemoTaskPanelProps = {
  conceptId: ConceptId;
  onAllComplete?: () => void;
  alreadyComplete?: boolean;
};

export function DemoTaskPanel({
  conceptId,
  onAllComplete,
  alreadyComplete,
}: DemoTaskPanelProps) {
  const tasks = getDemoTasks(conceptId);
  const { queueDemoMessage, lastChatResult, liveData } = useWorkshop();
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const notifiedRef = useRef(alreadyComplete ?? false);

  useEffect(() => {
    const taskList = getDemoTasks(conceptId);
    if (alreadyComplete) {
      notifiedRef.current = true;
      setCompleted(new Set(taskList.map((task) => task.id)));
      return;
    }
    notifiedRef.current = false;
    setCompleted(new Set());
  }, [conceptId, alreadyComplete]);

  useEffect(() => {
    const taskList = getDemoTasks(conceptId);
    setCompleted((prev) => {
      const next = new Set(prev);
      let changed = false;
      for (const task of taskList) {
        if (next.has(task.id)) continue;
        if (
          task.autoCheck?.({
            live: liveData,
            lastText: lastChatResult?.text,
            lastBlocked: lastChatResult?.blocked,
          })
        ) {
          next.add(task.id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [conceptId, liveData, lastChatResult]);

  useEffect(() => {
    if (
      tasks.length > 0 &&
      completed.size >= tasks.length &&
      !notifiedRef.current
    ) {
      notifiedRef.current = true;
      onAllComplete?.();
    }
  }, [completed.size, tasks.length, onAllComplete]);

  if (tasks.length === 0) return null;

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
        Prove it in the live demo
      </h3>
      <p className="mt-1 text-xs text-[var(--ink-muted)]">
        Try each task in the chat → auto-checks when possible.
      </p>
      <ul className="mt-3 space-y-3">
        {tasks.map((task) => {
          const done = completed.has(task.id);
          return (
            <li
              key={task.id}
              className={`rounded-lg border px-3 py-3 ${
                done
                  ? "feedback-success"
                  : "border-[var(--border)] bg-[var(--bg-elevated)]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-body">{task.instruction}</p>
                {done ? (
                  <span className="feedback-success-heading shrink-0 text-xs font-bold">
                    ✓
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-[10px] text-muted">
                Success: {task.successCriteria}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => queueDemoMessage(task.prompt)}
                  className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Try in demo →
                </button>
                {!done ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCompleted((prev) => new Set(prev).add(task.id))
                    }
                    className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--ink-muted)]"
                  >
                    I saw it ✓
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
