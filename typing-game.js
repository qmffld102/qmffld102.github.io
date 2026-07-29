(() => {
  const snippetEl = document.getElementById("typingSnippet");
  const inputEl = document.getElementById("typingInput");
  const startBtn = document.getElementById("typingStart");
  const timeEl = document.getElementById("typingTime");
  const wpmEl = document.getElementById("typingWpm");
  const accuracyEl = document.getElementById("typingAccuracy");
  const statusEl = document.getElementById("typingStatus");
  if (!snippetEl || !inputEl || !startBtn) return;

  const DURATION = 30;
  const SNIPPETS = [
    "const sum = (a, b) => a + b;",
    "function isEven(n) { return n % 2 === 0; }",
    "let arr = [1, 2, 3].map(x => x * 2);",
    "for (let i = 0; i < 10; i++) console.log(i);",
    "class Point { constructor(x, y) { this.x = x; this.y = y; } }",
    "print('Hello, World!')",
    "def factorial(n): return 1 if n == 0 else n * factorial(n - 1)",
    "git commit -m \"fix: resolve null pointer\"",
    "SELECT * FROM users WHERE active = true;",
    "const isPrime = n => n > 1 && ![...Array(n - 2)].some((_, i) => n % (i + 2) === 0);",
  ];

  let target = "";
  let timer = null;
  let remaining = DURATION;
  let startTime = 0;
  let running = false;

  function pickSnippet() {
    return SNIPPETS[Math.floor(Math.random() * SNIPPETS.length)];
  }

  function renderTarget(typed) {
    const chars = target.split("").map((ch, i) => {
      let cls = "char-pending";
      if (i < typed.length) {
        cls = typed[i] === ch ? "char-correct" : "char-incorrect";
      }
      const safe = ch === " " ? "&nbsp;" : ch.replace(/</g, "&lt;");
      return `<span class="${cls}">${safe}</span>`;
    });
    snippetEl.innerHTML = chars.join("");
  }

  function start() {
    target = pickSnippet();
    remaining = DURATION;
    running = true;
    startTime = Date.now();
    inputEl.value = "";
    inputEl.disabled = false;
    inputEl.focus();
    startBtn.textContent = "다시 시작";
    wpmEl.textContent = "0";
    accuracyEl.textContent = "0";
    timeEl.textContent = String(remaining);
    setStatus("");
    renderTarget("");

    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      remaining -= 1;
      timeEl.textContent = String(Math.max(remaining, 0));
      if (remaining <= 0) finish("시간 종료");
    }, 1000);
  }

  function finish(reason) {
    if (!running) return;
    running = false;
    clearInterval(timer);
    inputEl.disabled = true;

    const typed = inputEl.value;
    let correct = 0;
    for (let i = 0; i < typed.length && i < target.length; i++) {
      if (typed[i] === target[i]) correct += 1;
    }
    const elapsedMinutes = Math.max((Date.now() - startTime) / 60000, 1 / 60);
    const wpm = Math.round((correct / 5) / elapsedMinutes);
    const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 0;

    wpmEl.textContent = String(wpm);
    accuracyEl.textContent = String(accuracy);
    setStatus(reason);
  }

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  inputEl.addEventListener("input", () => {
    if (!running) return;
    const typed = inputEl.value;
    renderTarget(typed);
    if (typed.length >= target.length) finish("완료!");
  });

  startBtn.addEventListener("click", start);
})();
