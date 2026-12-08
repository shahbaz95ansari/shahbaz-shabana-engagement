(() => {
  const eventDate = new Date('2026-12-28T12:00:00+05:30');
  const audio = document.getElementById('backgroundMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  const audioHint = document.getElementById('audioHint');
  const petalLayer = document.getElementById('petalLayer');
  const sparkleLayer = document.getElementById('sparkleLayer');
  let audioAttempted = false;
  let scratchRevealed = false;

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
  for (let i = 0; i < 42; i++) makePetal(true);
  for (let i = 0; i < 16; i++) makeSparkle();
  window.setInterval(() => { for (let i = 0; i < 3; i++) makePetal(false); }, 1250);
  window.setInterval(makeSparkle, 650);

  // Attempt autoplay immediately. Browsers may require a user gesture.
  const syncMusicButton = () => {
    const playing = !audio.paused;
    musicLabel.textContent = playing ? 'Pause music' : 'Play music';
    musicToggle.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
  };
  const attemptAutoplay = async () => {
    if (audioAttempted) return;
    audioAttempted = true;
    try {
      await audio.play();
      syncMusicButton();
      audioHint.classList.remove('show');
    } catch (err) {
      syncMusicButton();
      audioHint.textContent = 'Tap Play music to listen';
      audioHint.classList.add('show');
    }
  };
  window.addEventListener('load', attemptAutoplay, { once: true });
  musicToggle.addEventListener('click', async () => {
    if (audio.paused) {
      try {
        await audio.play();
        audioHint.classList.remove('show');
      } catch (err) {
        audioHint.textContent = 'Add assets/piano.mp3 to enable music';
        audioHint.classList.add('show');
      }
    } else {
      audio.pause();
    }
    syncMusicButton();
  });
  audio.addEventListener('error', () => {
    musicLabel.textContent = 'Music unavailable';
    musicToggle.setAttribute('aria-label', 'Music file not added yet');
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
    ctx.fillStyle = '#785b39';
    ctx.textAlign = 'center';
    ctx.font = '600 12px Manrope, sans-serif';
    ctx.fillText('A LITTLE SURPRISE', rect.width / 2, rect.height / 2 - 5);
    ctx.font = '10px Manrope, sans-serif';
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
  const revealScratch = () => {
    if (scratchRevealed) return;
    scratchRevealed = true;
    canvas.style.transition = 'opacity .8s ease';
    canvas.style.opacity = '0';
    window.setTimeout(() => { canvas.style.display = 'none'; }, 850);
    playRevealChime();
    for (let i = 0; i < 18; i++) makePetal(true);
    for (let i = 0; i < 12; i++) makeSparkle();
  };
  canvas.addEventListener('pointerdown', (e) => { drawing = true; canvas.setPointerCapture?.(e.pointerId); scratchAt(e); });
  canvas.addEventListener('pointermove', scratchAt);
  window.addEventListener('pointerup', () => { drawing = false; });
  document.getElementById('resetScratch').addEventListener('click', () => {
    scratchRevealed = false;
    canvas.style.display = 'block'; canvas.style.opacity = '1'; canvas.style.transition = '';
    paintScratch();
  });

  // Scroll reveals.
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    revealEls.forEach((el) => observer.observe(el));
  } else revealEls.forEach((el) => el.classList.add('visible'));
})();
