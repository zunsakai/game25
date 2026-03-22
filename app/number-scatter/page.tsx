"use client";

import Link from "next/link";
import { useState, useCallback, useRef } from "react";

interface NumberItem {
  value: number;
  x: number; // percent
  y: number; // percent
  rotation: number;
}

// Each number circle is roughly 38px. On a ~1000px field that's ~3.8%.
// We use a slightly larger radius for comfortable spacing.
const NUM_RADIUS_PCT = 2.8;
const PADDING = 1.5; // edge padding in %

/**
 * Place N numbers at random positions WITHOUT overlapping.
 * Uses rejection sampling with a max-attempts cap per number.
 */
function generateNumbers(count: number): NumberItem[] {
  const items: NumberItem[] = [];
  const maxAttempts = 200;

  for (let i = 1; i <= count; i++) {
    let placed = false;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const x = PADDING + Math.random() * (100 - 2 * PADDING - NUM_RADIUS_PCT * 2);
      const y = PADDING + Math.random() * (100 - 2 * PADDING - NUM_RADIUS_PCT * 2);

      // Check collision with already-placed items
      let collides = false;
      for (const other of items) {
        const dx = x - other.x;
        const dy = y - other.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < NUM_RADIUS_PCT * 2) {
          collides = true;
          break;
        }
      }

      if (!collides) {
        items.push({
          value: i,
          x,
          y,
          rotation: (Math.random() - 0.5) * 24,
        });
        placed = true;
        break;
      }
    }

    // If we couldn't place after maxAttempts, force place (rare, for very high counts)
    if (!placed) {
      items.push({
        value: i,
        x: PADDING + Math.random() * (100 - 2 * PADDING - NUM_RADIUS_PCT * 2),
        y: PADDING + Math.random() * (100 - 2 * PADDING - NUM_RADIUS_PCT * 2),
        rotation: (Math.random() - 0.5) * 24,
      });
    }
  }

  return items;
}

export default function NumberScatterPage() {
  const [gameStarted, setGameStarted] = useState(false);
  const [totalCount, setTotalCount] = useState(100);
  const [numbers, setNumbers] = useState<NumberItem[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  const handleStart = useCallback(() => {
    const count = Math.max(1, Math.min(200, totalCount));
    setTotalCount(count);
    setNumbers(generateNumbers(count));
    setSelected(new Set());
    setGameStarted(true);
  }, [totalCount]);

  const handleClick = useCallback((value: number) => {
    setSelected((prev) => {
      const expectedNext = prev.size + 1;
      if (value !== expectedNext) return prev; // only allow sequential
      const next = new Set(prev);
      next.add(value);
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    setNumbers(generateNumbers(totalCount));
    setSelected(new Set());
  }, [totalCount]);

  const handleBack = useCallback(() => {
    setGameStarted(false);
    setNumbers([]);
    setSelected(new Set());
  }, []);

  // ===== Setup Screen =====
  if (!gameStarted) {
    return (
      <main className="scatter-container">
        <Link href="/" className="back-link" id="back-home-scatter">
          ← Back to Home
        </Link>
        <div className="scatter-setup">
          <div className="scatter-setup__icon">🎯</div>
          <h1 className="scatter-setup__title">Number Scatter</h1>
          <p className="scatter-setup__desc">
            How many numbers do you want to scatter?
          </p>
          <div className="scatter-setup__input-group">
            <input
              ref={inputRef}
              id="number-count-input"
              type="number"
              className="scatter-setup__input"
              value={totalCount}
              min={1}
              max={200}
              onChange={(e) => setTotalCount(Number(e.target.value) || 1)}
              onKeyDown={(e) => e.key === "Enter" && handleStart()}
            />
            <span className="scatter-setup__hint">1 – 200</span>
          </div>
          <button
            id="start-game-btn"
            className="scatter-setup__start"
            onClick={handleStart}
          >
            Start Game
          </button>
        </div>
      </main>
    );
  }

  // ===== Game Screen =====
  return (
    <main className="scatter-container">
      <div className="scatter-header">
        <button onClick={handleBack} className="back-link" id="back-setup">
          ← Settings
        </button>
        <div className="scatter-stats">
          <span className="scatter-counter">
            {selected.size} / {totalCount}
          </span>
          <button
            id="scatter-reset"
            className="reset-btn"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="scatter-field" id="scatter-field">
        {numbers.map((n) => {
          const isSelected = selected.has(n.value);
          return (
            <button
              key={n.value}
              id={`num-${n.value}`}
              className={`scatter-num ${isSelected ? "scatter-num--selected" : ""}`}
              style={{
                left: `${n.x}%`,
                top: `${n.y}%`,
                transform: `rotate(${n.rotation}deg)`,
              }}
              onClick={() => handleClick(n.value)}
            >
              {n.value}
            </button>
          );
        })}
      </div>
    </main>
  );
}
