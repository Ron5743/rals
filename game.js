import React, { useState, useEffect, useRef } from "react";

export default function SpaceDodgerGame() {

  const GAME_WIDTH = 600;
  const GAME_HEIGHT = 400;

  const [player, setPlayer] = useState({ x: 280, y: 340 });
  const [enemies, setEnemies] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);

  const keys = useRef({});

  useEffect(() => {
    const down = (e) => (keys.current[e.key] = true);
    const up = (e) => (keys.current[e.key] = false);

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useEffect(() => {
    if (!started || gameOver) return;

    const moveInterval = setInterval(() => {
      setPlayer((prev) => {
        let newX = prev.x;

        if (keys.current["ArrowLeft"] || keys.current["a"]) {
          newX -= 10;
        }

        if (keys.current["ArrowRight"] || keys.current["d"]) {
          newX += 10;
        }

        newX = Math.max(0, Math.min(GAME_WIDTH - 40, newX));

        return { ...prev, x: newX };
      });
    }, 16);

    return () => clearInterval(moveInterval);
  }, [started, gameOver]);

  useEffect(() => {
    if (!started || gameOver) return;

    const enemySpawner = setInterval(() => {
      setEnemies((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          x: Math.random() * (GAME_WIDTH - 40),
          y: -40,
          speed: 3 + Math.random() * 4,
        },
      ]);
    }, 700);

    return () => clearInterval(enemySpawner);
  }, [started, gameOver]);

  useEffect(() => {
    if (!started || gameOver) return;

    const gameLoop = setInterval(() => {
      setEnemies((prev) => {
        const updated = prev
          .map((enemy) => ({ ...enemy, y: enemy.y + enemy.speed }))
          .filter((enemy) => enemy.y < GAME_HEIGHT + 50);

        updated.forEach((enemy) => {
          const hit =
            enemy.x < player.x + 40 &&
            enemy.x + 40 > player.x &&
            enemy.y < player.y + 40 &&
            enemy.y + 40 > player.y;

          if (hit) {
            setGameOver(true);
          }
        });

        return updated;
      });

      setScore((prev) => prev + 1);
    }, 30);

    return () => clearInterval(gameLoop);
  }, [started, gameOver, player]);

  const restartGame = () => {
    setPlayer({ x: 280, y: 340 });
    setEnemies([]);
    setScore(0);
    setGameOver(false);
    setStarted(true);
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white p-6">
      <h1 className="text-4xl font-bold mb-4">🚀 Space Dodger</h1>

      <div className="mb-4 text-xl">
        Счёт: <span className="font-bold">{score}</span>
      </div>

      <div
        className="relative border-4 border-white rounded-2xl overflow-hidden bg-gray-900 shadow-2xl"
        style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
      >
        {!started && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
            <p className="text-2xl mb-4">Уклоняйся от метеоров!</p>
            <button
              onClick={() => setStarted(true)}
              className="bg-blue-500 hover:bg-blue-600 px-6 py-3 rounded-xl text-lg"
            >
              Начать игру
            </button>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 bg-red-950/90 flex flex-col items-center justify-center z-50">
            <h2 className="text-3xl font-bold mb-4">💥 Game Over</h2>
            <p className="mb-4">Твой счёт: {score}</p>
            <button
              onClick={restartGame}
              className="bg-red-500 hover:bg-red-600 px-6 py-3 rounded-xl text-lg"
            >
              Играть снова
            </button>
          </div>
        )}

        <div
          className="absolute text-3xl"
          style={{ left: player.x, top: player.y }}
        >
          🚗
        </div>

        {enemies.map((enemy) => (
          <div
            key={enemy.id}
            className="absolute text-3xl"
            style={{ left: enemy.x, top: enemy.y }}
          >
            ☄️
          </div>
        ))}
      </div>

      <div className="mt-6 text-center text-gray-300">
        <p>Управление: ← → или A / D</p>
        <p>Избегай метеоров как можно дольше.</p>
      </div>
    </div>
  );
}
