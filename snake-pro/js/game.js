// game.js
// lógica principal do jogo; depende de UI e StorageAPI
(function (w, UI, StorageAPI) {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const grid = 20;
  const cols = canvas.width / grid; // 20
  const rows = canvas.height / grid; // 20

  // estado
  let snake, apple, score, highScore, playing, tickMs, accumulator, lastTs, paused;

  // inicializar UI com callbacks
  UI.init({
    onRestart: () => resetGame(),
    onPauseToggle: () => togglePause(),
    onOverlayRestart: () => { UI.hideGameOver(); resetGame(); },
    onOverlayClose: () => UI.hideGameOver()
  });

  // reset / start
  function resetGame() {
    snake = {
      x: 160, y: 160,
      dx: grid, dy: 0,
      cells: [],
      maxCells: 4
    };
    score = 0;
    tickMs = 120; // ms por passo
    accumulator = 0;
    lastTs = performance.now();
    playing = true;
    paused = false;
    placeApple();
    highScore = StorageAPI.getHighScore();
    UI.updateScore(score);
    UI.updateHighScore(highScore);
    UI.setPauseButtonLabel(paused);
    UI.hideGameOver();
  }

  function placeApple() {
    // garante que não caia em cima da cobra
    while (true) {
      const x = Math.floor(Math.random() * cols) * grid;
      const y = Math.floor(Math.random() * rows) * grid;
      if (!snake.cells.some(c => c.x === x && c.y === y)) {
        apple = { x, y };
        break;
      }
    }
  }

  // update (um passo do jogo)
  function step() {
    if (!playing || paused) return;

    snake.x += snake.dx;
    snake.y += snake.dy;

    // wrap-around
    if (snake.x < 0) snake.x = canvas.width - grid;
    if (snake.y < 0) snake.y = canvas.height - grid;
    if (snake.x >= canvas.width) snake.x = 0;
    if (snake.y >= canvas.height) snake.y = 0;

    // inserir head
    snake.cells.unshift({ x: snake.x, y: snake.y });
    if (snake.cells.length > snake.maxCells) snake.cells.pop();

    // comer maçã
    if (snake.x === apple.x && snake.y === apple.y) {
      snake.maxCells++;
      score++;
      UI.updateScore(score);
      // aumenta velocidade
      tickMs = Math.max(35, Math.floor(tickMs * 0.94));
      placeApple();

      if (score > highScore) {
        highScore = score;
        StorageAPI.setHighScore(highScore);
        UI.updateHighScore(highScore);
      }
    }

    // colisão com o próprio corpo
    for (let i = 1; i < snake.cells.length; i++) {
      if (snake.x === snake.cells[i].x && snake.y === snake.cells[i].y) {
        // game over
        playing = false;
        UI.showGameOver(score);
        break;
      }
    }
  }

  // desenho
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // maçã
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(apple.x + 2, apple.y + 2, grid - 4, grid - 4);

    // cobra
    for (let i = 0; i < snake.cells.length; i++) {
      const c = snake.cells[i];
      ctx.fillStyle = i === 0 ? '#86efac' : '#22c55e';
      ctx.fillRect(c.x + 1, c.y + 1, grid - 2, grid - 2);
    }
  }

  // loop com acumulador (fixar updates a tickMs)
  function loop(ts) {
    requestAnimationFrame(loop);
    const delta = ts - lastTs;
    lastTs = ts;

    if (!playing) {
      draw(); // desenha último frame
      return;
    }
    if (paused) {
      draw();
      return;
    }

    accumulator += delta;
    while (accumulator >= tickMs) {
      step();
      accumulator -= tickMs;
    }
    draw();
  }

  // controles teclado e touch custom event
  window.addEventListener('keydown', (e) => {
    // prevenir scroll com setas
    if (['ArrowLeft','ArrowUp','ArrowRight','ArrowDown', ' '].includes(e.key)) e.preventDefault();
    if (!playing) return;
    if (e.key === 'ArrowLeft' && snake.dx === 0) { snake.dx = -grid; snake.dy = 0; }
    else if (e.key === 'ArrowUp' && snake.dy === 0) { snake.dy = -grid; snake.dx = 0; }
    else if (e.key === 'ArrowRight' && snake.dx === 0) { snake.dx = grid; snake.dy = 0; }
    else if (e.key === 'ArrowDown' && snake.dy === 0) { snake.dy = grid; snake.dx = 0; }
    else if (e.key.toLowerCase() === 'r') resetGame();
    else if (e.key.toLowerCase() === 'p') togglePause();
  });

  // touch-controls custom event
  window.addEventListener('touch-control', (e) => {
    const dir = e.detail.dir;
    if (!playing) return;
    if (dir === 'left' && snake.dx === 0) { snake.dx = -grid; snake.dy = 0; }
    if (dir === 'right' && snake.dx === 0) { snake.dx = grid; snake.dy = 0; }
    if (dir === 'up' && snake.dy === 0) { snake.dy = -grid; snake.dx = 0; }
    if (dir === 'down' && snake.dy === 0) { snake.dy = grid; snake.dx = 0; }
  });

  // mouse/tap para focar (opcional)
  canvas.addEventListener('click', () => canvas.focus());

  function togglePause() {
    paused = !paused;
    UI.setPauseButtonLabel(paused);
  }

  // inicia pela primeira vez
  resetGame();
  requestAnimationFrame(loop);

  // expor para debug (opcional)
  w.SnakeGame = {
    resetGame,
    getState: () => ({ score, highScore, playing, paused })
  };

})(window, window.UI, window.StorageAPI);