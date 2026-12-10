(() => {
  const eventDate = new Date('2026-12-28T12:00:00+05:30');
  const audio = document.getElementById('backgroundMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  const audioHint = document.getElementById('audioHint');
  const petalLayer = document.getElementById('petalLayer');
  const sparkleLayer = document.getElementById('sparkleLayer');
  let audioAttempted = false;
  let firstGestureHandled = false;
  let scratchRevealed = false;
  const envelopeScreen = document.getElementById('envelopeScreen');
  const openEnvelopeButton = document.getElementById('openEnvelope');
  let envelopeOpened = false;
  let gateScrollY = 0;
  let touchStartY = 0;

  // Envelope opening: this real tap also starts audio within the browser's gesture allowance.
  const burstEnvelopeParticles = () => {
    const layer = document.getElementById('envelopeParticles');
    if (!layer) return;
    for (let i = 0; i < 22; i++) {
      const particle = document.createElement('span');
      particle.style.setProperty('--x', `${35 + Math.random() * 30}%`);
      particle.style.setProperty('--y', `${42 + Math.random() * 18}%`);
      particle.style.setProperty('--drift', `${-100 + Math.random() * 200}px`);
      layer.appendChild(particle);
      window.setTimeout(() => particle.remove(), 1900);
    }
  };
  const openInvitation = () => {
    if (envelopeOpened) return;
    envelopeOpened = true;
    startMusic();
    envelopeScreen.classList.add('is-opening');
    burstEnvelopeParticles();
    window.setTimeout(() => {
      envelopeScreen.classList.add('is-gone');
      document.body.classList.remove('envelope-locked');
      envelopeScreen.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => envelopeScreen.remove(), 1100);
    }, 1450);
  };
  document.body.classList.add('envelope-locked');
  openEnvelopeButton.addEventListener('click', openInvitation);

  // Countdown
  const updateCountdown = () => {
    const diff = Math.max(0, eventDate.getTime() - Date.now());
    const values = {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000)
    };
    Object.entries(values).forEach(([key, value]) => {
      const el = document.getElementById(key);
      if (el) el.textContent = String(value).padStart(2, '0');
    });
  };
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Rose-petal entrance shower, then a gentle ongoing drift.
  const makePetal = (grand = false) => {
    const petal = document.createElement('span');
    const variant = Math.random();
    petal.className = 'petal' + (variant > .78 ? ' white' : variant < .2 ? ' deep' : '');
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty('--duration', `${grand ? 5 + Math.random() * 4 : 9 + Math.random() * 7}s`);
    petal.style.setProperty('--delay', `${grand ? Math.random() * 1.8 : Math.random() * 2}s`);
    petal.style.setProperty('--drift', `${-65 + Math.random() * 130}px`);
    petal.style.transform = `scale(${.65 + Math.random() * .8})`;
    petalLayer.appendChild(petal);
    window.setTimeout(() => petal.remove(), grand ? 11000 : 18000);
  };
  const makeSparkle = () => {
    const star = document.createElement('span');
    star.className = 'sparkle';
    star.textContent = Math.random() > .5 ? '✦' : '✧';
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.setProperty('--duration', `${1.8 + Math.random() * 2.2}s`);
    star.style.setProperty('--delay', `${Math.random() * 2}s`);
    star.style.setProperty('--size', `${8 + Math.random() * 10}px`);
    sparkleLayer.appendChild(star);
    window.setTimeout(() => star.remove(), 6000);
  };
  for (let i = 0; i < 11; i++) makePetal(true);
  for (let i = 0; i < 4; i++) makeSparkle();
  window.setInterval(() => makePetal(false), 3200);
  window.setInterval(makeSparkle, 2400);

  // Attempt autoplay immediately. If the browser blocks it, the first natural
  // tap anywhere outside the floating music control starts playback.
  const syncMusicButton = () => {
    const playing = !audio.paused;
    musicLabel.textContent = playing ? 'Pause music' : 'Play music';
    musicToggle.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
  };
  const showAudioHint = (message) => {
    audioHint.textContent = message;
    audioHint.classList.add('show');
  };
  const startMusic = async () => {
    if (!audio || !audio.querySelector('source')?.getAttribute('src')) {
      showAudioHint('Add your file: assets/piano.mp3');
      return false;
    }
    try {
      await audio.play();
      syncMusicButton();
      audioHint.classList.remove('show');
      return true;
    } catch (err) {
      syncMusicButton();
      if (err && err.name === 'NotAllowedError') {
        showAudioHint('Tap anywhere to start music');
      } else {
        showAudioHint('Check that assets/piano.mp3 is uploaded');
      }
      return false;
    }
  };
  const attemptAutoplay = () => {
    if (audioAttempted) return;
    audioAttempted = true;
    startMusic();
  };
  // Try as soon as the page is parsed, then again on load if needed.
  attemptAutoplay();
  window.addEventListener('load', attemptAutoplay, { once: true });
  musicToggle.addEventListener('click', async () => {
    if (audio.paused) {
      await startMusic();
    } else {
      audio.pause();
      syncMusicButton();
    }
  });
  audio.addEventListener('play', syncMusicButton);
  audio.addEventListener('pause', syncMusicButton);
  audio.addEventListener('error', () => {
    musicLabel.textContent = 'Add piano music';
    musicToggle.setAttribute('aria-label', 'Upload assets/piano.mp3 to enable music');
    showAudioHint('Upload your MP3 as assets/piano.mp3');
  });

  // A small, soft synthesized chime. Scratch interaction is a user gesture,
  // so modern browsers permit the sound when the reveal is triggered.
  const playRevealChime = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    [659.25, 783.99, 987.77].forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + index * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.11, now + index * 0.11 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.11 + 0.65);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now + index * 0.11);
      oscillator.stop(now + index * 0.11 + 0.7);
    });
    window.setTimeout(() => ctx.close(), 1400);
  };

  // Save-the-date .ics download.
  document.getElementById('saveDate').addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Shahbaz and Shabana//Engagement//EN',
      'BEGIN:VEVENT','UID:shahbaz-shabana-engagement-20261228@example.invalid',
      'DTSTAMP:20261208T000000Z','DTSTART;TZID=Asia/Kolkata:20261228T120000',
      'SUMMARY:Engagement Ceremony of Shahbaz & Shabana',
      'LOCATION:Golden Wedding Palace, Bhuli, Dhanbad, Jharkhand, India',
      'DESCRIPTION:With the blessings of Almighty Allah, join us to celebrate the engagement of Shahbaz & Shabana.',
      'END:VEVENT','END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Shahbaz-and-Shabana-Engagement.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    document.getElementById('calendarNote').textContent = 'Your calendar event is ready to add.';
  });

  // Scratch card.
  const canvas = document.getElementById('scratchCanvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const wrap = canvas.parentElement;
  let drawing = false;
  const paintScratch = () => {
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, '#d8bd8d');
    gradient.addColorStop(.48, '#f0dfbd');
    gradient.addColorStop(1, '#c9a66f');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    for (let x = -rect.height; x < rect.width; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + rect.height, rect.height); ctx.lineTo(x + rect.height + 5, rect.height); ctx.lineTo(x + 5, 0); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#642f42';
    ctx.textAlign = 'center';
    ctx.font = '600 14px Manrope, sans-serif';
    ctx.fillText('A SPECIAL DATE', rect.width / 2, rect.height / 2 - 5);
    ctx.font = '12px Manrope, sans-serif';
    ctx.fillText('SCRATCH HERE', rect.width / 2, rect.height / 2 + 17);
    ctx.globalCompositeOperation = 'destination-out';
  };
  paintScratch();
  window.addEventListener('resize', () => { if (!scratchRevealed) paintScratch(); });
  const getPoint = (event) => {
    const rect = canvas.getBoundingClientRect();
    const point = event.touches ? event.touches[0] : event;
    return { x: point.clientX - rect.left, y: point.clientY - rect.top };
  };
  const scratchAt = (event) => {
    if (!drawing || scratchRevealed) return;
    if (event.cancelable) event.preventDefault();
    const p = getPoint(event);
    ctx.beginPath(); ctx.arc(p.x, p.y, 23, 0, Math.PI * 2); ctx.fill();
    checkScratchProgress();
  };
  const checkScratchProgress = () => {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    const total = data.length / 4;
    for (let i = 3; i < data.length; i += 4 * 16) if (data[i] === 0) clear++;
    if (clear / (total / 16) > .38) revealScratch();
  };
  // Hold the page with the scratch card centred in view until the date is revealed.
  const calculateGatePosition = () => {
    const rect = wrap.getBoundingClientRect();
    const absoluteTop = window.scrollY + rect.top;
    gateScrollY = Math.max(0, absoluteTop - Math.max(12, (window.innerHeight - rect.height) / 2));
  };
  const lockAtScratch = () => {
    if (scratchRevealed) return;
    calculateGatePosition();
    document.body.classList.add('scratch-locked');
    if (window.scrollY > gateScrollY) window.scrollTo(0, gateScrollY);
  };
  const stopDownwardScroll = (event) => {
    if (scratchRevealed || !document.body.classList.contains('scratch-locked')) return;
    if (event.deltaY > 0 && window.scrollY >= gateScrollY - 2) {
      event.preventDefault();
      window.scrollTo(0, gateScrollY);
    }
  };
  window.addEventListener('wheel', stopDownwardScroll, { passive: false });
  window.addEventListener('touchstart', (event) => { touchStartY = event.touches[0]?.clientY ?? 0; }, { passive: true });
  window.addEventListener('touchmove', (event) => {
    if (scratchRevealed || !document.body.classList.contains('scratch-locked')) return;
    const currentY = event.touches[0]?.clientY ?? touchStartY;
    const movingDownPage = currentY < touchStartY;
    if (movingDownPage && window.scrollY >= gateScrollY - 2) {
      event.preventDefault();
      window.scrollTo(0, gateScrollY);
    }
  }, { passive: false });
  window.addEventListener('keydown', (event) => {
    if (scratchRevealed || !document.body.classList.contains('scratch-locked')) return;
    if (['ArrowDown','PageDown',' '].includes(event.key) && window.scrollY >= gateScrollY - 2) event.preventDefault();
  });
  const gateObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !scratchRevealed) {
        calculateGatePosition();
        if (window.scrollY >= gateScrollY - 4) lockAtScratch();
      }
    });
  }, { threshold: 0.12 });
  gateObserver.observe(document.querySelector('.surprise-section'));
  calculateGatePosition();
  window.addEventListener('scroll', () => {
    if (scratchRevealed || document.body.classList.contains('scratch-locked')) return;
    if (window.scrollY >= gateScrollY - 2) {
      document.body.classList.add('scratch-locked');
      window.scrollTo(0, gateScrollY);
    }
  }, { passive: true });
  window.addEventListener('resize', () => { if (!scratchRevealed) calculateGatePosition(); });

  const revealScratch = () => {
    if (scratchRevealed) return;
    scratchRevealed = true;
    document.body.classList.remove('scratch-locked');
    gateObserver.disconnect();
    canvas.style.transition = 'opacity .8s ease';
    canvas.style.opacity = '0';
    window.setTimeout(() => { canvas.style.display = 'none'; }, 850);
    playRevealChime();
    for (let i = 0; i < 3; i++) makePetal(true);
    for (let i = 0; i < 3; i++) makeSparkle();
  };
  canvas.addEventListener('pointerdown', (e) => { drawing = true; canvas.setPointerCapture?.(e.pointerId); scratchAt(e); });
  canvas.addEventListener('pointermove', scratchAt);
  window.addEventListener('pointerup', () => { drawing = false; });
  document.getElementById('resetScratch').addEventListener('click', () => {
    scratchRevealed = false;
    calculateGatePosition();
    if (window.scrollY >= gateScrollY - 4) document.body.classList.add('scratch-locked');
    canvas.style.display = 'block'; canvas.style.opacity = '1'; canvas.style.transition = '';
    paintScratch();
  });

  // Scroll reveals.
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => observer.observe(el));
  } else revealEls.forEach((el) => el.classList.add('visible'));
})();
