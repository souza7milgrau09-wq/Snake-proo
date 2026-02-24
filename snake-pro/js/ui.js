// ui.js
// funções para atualizar a interface e controlar overlays / botões
(function (w, StorageAPI) {
  const scoreEl = document.getElementById('score');
  const highEl = document.getElementById('highScore');
  const finalScoreEl = document.getElementById('finalScore');
  const overlay = document.getElementById('overlay');
  const overlayRestart = document.getElementById('overlayRestart');
  const overlayClose = document.getElementById('overlayClose');
  const restartBtn = document.getElementById('restart');
  const pauseBtn = document.getElementById('pause');
  const touchBtns = document.querySelectorAll('.touch-btn');

  const UI = {
    init({ onRestart, onPauseToggle, onOverlayRestart, onOverlayClose }) {
      // bind buttons
      restartBtn.addEventListener('click', onRestart);
      pauseBtn.addEventListener('click', onPauseToggle);
      overlayRestart.addEventListener('click', onOverlayRestart);
      overlayClose.addEventListener('click', onOverlayClose);

      // touch controls (mapear para eventos)
      touchBtns.forEach(b => {
        const dir = b.dataset.dir;
        b.addEventListener('touchstart', (e) => {
          e.preventDefault();
          // disparar evento custom para o jogo
          const ev = new CustomEvent('touch-control', { detail: { dir } });
          window.dispatchEvent(ev);
        }, { passive: false });
      });

      // mostrar recorde inicial
      highEl.textContent = StorageAPI.getHighScore();
    },

    updateScore(n) {
      scoreEl.textContent = String(n);
    },

    updateHighScore(n) {
      highEl.textContent = String(n);
    },

    showGameOver(finalScore) {
      finalScoreEl.textContent = String(finalScore);
      overlay.classList.add('show');
      overlay.setAttribute('aria-hidden', 'false');
    },

    hideGameOver() {
      overlay.classList.remove('show');
      overlay.setAttribute('aria-hidden', 'true');
    },

    setPauseButtonLabel(paused) {
      pauseBtn.textContent = paused ? 'Continuar' : 'Pausar';
    }
  };

  // expor
  w.UI = UI;
})(window, window.StorageAPI);