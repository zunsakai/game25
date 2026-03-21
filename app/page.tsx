"use client";

import { useState, useCallback, useMemo, useEffect } from "react";

/** Shuffle an array using Fisher-Yates */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Generate a shuffled 1-25 board */
function createBoard(): number[] {
  return shuffle(Array.from({ length: 25 }, (_, i) => i + 1));
}

/** All winning lines (rows, cols, diags) as index arrays */
const LINES: number[][] = [
  // rows
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  // cols
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  // diags
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

/** Return set of indices that belong to any completed line */
function getCompletedIndices(selected: Set<number>): Set<number> {
  const completed = new Set<number>();
  for (const line of LINES) {
    if (line.every((i) => selected.has(i))) {
      for (const i of line) completed.add(i);
    }
  }
  return completed;
}

/** Count how many lines are completed */
function getCompletedLineCount(selected: Set<number>): number {
  let count = 0;
  for (const line of LINES) {
    if (line.every((i) => selected.has(i))) count++;
  }
  return count;
}

const WIN_LINE_COUNT = 3;
const CONFETTI_COUNT = 80;
const CONFETTI_COLORS = [
  "#ff6b6b",
  "#ffd93d",
  "#6bcb77",
  "#4d96ff",
  "#ff6fff",
  "#00d2ff",
  "#ff9a3c",
  "#a855f7",
];

/** Generate random confetti pieces */
function generateConfetti() {
  return Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 2 + Math.random() * 2,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    rotation: Math.random() * 360,
    size: 6 + Math.random() * 8,
    shape: Math.random() > 0.5 ? "square" : "circle",
  }));
}

export default function Home() {
  const [board, setBoard] = useState<number[]>(createBoard);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [showWin, setShowWin] = useState(false);

  const completed = getCompletedIndices(selected);
  const lineCount = getCompletedLineCount(selected);

  const confetti = useMemo(() => generateConfetti(), []);

  // Trigger win overlay when reaching WIN_LINE_COUNT
  useEffect(() => {
    if (lineCount >= WIN_LINE_COUNT && !showWin) {
      setShowWin(true);
    }
  }, [lineCount, showWin]);

  const handleClick = useCallback(
    (index: number) => {
      if (selected.has(index) || showWin) return;
      setSelected((prev) => {
        const next = new Set(prev);
        next.add(index);
        return next;
      });
    },
    [selected, showWin],
  );

  const handleReset = useCallback(() => {
    setBoard(createBoard());
    setSelected(new Set());
    setShowWin(false);
  }, []);

  return (
    <main className="game-container">
      <div className={`board ${showWin ? "board--win" : ""}`}>
        {board.map((num, idx) => {
          const isCompleted = completed.has(idx);
          const isSelected = selected.has(idx);
          let cls = "cell";
          if (isCompleted) cls += " cell--completed";
          else if (isSelected) cls += " cell--selected";

          return (
            <button
              key={idx}
              id={`cell-${idx}`}
              className={cls}
              onClick={() => handleClick(idx)}
            >
              {num}
            </button>
          );
        })}
      </div>

      <button id="reset-btn" className="reset-btn" onClick={handleReset}>
        Reset Game
      </button>

      {/* ===== Win Overlay ===== */}
      {showWin && (
        <div className="win-overlay" onClick={handleReset}>
          {/* Confetti */}
          <div className="confetti-container">
            {confetti.map((c) => (
              <div
                key={c.id}
                className={`confetti confetti--${c.shape}`}
                style={{
                  left: `${c.left}%`,
                  animationDelay: `${c.delay}s`,
                  animationDuration: `${c.duration}s`,
                  backgroundColor: c.color,
                  width: `${c.size}px`,
                  height: c.shape === "square" ? `${c.size}px` : `${c.size * 0.6}px`,
                  transform: `rotate(${c.rotation}deg)`,
                }}
              />
            ))}
          </div>

          {/* Trophy & text */}
          <div className="win-content">
            <div className="win-trophy">🏆</div>
            <h1 className="win-title">YOU WIN!</h1>
            <p className="win-subtitle">
              {lineCount} lines completed!
            </p>
            <button className="win-play-again" onClick={handleReset}>
              Play Again
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
