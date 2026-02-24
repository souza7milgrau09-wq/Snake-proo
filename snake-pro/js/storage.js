// storage.js
// simples wrapper para localStorage (namespace global StorageAPI)
(function (w) {
  const KEY = 'snakeHighScore_v1';
  const StorageAPI = {
    getHighScore() {
      const v = localStorage.getItem(KEY);
      return v ? parseInt(v, 10) : 0;
    },
    setHighScore(n) {
      localStorage.setItem(KEY, String(Math.max(0, Math.floor(n))));
    },
    clear() {
      localStorage.removeItem(KEY);
    }
  };
  w.StorageAPI = StorageAPI;
})(window);