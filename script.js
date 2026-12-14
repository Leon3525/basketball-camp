/* =========================================================
   Basketball Fundamentals — Shared Course Engine
   File: script.js
   Handles: Course-Wide XP, XP Goals & Rank, Web Audio SFX,
   Keyboard Shortcuts (1-4), Top-Nav Course Outline, & Footer
   (c) 2026 Leon Hayes. All rights reserved.
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_XP_KEY = "basketball_camp_xp_v1";
  const STORAGE_SOUND_KEY = "basketball_camp_sound_v1";
  const STORAGE_GOAL_KEY = "basketball_camp_goal_v1";

  // Ordered Course Manifest (Aligned with module-assets/ filenames)
  const COURSE_MANIFEST = [
    {
      id: "1a",
      file: "1a-offense-vs-defense.html",
      module: "Module 1",
      title: "Offense vs. Defense",
      defaultMaxXP: 20
    },
    {
      id: "1b",
      file: "1b-6-essential-basketball-words.html",
      module: "Module 1",
      title: "6 Essential Words",
      defaultMaxXP: 90
    },
    {
      id: "1c",
      file: "1c-you-make-the-call.html",
      module: "Module 1",
      title: "You Make the Call",
      defaultMaxXP: 120
    },
    {
      id: "2a",
      file: "2a-know-your-court.html",
      module: "Module 2",
      title: "Know Your Court",
      defaultMaxXP: 70
    },
    {
      id: "2b",
      file: "2b-find-the-zones.html",
      module: "Module 2",
      title: "Find the Zones",
      defaultMaxXP: 120
    },
    {
      id: "3a",
      file: "3a-playbook-simulator.html",
      module: "Module 3",
      title: "Playbook Simulator",
      defaultMaxXP: 80
    },
    {
      id: "3b",
      file: "3b-assessment-3-move-scoring-drive.html",
      module: "Module 3",
      title: "3-Move Scoring Drive",
      defaultMaxXP: 75
    },
    {
      id: "4a",
      file: "4a-skills-and-defense-lab.html",
      module: "Module 4",
      title: "Skills, Spacing & Defense Lab",
      defaultMaxXP: 80
    },
    {
      id: "4b",
      file: "4b-championship-scrimmage-check.html",
      module: "Module 4",
      title: "Coach's Huddle & Certificate",
      defaultMaxXP: 100
    }
  ];

  // Safe Storage Wrapper (works on GitHub Pages, HTTP, and local file://)
  let memoryStore = {};
  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return memoryStore[key] !== undefined ? memoryStore[key] : fallback;
    }
  }

  function writeStorage(key, value) {
    memoryStore[key] = value;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Fallback silently
    }
  }

  // --- Shared Web Audio API Engine ---
  let audioCtx = null;
  let soundEnabled = readStorage(STORAGE_SOUND_KEY, true);

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playClick() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(490, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(235, ctx.currentTime + 0.045);

      gain.gain.setValueAtTime(0.075, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch (err) {
      // Ignore
    }
  }

  function playChime() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [523.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + i * 0.08;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.085, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.23);
      });
    } catch (err) {
      // Ignore
    }
  }

  function playCorrect() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + i * 0.075;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.085, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.23);
      });
    } catch (err) {
      // Ignore
    }
  }

  function playWrong() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(195, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(140, ctx.currentTime + 0.22);

      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (err) {
      // Ignore
    }
  }

  function playWhistle() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const mainGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(2650, ctx.currentTime);

      lfo.type = "sine";
      lfo.frequency.setValueAtTime(34, ctx.currentTime);
      lfoGain.gain.setValueAtTime(120, ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      mainGain.gain.setValueAtTime(0.08, ctx.currentTime);
      mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.36);

      osc.connect(mainGain);
      mainGain.connect(ctx.destination);

      osc.start();
      lfo.start();
      osc.stop(ctx.currentTime + 0.37);
      lfo.stop(ctx.currentTime + 0.37);
    } catch (err) {
      // Ignore
    }
  }

  function playFanfare() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + i * 0.09;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.09, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    } catch (err) {
      // Ignore
    }
  }

  // --- Utilities ---
  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function announce(message) {
    const srEl = document.getElementById("sr-announcer");
    if (!srEl) return;
    srEl.textContent = "";
    requestAnimationFrame(() => {
      srEl.textContent = message;
    });
  }

  // --- XP Goal Persistence ---
  function getGoal() {
    return readStorage(STORAGE_GOAL_KEY, "500");
  }

  function setGoal(goalValue) {
    writeStorage(STORAGE_GOAL_KEY, String(goalValue));
    renderCourseXPBadge();
  }

  // --- Course-Wide XP & Rank Calculation ---
  function getCourseSummary() {
    const saved = readStorage(STORAGE_XP_KEY, {});
    let totalEarned = 0;
    let totalPossible = 0;

    COURSE_MANIFEST.forEach((item) => {
      const entry = saved[item.id];
      const max = entry && typeof entry.max === "number" ? entry.max : item.defaultMaxXP;
      const earned = entry && typeof entry.earned === "number" ? Math.min(entry.earned, max) : 0;
      totalEarned += earned;
      totalPossible += max;
    });

    const pct = totalPossible > 0 ? totalEarned / totalPossible : 0;
    let rank = "Rookie";
    if (pct >= 0.85) rank = "All-Star";
    else if (pct >= 0.5) rank = "Playmaker";
    else if (pct >= 0.2) rank = "Starter";

    return { totalEarned, totalPossible, rank, saved };
  }

  function renderCourseXPBadge() {
    const badgeEl = document.getElementById("course-xp-badge");
    if (!badgeEl) return;
    const { totalEarned, totalPossible, rank } = getCourseSummary();
    badgeEl.innerHTML = `
      <span>College View XP: <strong>${totalEarned} / ${totalPossible}</strong></span>
      <span class="px-1.5 py-0.5 bg-[#111111] text-white rounded-[3px] text-[11px] uppercase tracking-wider">${rank}</span>
    `;
  }

  function setActivityXP(activityId, earned, max) {
    const saved = readStorage(STORAGE_XP_KEY, {});
    const prev = saved[activityId] ? saved[activityId].earned : 0;
    saved[activityId] = {
      earned: Math.max(prev, earned),
      max: max
    };
    writeStorage(STORAGE_XP_KEY, saved);

    const xpLabel = document.getElementById("xp-label");
    const xpFill = document.getElementById("xp-fill");
    const xpProgressbar = document.getElementById("xp-progressbar");

    if (xpLabel) xpLabel.textContent = `${earned} / ${max} XP`;
    if (xpFill) xpFill.style.width = `${Math.min(100, (earned / max) * 100)}%`;
    if (xpProgressbar) {
      xpProgressbar.setAttribute("aria-valuemax", String(max));
      xpProgressbar.setAttribute("aria-valuenow", String(earned));
    }

    renderCourseXPBadge();
  }

  function resetAllCourseXP() {
    writeStorage(STORAGE_XP_KEY, {});
    renderCourseXPBadge();
  }

  // --- Automatic Footer Navigation (Prev / Next) & Copyright Injection ---
  function injectNavigationAndCopyright(currentActivityId, isHome) {
    const shell = document.querySelector(".app-shell");
    if (!shell || document.getElementById("course-footer")) return;

    const currentFile = window.location.pathname.split("/").pop();
    let idx = COURSE_MANIFEST.findIndex((item) => item.id === currentActivityId);
    if (idx === -1 && currentFile && !isHome) {
      idx = COURSE_MANIFEST.findIndex((item) => item.file === currentFile);
    }

    const prevItem = idx > 0 ? COURSE_MANIFEST[idx - 1] : null;
    const nextItem = idx >= 0 && idx < COURSE_MANIFEST.length - 1 ? COURSE_MANIFEST[idx + 1] : null;

    const footer = document.createElement("footer");
    footer.id = "course-footer";
    footer.className = "course-footer no-print";

    const navHtml =
      !isHome && idx !== -1
        ? `
      <nav class="card-panel flex flex-wrap items-center justify-between gap-3" aria-label="Course Activity Navigation">
        <div>
          ${
            prevItem
              ? `<a href="${prevItem.file}" class="btn-secondary">← ${prevItem.title}</a>`
              : `<span class="text-xs font-bold uppercase tracking-wider text-[#4b5563]">Start of Course</span>`
          }
        </div>

        <span class="text-xs font-bold uppercase tracking-wider text-[#4b5563]">
          Activity ${idx + 1} of ${COURSE_MANIFEST.length}
        </span>

        <div>
          ${
            nextItem
              ? `<a href="${nextItem.file}" class="btn-primary">Next: ${nextItem.title} →</a>`
              : `<a href="../index.html" class="btn-primary">Finish &amp; Course Outline ✓</a>`
          }
        </div>
      </nav>
    `
        : "";

    footer.innerHTML = `
      ${navHtml}
      <div class="site-copyright">
        &copy; 2026 Leon Hayes. All rights reserved. &bull;
        <a href="https://leonhayesdesign.com" target="_blank" rel="noopener noreferrer">leonhayesdesign.com</a>
      </div>
    `;

    shell.appendChild(footer);
  }

  // --- Wire Header Controls (Top-Nav Course Outline, Sound Toggle, Course XP Pill, Reset XP) ---
  function bindHeaderControls(onResetCallback, isHome) {
    const header = document.querySelector("header.card-panel");
    if (!isHome && header && !document.getElementById("top-outline-link")) {
      const topLeftGroup = header.querySelector(".top-nav-group") || header.firstElementChild;
      if (topLeftGroup) {
        const outlineLink = document.createElement("a");
        outlineLink.id = "top-outline-link";
        outlineLink.href = "../index.html";
        outlineLink.className = "btn-outline-nav";
        outlineLink.textContent = "← Course Outline";
        topLeftGroup.insertBefore(outlineLink, topLeftGroup.firstChild);
      }
    }

    const soundToggle = document.getElementById("sound-toggle");
    if (soundToggle) {
      soundToggle.setAttribute("aria-pressed", String(soundEnabled));
      soundToggle.textContent = soundEnabled ? "Sound: On" : "Sound: Off";

      const controlsParent = soundToggle.parentElement;
      if (controlsParent && !document.getElementById("course-xp-badge")) {
        const courseBadge = document.createElement("div");
        courseBadge.id = "course-xp-badge";
        courseBadge.className = "course-xp-pill";
        courseBadge.setAttribute("aria-label", "Cumulative College View Course XP and Rank");
        controlsParent.insertBefore(courseBadge, controlsParent.firstChild);

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "btn-sound text-xs";
        resetBtn.title = "Reset saved XP across all modules";
        resetBtn.textContent = "Reset XP";
        resetBtn.addEventListener("click", () => {
          resetAllCourseXP();
          playClick();
          if (typeof onResetCallback === "function") {
            onResetCallback();
          } else {
            window.location.reload();
          }
        });
        controlsParent.appendChild(resetBtn);
      }

      soundToggle.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        writeStorage(STORAGE_SOUND_KEY, soundEnabled);
        soundToggle.setAttribute("aria-pressed", String(soundEnabled));
        soundToggle.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
        if (soundEnabled) playClick();
        announce(soundEnabled ? "Sound enabled" : "Sound muted");
      });
    }

    renderCourseXPBadge();
  }

  // --- Number-Key Shortcuts (1, 2, 3, 4) ---
  function bindKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (["1", "2", "3", "4"].includes(e.key)) {
        const index = Number(e.key) - 1;
        const explicit = document.querySelector(`[data-key="${e.key}"]:not(:disabled)`);
        if (explicit) {
          e.preventDefault();
          explicit.click();
          return;
        }

        const candidates = Array.from(
          document.querySelectorAll(
            ".btn-choice:not(:disabled), .btn-option:not(:disabled), .btn-decision:not(:disabled), .btn-action:not(:disabled), .btn-toggle-blue:not(:disabled), .btn-toggle-red:not(:disabled)"
          )
        );
        if (candidates[index]) {
          e.preventDefault();
          candidates[index].click();
        }
      }
    });
  }

  // --- Public API ---
  window.BasketballCamp = {
    MANIFEST: COURSE_MANIFEST,
    init: function (options = {}) {
      const { activityId, maxXP, isHome = false, onReset } = options;
      bindHeaderControls(onReset, isHome);
      injectNavigationAndCopyright(activityId, isHome);
      bindKeyboardShortcuts();

      if (activityId && typeof maxXP === "number") {
        const saved = readStorage(STORAGE_XP_KEY, {});
        const existingEarned = saved[activityId] ? saved[activityId].earned : 0;
        setActivityXP(activityId, existingEarned, maxXP);
      }
    },
    setActivityXP,
    getCourseSummary,
    resetAllCourseXP,
    getGoal,
    setGoal,
    playClick,
    playChime,
    playCorrect,
    playWrong,
    playWhistle,
    playFanfare,
    shuffle,
    announce
  };
})();
