import Link from "next/link";

export default function Home() {
  return (
    <main className="home-container">
      <h1 className="home-title">Game Hub</h1>
      <p className="home-subtitle">Choose a game to play</p>

      <div className="game-cards">
        <Link href="/number-board" className="game-card" id="card-number-board">
          <div className="game-card__icon">🔢</div>
          <h2 className="game-card__title">5×5 Number Board</h2>
          <p className="game-card__desc">
            Select numbers on a 5×5 grid. Complete rows, columns, or diagonals
            to win!
          </p>
          <span className="game-card__cta">Play Now →</span>
        </Link>

        <Link
          href="/number-scatter"
          className="game-card"
          id="card-number-scatter"
        >
          <div className="game-card__icon">🎯</div>
          <h2 className="game-card__title">Number Scatter</h2>
          <p className="game-card__desc">
            100 numbers scattered randomly on screen. Find and highlight them
            all!
          </p>
          <span className="game-card__cta">Play Now →</span>
        </Link>
      </div>
    </main>
  );
}
