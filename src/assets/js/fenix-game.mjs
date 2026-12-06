const copyByLanguage = {
  tr: {
    title: "Fenix Snake",
    instructions: "Ok tuşları, WASD veya yön düğmeleriyle yıldızları topla. Her yıldız kuyruğu uzatır ve oyunu hızlandırır. Duvara ya da kuyruğuna çarparsan oyun biter. Esc oyunu duraklatır veya sürdürür.",
    steps: "Süresiz oyunda her basış bir kare ilerletir. Duyurulan konumları izleyerek beş yıldızı topla.",
    start: "Başla", untimed: "Süresiz oyna", pause: "Duraklat", resume: "Devam et",
    restart: "Yeniden başlat", exit: "Çık", score: "Puan", best: "Oturum rekoru",
    sound: "Ses efektleri",
    directions: ["Yukarı", "Sol", "Sağ", "Aşağı"],
    paused: "Oyun duraklatıldı.", running: "Oyun başladı.", resumed: "Oyun devam ediyor.",
    over: score => `Oyun bitti. Puanın ${score}.`, won: "Bütün yıldızları topladın!",
    position: ([y, x], [sy, sx], score) => `${score}/5 yıldız. Fenix ${y + 1}. satır, ${x + 1}. sütun. Yıldız ${sy + 1}. satır, ${sx + 1}. sütun.`
  },
  en: {
    title: "Fenix Snake",
    instructions: "Collect stars with the arrow keys, WASD, or direction buttons. Each star grows your tail and speeds up the game. Hitting a wall or your tail ends the round. Press Esc to pause or resume.",
    steps: "In untimed play, each press moves one square. Follow the announced positions to collect five stars.",
    start: "Start", untimed: "Play untimed", pause: "Pause", resume: "Resume",
    restart: "Restart", exit: "Exit", score: "Score", best: "Session best",
    sound: "Sound effects",
    directions: ["Up", "Left", "Right", "Down"],
    paused: "Game paused.", running: "Game started.", resumed: "Game resumed.",
    over: score => `Game over. Your score was ${score}.`, won: "You collected all five stars!",
    position: ([y, x], [sy, sx], score) => `${score}/5 stars. Fenix: row ${y + 1}, column ${x + 1}. Star: row ${sy + 1}, column ${sx + 1}.`
  }
};

const directions = {
  ArrowUp: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowDown: [1, 0]
};
const letterKeys = { w: "ArrowUp", a: "ArrowLeft", d: "ArrowRight", s: "ArrowDown" };
const arcadeSize = 12;
const untimedStars = [13, 4, 6, 20, 17];
let sessionBest = 0;

function randomStar(snake) {
  const free = Array.from({ length: arcadeSize ** 2 }, (_, i) => i).filter(i => !snake.includes(i));
  return free[Math.floor(Math.random() * free.length)];
}

