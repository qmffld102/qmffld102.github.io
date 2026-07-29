(() => {
  const canvas = document.getElementById("gameCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const GRID = 20;
  const CELLS = canvas.width / GRID;
  const HIGH_SCORE_KEY = "snake_high_score";

  let snake, direction, nextDirection, food, score, highScore, running, paused, loopId;

  const scoreEl = document.getElementById("gameScore");
  const highScoreEl = document.getElementById("gameHighScore");
  const statusEl = document.getElementById("gameStatus");

  function resetState() {
    snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    paused = false;
    running = true;
    placeFood();
    updateHud();
    setStatus("");
  }

  function placeFood() {
    do {
      food = {
        x: Math.floor(Math.random() * CELLS),
        y: Math.floor(Math.random() * CELLS),
      };
    } while (snake.some((s) => s.x === food.x && s.y === food.y));
  }

  function updateHud() {
    if (scoreEl) scoreEl.textContent = String(score);
    if (highScoreEl) highScoreEl.textContent = String(highScore);
  }

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function loadHighScore() {
    const stored = Number(localStorage.getItem(HIGH_SCORE_KEY));
    highScore = Number.isFinite(stored) ? stored : 0;
  }

  function saveHighScoreIfNeeded() {
    if (score > highScore) {
      highScore = score;
      localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
    }
  }

  function tick() {
    if (!running || paused) return;
    direction = nextDirection;
    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y,
    };

    const hitWall = head.x < 0 || head.y < 0 || head.x >= CELLS || head.y >= CELLS;
    const hitSelf = snake.some((s) => s.x === head.x && s.y === head.y);

    if (hitWall || hitSelf) {
      running = false;
      saveHighScoreIfNeeded();
      updateHud();
      setStatus("게임 오버 — 재시작 버튼을 눌러주세요");
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 1;
      updateHud();
      placeFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function draw() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#4f8cff";
    snake.forEach((seg) => {
      ctx.fillRect(seg.x * GRID, seg.y * GRID, GRID - 1, GRID - 1);
    });

    ctx.fillStyle = "#ff5a5f";
    ctx.fillRect(food.x * GRID, food.y * GRID, GRID - 1, GRID - 1);
  }

  function setDirection(x, y) {
    if (direction.x === -x && direction.y === -y) return;
    nextDirection = { x, y };
  }

  function handleKey(e) {
    switch (e.key) {
      case "ArrowUp":
      case "w":
      case "W":
        setDirection(0, -1);
        break;
      case "ArrowDown":
      case "s":
      case "S":
        setDirection(0, 1);
        break;
      case "ArrowLeft":
      case "a":
      case "A":
        setDirection(-1, 0);
        break;
      case "ArrowRight":
      case "d":
      case "D":
        setDirection(1, 0);
        break;
      case " ":
        togglePause();
        break;
      default:
        return;
    }
    e.preventDefault();
  }

  function togglePause() {
    if (!running) return;
    paused = !paused;
    setStatus(paused ? "일시정지" : "");
  }

  function restart() {
    loadHighScore();
    resetState();
    draw();
  }

  function bindMobileControls() {
    document.querySelectorAll("[data-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [x, y] = btn.dataset.dir.split(",").map(Number);
        setDirection(x, y);
      });
    });
    const pauseBtn = document.getElementById("gamePause");
    if (pauseBtn) pauseBtn.addEventListener("click", togglePause);
    const restartBtn = document.getElementById("gameRestart");
    if (restartBtn) restartBtn.addEventListener("click", restart);
  }

  document.addEventListener("keydown", handleKey);
  bindMobileControls();
  loadHighScore();
  resetState();
  draw();
  loopId = setInterval(tick, 120);
})();
