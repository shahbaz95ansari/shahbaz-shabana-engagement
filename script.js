(() => {
  const eventDate = new Date('2026-12-28T12:00:00+05:30');
  const intro = document.getElementById('intro');
  const content = document.getElementById('invitationContent');
  const openButton = document.getElementById('openInvitation');
  const audio = document.getElementById('backgroundMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  let opened = false;

  openButton.addEventListener('click', async () => {
    if (opened) return;
    opened = true;
    intro.classList.add('is-opening');
    window.setTimeout(() => {
      intro.hidden = true;
      content.hidden = false;
      musicToggle.hidden = false;
      content.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 450);
    try {
      await audio.play();
      musicLabel.textContent = 'Pause music';
      musicToggle.setAttribute('aria-label', 'Pause background music');
    } catch (error) {
      musicLabel.textContent = 'Play music';
      musicToggle.setAttribute('aria-label', 'Play background music');
    }
  });

  musicToggle.addEventListener('click', async () => {
    if (audio.paused) {
      try {
        await audio.play();
        musicLabel.textContent = 'Pause music';
        musicToggle.setAttribute('aria-label', 'Pause background music');
      } catch (error) {
        musicLabel.textContent = 'Music unavailable';
      }
    } else {
      audio.pause();
      musicLabel.textContent = 'Play music';
      musicToggle.setAttribute('aria-label', 'Play background music');
    }
  });

  function updateCountdown() {
    const remaining = eventDate.getTime() - Date.now();
    const values = remaining <= 0
      ? [0, 0, 0, 0]
      : [Math.floor(remaining / 86400000), Math.floor((remaining % 86400000) / 3600000), Math.floor((remaining % 3600000) / 60000), Math.floor((remaining % 60000) / 1000)];
    ['days', 'hours', 'minutes', 'seconds'].forEach((id, index) => {
      document.getElementById(id).textContent = String(values[index]).padStart(2, '0');
    });
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  document.getElementById('saveDate').addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Shahbaz and Shabana//Engagement Invitation//EN',
      'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:shahbaz-shabana-engagement-20261228',
      'DTSTAMP:20260101T000000Z', 'DTSTART;TZID=Asia/Kolkata:20261228T120000',
      'SUMMARY:Engagement Ceremony of Shahbaz & Shabana',
      'LOCATION:Golden Wedding Palace, Bhuli, Dhanbad, Jharkhand, India',
      'DESCRIPTION:We look forward to celebrating this special day with you.',
      'END:VEVENT', 'END:VCALENDAR'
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
    document.getElementById('calendarNote').textContent = 'Calendar event downloaded. Open it to add the engagement to your calendar.';
  });

  // Scratch-card canvas: mouse, touch and stylus are supported.
  const canvas = document.getElementById('scratchCanvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let drawing = false;
  let cleared = false;
  function paintScratchSurface() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, '#c9ad79');
    gradient.addColorStop(.5, '#a8874e');
    gradient.addColorStop(1, '#d5bd91');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = 'rgba(255,250,239,.58)';
    ctx.lineWidth = 1;
    ctx.strokeRect(12, 12, rect.width - 24, rect.height - 24);
    ctx.fillStyle = '#fff9ed';
    ctx.textAlign = 'center';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('✧', rect.width / 2, rect.height / 2 - 19);
    ctx.font = '600 10px Arial, sans-serif';
    ctx.letterSpacing = '2px';
    ctx.fillText('SCRATCH TO REVEAL', rect.width / 2, rect.height / 2 + 10);
    ctx.font = '19px Georgia, serif';
    ctx.fillText('❧', rect.width / 2, rect.height / 2 + 39);
    ctx.globalCompositeOperation = 'destination-out';
    cleared = false;
    canvas.classList.remove('cleared');
  }
  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  function scratch(event) {
    if (!drawing || cleared) return;
    const point = pointFromEvent(event);
    ctx.beginPath();
    ctx.arc(point.x, point.y, 22, 0, Math.PI * 2);
    ctx.fill();
    checkScratchProgress();
  }
  function checkScratchProgress() {
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    const total = pixels.length / 4;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 80) transparent++;
    if (transparent / total > .42) {
      cleared = true;
      canvas.classList.add('cleared');
    }
  }
  canvas.addEventListener('pointerdown', event => {
    if (cleared) return;
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    scratch(event);
  });
  canvas.addEventListener('pointermove', scratch);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => canvas.addEventListener(type, () => { drawing = false; }));
  document.getElementById('resetScratch').addEventListener('click', paintScratchSurface);
  if ('ResizeObserver' in window) new ResizeObserver(paintScratchSurface).observe(canvas.parentElement);
  else window.addEventListener('resize', paintScratchSurface);
  paintScratchSurface();
})();