export function play(mount, lang, onExit) {
  const copy = copyByLanguage[lang];
  // Markup uses only the fixed translations and direction labels above.
  mount.innerHTML = `<section class="fenix-game" lang="${lang}" aria-labelledby="fenix-title" aria-describedby="fenix-instructions">
    <h2 id="fenix-title">${copy.title}</h2>
    <p id="fenix-instructions">${copy.instructions}</p>
    <p id="fenix-untimed-help" data-untimed-help>${copy.steps}</p>
    <div class="fenix-playfield">
      <div class="fenix-board" aria-hidden="true"></div>
      <div class="fenix-panel">
        <dl class="fenix-scores">
          <div><dt>${copy.score}</dt><dd data-score></dd></div>
          <div><dt>${copy.best}</dt><dd data-best></dd></div>
        </dl>
        <div class="fenix-directions">${Object.keys(directions).map((key, i) =>
          `<button class="outlined" type="button" data-direction="${key}" aria-label="${copy.directions[i]}"><span aria-hidden="true"></span></button>`).join("")}</div>
      </div>
    </div>
    <p role="status" data-progress></p>
    <div class="fenix-actions">
      <button class="primary" type="button" data-command="start">${copy.start}</button>
      <button class="outlined" type="button" data-command="untimed" aria-describedby="fenix-untimed-help">${copy.untimed}</button>
      <button class="outlined" type="button" data-command="pause" hidden>${copy.pause}</button>
      <button class="outlined" type="button" data-command="restart" hidden>${copy.restart}</button>
      <button class="outlined" type="button" data-command="sound" aria-pressed="false">${copy.sound}</button>
      <button class="outlined" type="button" data-command="exit">${copy.exit}</button>
    </div>
  </section>`;

  const game = mount.firstElementChild;
  const board = game.querySelector(".fenix-board");
  const status = game.querySelector("[data-progress]");
  const scoreValue = game.querySelector("[data-score]");
  const bestValue = game.querySelector("[data-best]");
  const buttons = game.querySelectorAll("[data-direction]");
  const startButton = game.querySelector('[data-command="start"]');
  const untimedButton = game.querySelector('[data-command="untimed"]');
  const pauseButton = game.querySelector('[data-command="pause"]');
  const restartButton = game.querySelector('[data-command="restart"]');
  const soundButton = game.querySelector('[data-command="sound"]');
  const Audio = window.AudioContext || window.webkitAudioContext;
  soundButton.hidden = !Audio;
  let audio, voice;
  const handlers = new AbortController();
  const options = { signal: handlers.signal };
  let state = "ready";
  let untimed = false;
  let size, snake, star, score, direction, queuedDirection, timer;

  function stopSound() {
    if (!voice) return;
    voice.stop();
    voice.disconnect();
    voice = undefined;
  }

  async function toggleSound() {
    const enabled = soundButton.getAttribute("aria-pressed") === "true";
    soundButton.setAttribute("aria-pressed", String(!enabled));
    if (enabled) {
      stopSound();
      return;
    }
    try {
      audio ??= new Audio();
      await audio.resume();
    } catch {
      soundButton.setAttribute("aria-pressed", "false");
    }
  }

  function cue(from, to, duration) {
    if (audio?.state !== "running" || document.hidden
        || soundButton.getAttribute("aria-pressed") !== "true") return;
    stopSound();
    const note = audio.createOscillator();
    const level = audio.createGain();
    const now = audio.currentTime;
    note.frequency.setValueAtTime(from, now);
    note.frequency.exponentialRampToValueAtTime(to, now + duration);
    level.gain.setValueAtTime(0.001, now);
    level.gain.linearRampToValueAtTime(0.055, now + 0.015);
    level.gain.exponentialRampToValueAtTime(0.001, now + duration);
    note.connect(level).connect(audio.destination);
    note.onended = () => {
      note.disconnect();
      level.disconnect();
      if (voice === note) voice = undefined;
    };
    voice = note;
    note.start(now);
    note.stop(now + duration);
  }

  function coordinates(index) {
    return [Math.floor(index / size), index % size];
  }

  function announce(message) {
    status.textContent = message;
  }

  function render() {
    for (const cell of board.querySelectorAll("[class]")) cell.removeAttribute("class");
    snake.forEach((index, segment) => {
      board.children[index].className = segment ? "fenix-tail" : "fenix-player";
    });
    if (star !== undefined) board.children[star].className = "fenix-star";
    scoreValue.textContent = score;
    bestValue.textContent = sessionBest;
  }

  function showControls() {
    startButton.hidden = untimedButton.hidden = state === "running" || state === "paused";
    pauseButton.hidden = state === "ready" || state === "ended";
    restartButton.hidden = state === "ready";
    pauseButton.textContent = state === "paused" ? copy.resume : copy.pause;
    for (const button of buttons) button.disabled = state !== "running";
  }

  function stopTimer() {
    clearTimeout(timer);
    timer = undefined;
  }

  function schedule() {
    if (!untimed && state === "running" && !document.hidden) {
      timer = setTimeout(tick, Math.max(116, 310 - 17 * score));
    }
  }

  function reset(nextUntimed) {
    stopSound();
    stopTimer();
    untimed = nextUntimed;
    size = untimed ? 5 : arcadeSize;
    board.classList.toggle("fenix-untimed", untimed);
    board.innerHTML = "<span></span>".repeat(size ** 2);
    snake = untimed ? [12] : [76, 75, 74];
    direction = "ArrowRight";
    queuedDirection = undefined;
    star = untimed ? untimedStars[0] : 79;
    score = 0;
    render();
  }

  function start(nextUntimed) {
    if (document.hidden) return;
    reset(nextUntimed);
    state = "running";
    showControls();
    buttons[0].focus();
    announce(untimed ? copy.position(coordinates(snake[0]), coordinates(star), score) : copy.running);
    schedule();
  }

  function end(won) {
    state = "ended";
    stopTimer();
    announce(won ? copy.won : copy.over(score));
    if (won) cue(523, 784, 0.24);
    else cue(330, 147, 0.21);
    const hadFocus = game.contains(document.activeElement);
    showControls();
    if (hadFocus) restartButton.focus();
  }

  function move(key) {
    const [y, x] = coordinates(snake[0]);
    const [dy, dx] = directions[key];
    const row = y + dy;
    const column = x + dx;
    if (row < 0 || row >= size || column < 0 || column >= size) {
      if (!untimed) end(false);
      return;
    }
    const next = row * size + column;
    const grows = next === star;
    const occupied = snake.indexOf(next);
    if (occupied !== -1 && (grows || occupied < snake.length - 1)) {
      end(false);
      return;
    }
    if (!grows) snake.pop();
    snake.unshift(next);

    if (grows) {
      score++;
      if (untimed) {
        snake.length = 1;
        star = untimedStars[score];
      } else {
        sessionBest = Math.max(sessionBest, score);
        star = randomStar(snake);
      }
    }
    render();
    if (star === undefined) {
      end(true);
      return;
    }
    if (grows) cue(520, 710, 0.11);
    if (untimed) announce(copy.position(coordinates(next), coordinates(star), score));
  }

  function tick() {
    timer = undefined;
    if (document.hidden) {
      pause();
      return;
    }
    direction = queuedDirection || direction;
    queuedDirection = undefined;
    move(direction);
    schedule();
  }

  function steer(key) {
    if (state !== "running" || document.hidden) return;
    if (untimed) {
      move(key);
    } else if (!queuedDirection && key !== direction) {
      const [dy, dx] = directions[key];
      const [currentY, currentX] = directions[direction];
      if (dy + currentY || dx + currentX) queuedDirection = key;
    }
  }

  function pause() {
    stopSound();
    if (state !== "running") return;
    state = "paused";
    stopTimer();
    if (document.activeElement.matches("[data-direction]")) pauseButton.focus();
    showControls();
    announce(copy.paused);
  }

  function togglePause() {
    if (state === "running") pause();
    else if (state === "paused" && !document.hidden) {
      state = "running";
      showControls();
      announce(untimed ? copy.position(coordinates(snake[0]), coordinates(star), score) : copy.resumed);
      schedule();
    }
  }

  game.addEventListener("click", event => {
    const { direction: key, command } = event.target.closest("button")?.dataset ?? {};
    if (key) steer(key);
    if (command === "start") start(false);
    if (command === "untimed") start(true);
    if (command === "restart") start(untimed);
    if (command === "pause") togglePause();
    if (command === "sound") void toggleSound();
    if (command === "exit") {
      stopSound();
      if (audio) void audio.close().catch(() => {});
      stopTimer();
      handlers.abort();
      mount.replaceChildren();
      onExit();
    }
  }, options);
  game.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const key = letterKeys[event.key.toLowerCase()] || event.key;
    if (key === "Escape" && (state === "running" || state === "paused")) {
      event.preventDefault();
      if (!event.repeat) togglePause();
    } else if (Object.hasOwn(directions, key) && state === "running") {
      event.preventDefault();
      if (!event.repeat) steer(key);
    }
  }, options);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  }, options);
  window.addEventListener("pagehide", pause, options);

  reset(false);
  showControls();
  startButton.focus();
}
