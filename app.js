(function () {
  "use strict";

  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const toPersian = (value) =>
    String(value).replace(/\d/g, (d) => persianDigits[Number(d)]);

  const toEnglishDigits = (value) =>
    String(value || "")
      .replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .trim();

  const formatTime = (sec) => {
    const safe = Math.max(0, Math.floor(sec || 0));
    const m = String(Math.floor(safe / 60)).padStart(2, "0");
    const s = String(safe % 60).padStart(2, "0");
    return `${toPersian(m)}:${toPersian(s)}`;
  };

  // تولید تصویر هنری پیش‌فرض (SVG) برای کاور آهنگ و عکس‌های نمونه
  function createArtworkDataUri(palette, label) {
    const [c1, c2, accent] = palette;
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}" />
            <stop offset="100%" stop-color="${c2}" />
          </linearGradient>
        </defs>
        <rect width="400" height="420" fill="url(#g)" />
        <circle cx="200" cy="175" r="78" fill="${accent}" opacity="0.22" />
        <circle cx="200" cy="175" r="52" fill="${accent}" opacity="0.32" />
        <path d="M200 206 C172 184 156 168 156 150 A22 22 0 0 1 200 144 A22 22 0 0 1 244 150 C244 168 228 184 200 206 Z"
              fill="${accent}" opacity="0.9" />
        <text x="200" y="318" text-anchor="middle" fill="#FAF4EB"
              font-family="Tahoma, sans-serif" font-size="22" opacity="0.88">${label}</text>
      </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  const SAMPLE_PALETTES = [
    ["#2b1b2e", "#5e2c3e", "#e5c384"],
    ["#1b2234", "#3d2d44", "#d48c94"],
    ["#2c221e", "#5b3a31", "#f4dca8"],
    ["#1e1828", "#48263b", "#e5c384"]
  ];

  // ---------- پس‌زمینه ستاره‌ای و گلبرگ‌های رز ----------
  function initStarfield() {
    const canvas = document.getElementById("starfield");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stars = [];
    let petals = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(90, Math.floor((canvas.width * canvas.height) / 16000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.4 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.004
      }));

      petals = reducedMotion
        ? []
        : Array.from({ length: 14 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: 5 + Math.random() * 5,
            vy: 0.25 + Math.random() * 0.35,
            vx: (Math.random() - 0.5) * 0.25,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.012,
            alpha: 0.14 + Math.random() * 0.14
          }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        if (!reducedMotion) s.phase += s.speed;
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(244, 220, 168, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of petals) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.01) * 0.18;
        p.rot += p.vRot;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(212, 140, 148, ${p.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
  }

  // ---------- شمارش معکوس تا روز عقد ----------
  function initCountdown() {
    const target = new Date(SITE_CONFIG.aghdDate).getTime();
    const elDays = document.getElementById("days");
    const elHours = document.getElementById("hours");
    const elMinutes = document.getElementById("minutes");
    const elSeconds = document.getElementById("seconds");

    const update = () => {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      elDays.textContent = toPersian(String(days).padStart(2, "0"));
      elHours.textContent = toPersian(String(hours).padStart(2, "0"));
      elMinutes.textContent = toPersian(String(minutes).padStart(2, "0"));
      elSeconds.textContent = toPersian(String(seconds).padStart(2, "0"));
    };

    update();
    setInterval(update, 1000);
  }

  // ---------- موتور پخش آهنگ (فایل واقعی + ملودی پیش‌نمایش با Web Audio) ----------
  function initPlayer() {
    const audio = document.getElementById("audio-element");
    const vinyl = document.getElementById("vinyl-disc");
    const turntableGlow = document.getElementById("turntable-glow");
    const tonearm = document.getElementById("tonearm");
    const visualizer = document.querySelector(".visualizer");
    const whisperEl = document.getElementById("player-whisper");
    const playPauseBtn = document.getElementById("play-pause-btn");
    const playIcon = document.getElementById("play-icon");
    const pauseIcon = document.getElementById("pause-icon");
    const muteBtn = document.getElementById("mute-btn");
    const volumeWaves = document.getElementById("volume-waves");
    const replayBtn = document.getElementById("replay-btn");
    const seekBar = document.getElementById("seek-bar");
    const currentTimeEl = document.getElementById("current-time");
    const totalTimeEl = document.getElementById("total-time");
    const modeBadge = document.getElementById("audio-mode-badge");
    const coverImg = document.getElementById("cover-img");

    document.getElementById("song-title").textContent = SITE_CONFIG.song.title;
    document.getElementById("song-artist").textContent = SITE_CONFIG.song.artist;

    const fallbackCover = createArtworkDataUri(["#251829", "#52283a", "#e5c384"], "آهنگِ ما");
    coverImg.src = SITE_CONFIG.song.coverSrc || fallbackCover;
    coverImg.onerror = () => {
      coverImg.src = fallbackCover;
    };

    let useSynthFallback = false;
    let isPlaying = false;
    let isMuted = false;

    // تنظیمات ملودی پیش‌نمایش (در صورت نبود فایل mp3)
    const SYNTH_DURATION = 48;
    const MELODY_NOTES = [
      261.63, 329.63, 392.0, 493.88, 392.0, 329.63,
      293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
      246.94, 293.66, 392.0, 493.88, 392.0, 293.66,
      220.0, 261.63, 329.63, 440.0, 329.63, 261.63
    ];
    let audioCtx = null;
    let masterGain = null;
    let synthTimer = null;
    let synthElapsed = 0;
    let noteIndex = 0;

    function setVisualPlayingState(playing) {
      isPlaying = playing;
      vinyl.classList.toggle("is-playing", playing);
      turntableGlow.classList.toggle("is-playing", playing);
      tonearm.classList.toggle("is-playing", playing);
      visualizer.classList.toggle("is-playing", playing);
      playIcon.hidden = playing;
      pauseIcon.hidden = !playing;
    }

    if (whisperEl && Array.isArray(SITE_CONFIG.whispers) && SITE_CONFIG.whispers.length) {
      let whisperIdx = 0;
      whisperEl.textContent = SITE_CONFIG.whispers[0];
      setInterval(() => {
        whisperEl.classList.add("is-fading");
        setTimeout(() => {
          whisperIdx = (whisperIdx + 1) % SITE_CONFIG.whispers.length;
          whisperEl.textContent = SITE_CONFIG.whispers[whisperIdx];
          whisperEl.classList.remove("is-fading");
        }, 450);
      }, 5500);
    }

    function playSoftNote(freq) {
      if (!audioCtx || !masterGain) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1.5);
    }

    function startSynth() {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = isMuted ? 0 : 0.7;
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      totalTimeEl.textContent = formatTime(SYNTH_DURATION);
      clearInterval(synthTimer);
      playSoftNote(MELODY_NOTES[noteIndex % MELODY_NOTES.length]);
      noteIndex++;

      synthTimer = setInterval(() => {
        synthElapsed = (synthElapsed + 0.65) % SYNTH_DURATION;
        currentTimeEl.textContent = formatTime(synthElapsed);
        seekBar.value = String((synthElapsed / SYNTH_DURATION) * 100);
        playSoftNote(MELODY_NOTES[noteIndex % MELODY_NOTES.length]);
        noteIndex++;
      }, 650);
    }

    function stopSynth() {
      clearInterval(synthTimer);
      synthTimer = null;
    }

    function enableSynthFallback() {
      useSynthFallback = true;
      modeBadge.hidden = false;
      totalTimeEl.textContent = formatTime(SYNTH_DURATION);
    }

    // تلاش برای بارگذاری فایل آهنگ واقعی
    if (SITE_CONFIG.song.audioSrc) {
      audio.src = SITE_CONFIG.song.audioSrc;
      audio.addEventListener("error", enableSynthFallback, { once: true });
      audio.addEventListener("loadedmetadata", () => {
        totalTimeEl.textContent = formatTime(audio.duration);
      });
      audio.addEventListener("timeupdate", () => {
        if (!audio.duration) return;
        currentTimeEl.textContent = formatTime(audio.currentTime);
        seekBar.value = String((audio.currentTime / audio.duration) * 100);
      });
      audio.addEventListener("ended", () => {
        setVisualPlayingState(false);
      });
    } else {
      enableSynthFallback();
    }

    function play() {
      if (useSynthFallback) {
        startSynth();
        setVisualPlayingState(true);
        return;
      }
      audio
        .play()
        .then(() => {
          setVisualPlayingState(true);
        })
        .catch(() => {
          enableSynthFallback();
          startSynth();
          setVisualPlayingState(true);
        });
    }

    function pause() {
      if (useSynthFallback) {
        stopSynth();
      } else {
        audio.pause();
      }
      setVisualPlayingState(false);
    }

    playPauseBtn.addEventListener("click", () => {
      if (isPlaying) pause();
      else play();
    });

    muteBtn.addEventListener("click", () => {
      isMuted = !isMuted;
      audio.muted = isMuted;
      if (masterGain && audioCtx) {
        masterGain.gain.setValueAtTime(isMuted ? 0 : 0.7, audioCtx.currentTime);
      }
      volumeWaves.style.opacity = isMuted ? "0.18" : "1";
    });

    replayBtn.addEventListener("click", () => {
      if (useSynthFallback) {
        synthElapsed = 0;
        noteIndex = 0;
        currentTimeEl.textContent = formatTime(0);
        seekBar.value = "0";
      } else {
        audio.currentTime = 0;
      }
      play();
    });

    seekBar.addEventListener("input", () => {
      const pct = Number(seekBar.value) / 100;
      if (useSynthFallback) {
        synthElapsed = pct * SYNTH_DURATION;
        currentTimeEl.textContent = formatTime(synthElapsed);
      } else if (audio.duration) {
        audio.currentTime = pct * audio.duration;
      }
    });

    return { play };
  }

  // ---------- گالری پولاروید و مودال ----------
  function initGallery() {
    const grid = document.getElementById("polaroid-grid");
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCaption = document.getElementById("lightbox-caption");
    const lbDate = document.getElementById("lightbox-date");
    const lbClose = document.getElementById("lightbox-close");

    SITE_CONFIG.photos.forEach((photo, idx) => {
      const palette = SAMPLE_PALETTES[idx % SAMPLE_PALETTES.length];
      const fallback = createArtworkDataUri(palette, `خاطره ${toPersian(idx + 1)}`);
      const src = photo.src || fallback;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "polaroid-card";
      btn.innerHTML = `
        <img class="polaroid-img" src="${src}" alt="${photo.caption}" loading="lazy" />
        <p class="polaroid-caption">${photo.caption}</p>
        <span class="polaroid-date">${photo.date}</span>
      `;

      const img = btn.querySelector("img");
      img.onerror = () => {
        img.src = fallback;
      };

      btn.addEventListener("click", () => {
        lbImg.src = img.src;
        lbImg.alt = photo.caption;
        lbCaption.textContent = photo.caption;
        lbDate.textContent = photo.date;
        lightbox.hidden = false;
      });

      grid.appendChild(btn);
    });

    const closeLightbox = () => {
      lightbox.hidden = true;
    };

    lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
    });
  }

  // ---------- نامه عاشقانه با افکت تایپ تدریجی ----------
  function initLetter() {
    const frame = document.querySelector(".letter-frame");
    const greetingEl = document.getElementById("letter-greeting");
    const body = document.getElementById("letter-body");
    const footerEl = document.querySelector(".letter-footer");
    const signatureEl = document.getElementById("letter-signature");
    if (!frame || !greetingEl || !body || !footerEl || !signatureEl) return;

    signatureEl.textContent = SITE_CONFIG.letter.signature;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      greetingEl.textContent = SITE_CONFIG.letter.greeting;
      SITE_CONFIG.letter.paragraphs.forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        p.classList.add("is-visible");
        if (text.includes("بودنت برای من قشنگه")) p.classList.add("letter-highlight");
        body.appendChild(p);
      });
      footerEl.classList.add("is-visible");
      return;
    }

    let started = false;
    let skipAll = false;

    const cursor = document.createElement("span");
    cursor.className = "typing-cursor";
    cursor.setAttribute("aria-hidden", "true");

    const typeInto = (el, text, speedMs) =>
      new Promise((resolve) => {
        let i = 0;
        el.textContent = "";
        el.appendChild(cursor);

        const step = () => {
          if (skipAll) {
            el.textContent = text;
            resolve();
            return;
          }
          if (i < text.length) {
            cursor.before(text[i]);
            i++;
            setTimeout(step, speedMs);
          } else {
            resolve();
          }
        };
        step();
      });

    const startTyping = async () => {
      if (started) return;
      started = true;

      await typeInto(greetingEl, SITE_CONFIG.letter.greeting, 32);

      for (const text of SITE_CONFIG.letter.paragraphs) {
        const p = document.createElement("p");
        p.classList.add("is-visible");
        if (text.includes("بودنت برای من قشنگه")) {
          p.classList.add("letter-highlight");
        }
        body.appendChild(p);

        if (skipAll) {
          p.textContent = text;
        } else {
          await new Promise((r) => setTimeout(r, 150));
          await typeInto(p, text, 20);
        }
      }

      cursor.remove();
      footerEl.classList.add("is-visible");
    };

    // با کلیک روی نامه در حین تایپ، کل متن بلافاصله کامل می‌شود
    frame.addEventListener("click", () => {
      if (started) skipAll = true;
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer.disconnect();
            startTyping();
          }
        },
        { threshold: 0.08 }
      );
      observer.observe(frame);
    } else {
      startTyping();
    }
  }

  // ---------- خط زمانی عشق ----------
  function initTimeline() {
    const list = document.getElementById("timeline-list");
    if (!list || !Array.isArray(SITE_CONFIG.timeline)) return;

    SITE_CONFIG.timeline.forEach((item) => {
      const el = document.createElement("div");
      el.className = "timeline-item";
      el.innerHTML = `
        <span class="timeline-date">${item.date}</span>
        <h3 class="timeline-title">${item.title}</h3>
        <p class="timeline-note">${item.note}</p>
      `;
      list.appendChild(el);
    });
  }

  // ---------- شیشه دلیل‌های عشق ----------
  function initLoveJar() {
    const textEl = document.getElementById("love-reason-text");
    const countEl = document.getElementById("love-reason-count");
    const btn = document.getElementById("next-reason-btn");
    const reasons = SITE_CONFIG.loveReasons;
    if (!textEl || !btn || !Array.isArray(reasons) || !reasons.length) return;

    let idx = 0;
    const render = () => {
      textEl.textContent = `«${reasons[idx]}»`;
      if (countEl) {
        countEl.textContent = `دلیل ${toPersian(idx + 1)} از ${toPersian(reasons.length)}`;
      }
    };
    render();

    btn.addEventListener("click", () => {
      textEl.classList.add("is-fading");
      setTimeout(() => {
        idx = (idx + 1) % reasons.length;
        render();
        textEl.classList.remove("is-fading");
      }, 260);
    });
  }

  // ---------- نوار پیشرفت خواندن و حالت نور شمع ----------
  function initMoodAndProgress() {
    const progressEl = document.getElementById("reading-progress");
    const moodBtn = document.getElementById("mood-toggle");

    if (progressEl) {
      window.addEventListener(
        "scroll",
        () => {
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
          progressEl.style.width = `${pct}%`;
        },
        { passive: true }
      );
    }

    if (moodBtn) {
      moodBtn.addEventListener("click", () => {
        const active = document.body.classList.toggle("is-candlelight");
        moodBtn.querySelector(".mood-label").textContent = active ? "شبِ ستاره‌ای" : "نور شمع";
      });
    }
  }

  // ---------- ذخیره تاریخ ۱ بهمن در تقویم (.ics) ----------
  function initCalendarButton() {
    const btn = document.getElementById("save-calendar-btn");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Fatemeh Gift//FA",
        "BEGIN:VEVENT",
        "UID:aghd-fatemeh-1405@gift",
        "DTSTAMP:20261208T120000Z",
        "DTSTART;VALUE=DATE:20270121",
        "DTEND;VALUE=DATE:20270122",
        "SUMMARY:روز عقد ما — فاطمه جان ❤️",
        "DESCRIPTION:شروع همیشگیِ ما — ۱ بهمن ۱۴۰۵",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "aghd-1-bahman.ics";
      a.click();
      URL.revokeObjectURL(url);
      btn.textContent = "در تقویم ذخیره شد ✓";
    });
  }

  // ---------- باکس حرف‌های نگفته‌ی فاطمه ----------
  function initSecretBox() {
    const input = document.getElementById("secret-input");
    const sendBtn = document.getElementById("secret-send-btn");
    const copyBtn = document.getElementById("secret-copy-btn");
    const statusEl = document.getElementById("secret-status");
    if (!input || !sendBtn || !copyBtn || !statusEl) return;

    const STORAGE_KEY = "fatemeh_secret_note";
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) input.value = saved;
    } catch (_) {}

    const showStatus = (msg) => {
      statusEl.textContent = msg;
      statusEl.hidden = false;
    };

    sendBtn.addEventListener("click", async (e) => {
      const text = input.value.trim();
      if (!text) {
        showStatus("اول چند کلمه از دلت برام بنویس…");
        input.focus();
        return;
      }

      try {
        localStorage.setItem(STORAGE_KEY, text);
      } catch (_) {}

      const rect = e.currentTarget.getBoundingClientRect();
      const tg = SITE_CONFIG.telegram;

      if (tg && tg.botToken && tg.chatId) {
        const originalText = sendBtn.textContent;
        sendBtn.disabled = true;
        sendBtn.textContent = "در حال ارسال…";

        try {
          const res = await fetch(`https://api.telegram.org/bot${tg.botToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: tg.chatId,
              text: `💌 پیام جدید از ${SITE_CONFIG.recipientName}:\n\n${text}`
            })
          });

          if (res.ok) {
            spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
            showStatus("پیامت مستقیم به قلبِ من رسید ❤️");
            sendBtn.disabled = false;
            sendBtn.textContent = originalText;
            return;
          }
        } catch (_) {
          // در صورت خطای شبکه به حالت اشتراک‌گذاری برمی‌گردد
        }

        sendBtn.disabled = false;
        sendBtn.textContent = originalText;
      }

      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);

      if (navigator.share) {
        try {
          await navigator.share({
            title: "حرف‌های فاطمه برای تو ❤️",
            text
          });
          showStatus("پیامت ارسال و ذخیره شد ❤️");
          return;
        } catch (_) {
          // اگر کاربر پنجره اشتراک‌گذاری را بست، متن همچنان ذخیره شده است
        }
      }

      showStatus("حرفت ذخیره شد ❤️ می‌توانی با دکمه «کپی متن» همین الان برایم بفرستی.");
    });

    copyBtn.addEventListener("click", async () => {
      const text = input.value.trim();
      if (!text) {
        showStatus("متنی برای کپی کردن نیست…");
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        showStatus("کپی شد ✓ حالا می‌تونی توی واتساپ یا تلگرام برام بفرستی ❤️");
      } catch (_) {
        input.select();
        showStatus("متن انتخاب شد؛ دستی کپی کن و برام بفرست ❤️");
      }
    });
  }

  // ---------- ذرات جشن پایانی ----------
  function spawnSparkles(originX, originY) {
    const colors = ["#e5c384", "#f4dca8", "#d48c94", "#faf4eb"];
    for (let i = 0; i < 28; i++) {
      const el = document.createElement("span");
      el.className = "sparkle-particle";
      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 160;
      el.style.left = `${originX}px`;
      el.style.top = `${originY}px`;
      el.style.background = colors[i % colors.length];
      el.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      el.style.setProperty("--dy", `${Math.sin(angle) * distance - 50}px`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1850);
    }
  }

  // ---------- راه‌اندازی ----------
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("recipient-name").textContent = SITE_CONFIG.recipientName;
    document.getElementById("envelope-title").textContent = SITE_CONFIG.envelopeTitle;
    document.getElementById("envelope-btn-text").textContent = SITE_CONFIG.envelopeButton;
    document.getElementById("countdown-heading").textContent = SITE_CONFIG.countdownHeading;

    initStarfield();
    initCountdown();
    const player = initPlayer();
    initGallery();
    initTimeline();
    initLoveJar();
    initLetter();
    initSecretBox();
    initMoodAndProgress();
    initCalendarButton();

    const curtain = document.getElementById("curtain");
    const curtainForm = document.getElementById("curtain-form");
    const passcodeInput = document.getElementById("passcode-input");
    const passcodeHint = document.getElementById("passcode-hint");
    const passcodeError = document.getElementById("passcode-error");
    const mainContent = document.getElementById("main-content");

    const normalizeCode = (val) =>
      toEnglishDigits(val)
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .trim();

    if (passcodeHint && SITE_CONFIG.passcodeHint) {
      passcodeHint.textContent = SITE_CONFIG.passcodeHint;
    }

    if (curtainForm) {
      curtainForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const expected = normalizeCode(SITE_CONFIG.passcode || "");
        const entered = normalizeCode(passcodeInput ? passcodeInput.value : "");

        if (expected && entered !== expected) {
          if (passcodeError) passcodeError.hidden = false;
          if (passcodeInput) {
            passcodeInput.classList.remove("is-shake");
            void passcodeInput.offsetWidth;
            passcodeInput.classList.add("is-shake");
            passcodeInput.focus();
          }
          return;
        }

        if (passcodeError) passcodeError.hidden = true;
        curtain.classList.add("is-open");
        mainContent.hidden = false;
        player.play();
        setTimeout(() => {
          curtain.style.display = "none";
        }, 950);
      });
    }

    const celebrateBtn = document.getElementById("celebrate-btn");
    const surpriseMsg = document.getElementById("surprise-message");
    if (SITE_CONFIG.finalSurprise) {
      celebrateBtn.textContent = SITE_CONFIG.finalSurprise.buttonText;
    }

    celebrateBtn.addEventListener("click", (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (SITE_CONFIG.finalSurprise && surpriseMsg) {
        surpriseMsg.textContent = SITE_CONFIG.finalSurprise.message;
        surpriseMsg.hidden = false;
      }
      celebrateBtn.textContent = "تا همیشه در یادها ❤️";
    });
  });
})();

