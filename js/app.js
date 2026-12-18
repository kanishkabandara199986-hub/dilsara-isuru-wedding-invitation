/**
 * DILSARA & ISURU - FAIRYTALE DIGITAL WEDDING INVITATION
 * Interactive Logic & Application Controller
 */

import gsap from 'gsap';
import AOS from 'aos';

// =============================================================================
// EASY-TO-EDIT COUPLE CONFIGURATION
// Update phone numbers (international format without +) or RSVP email endpoint
// =============================================================================
const WEDDING_CONFIG = {
  coupleNames: 'Dilsara & Isuru',
  ceremonyIsoDate: '2027-01-14T10:40:00+05:30',
  venueAddress: "Earl's Regent Hotel (Regent Grand Ballroom), 40/1 Deveni Rajasinghe Mawatha, Kandy, Sri Lanka",
  dilsaraWhatsapp: '94750603533',
  isuruWhatsapp: '94754762307',
  rsvpEmail: 'ridmidilsara@gmail.com',
  rsvpEndpoint: 'https://formsubmit.co/ajax/ridmidilsara@gmail.com'
};

document.addEventListener('DOMContentLoaded', () => {
  // ---------------------------------------------------------------------------
  // 1. Initialize Animate On Scroll (AOS)
  // ---------------------------------------------------------------------------
  AOS.init({
    duration: 1000,
    once: true,
    offset: 40,
    easing: 'ease-out-cubic'
  });

  // ---------------------------------------------------------------------------
  // 2. Custom Fairy Sparkle Cursor (Desktop only)
  // ---------------------------------------------------------------------------
  const cursor = document.querySelector('.custom-cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const renderCursor = () => {
      cursorX += (mouseX - cursorX) * 0.25;
      cursorY += (mouseY - cursorY) * 0.25;
      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;
      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);
  }

  // ---------------------------------------------------------------------------
  // 3. Fairytale Preloader with GSAP Smooth Reveal
  // ---------------------------------------------------------------------------
  const progressBar = document.getElementById('progress-bar');
  const progressNumber = document.getElementById('progress-number');
  const loadingScreen = document.getElementById('loading-screen');
  const mainContent = document.getElementById('main-content');

  let loadProgress = 0;
  const loadSpeed = 55; // ms (gentle ~2.7s dreamy progress climb)
  window.__fairytaleLoaderActive = true;

  const loadingInterval = setInterval(() => {
    loadProgress += Math.floor(Math.random() * 3) + 1;

    if (loadProgress >= 100) {
      loadProgress = 100;
      clearInterval(loadingInterval);

      if (progressBar) progressBar.style.width = '100%';
      if (progressNumber) progressNumber.innerText = '100';

      setTimeout(() => {
        gsap.to(loadingScreen, {
          opacity: 0,
          duration: 1.3,
          ease: 'power2.inOut',
          onComplete: () => {
            if (loadingScreen) loadingScreen.style.display = 'none';
            gsap.to(mainContent, {
              autoAlpha: 1,
              duration: 1.2,
              ease: 'power2.out',
              onComplete: () => {
                AOS.refresh();
              }
            });
          }
        });
      }, 700);
    } else {
      if (progressBar) progressBar.style.width = `${loadProgress}%`;
      if (progressNumber) progressNumber.innerText = loadProgress;
    }
  }, loadSpeed);

  // ---------------------------------------------------------------------------
  // 4. Background Ambient Audio & Web Audio Harp-Like Harmonic Fallback
  // ---------------------------------------------------------------------------
  const musicToggle = document.getElementById('music-toggle');
  const musicIcon = document.getElementById('music-icon');
  const bgMusic = document.getElementById('bg-music');
  let isPlaying = false;
  let audioCtx = null;
  let ambientGain = null;

  const startAmbientSynth = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const baseFreq = 261.63; // C4 soft fairytale chord
      const freqs = [baseFreq, baseFreq * 1.25, baseFreq * 1.5]; // C-E-G triad

      ambientGain = audioCtx.createGain();
      ambientGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      ambientGain.gain.exponentialRampToValueAtTime(0.04, audioCtx.currentTime + 2);
      ambientGain.connect(audioCtx.destination);

      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, audioCtx.currentTime);

        const subGain = audioCtx.createGain();
        subGain.gain.value = 1 / (idx + 2);
        osc.connect(subGain);
        subGain.connect(ambientGain);
        osc.start();
      });
    } catch (err) {
      console.warn('Ambient synth unavailable:', err);
    }
  };

  const stopAmbientSynth = () => {
    if (ambientGain && audioCtx) {
      try {
        ambientGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1);
        setTimeout(() => {
          if (audioCtx && audioCtx.state !== 'closed') audioCtx.suspend();
        }, 1000);
      } catch (e) {
        // Safe catch
      }
    }
  };

  const playMusic = () => {
    if (bgMusic) {
      const playPromise = bgMusic.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (musicToggle) musicToggle.classList.add('playing');
            if (musicIcon) musicIcon.className = 'ti ti-volume';
            isPlaying = true;
          })
          .catch(() => {
            startAmbientSynth();
            if (musicToggle) musicToggle.classList.add('playing');
            if (musicIcon) musicIcon.className = 'ti ti-volume';
            isPlaying = true;
          });
      }
    } else {
      startAmbientSynth();
      if (musicToggle) musicToggle.classList.add('playing');
      if (musicIcon) musicIcon.className = 'ti ti-volume';
      isPlaying = true;
    }
  };

  const pauseMusic = () => {
    if (bgMusic) bgMusic.pause();
    stopAmbientSynth();
    if (musicToggle) musicToggle.classList.remove('playing');
    if (musicIcon) musicIcon.className = 'ti ti-volume-off';
    isPlaying = false;
  };

  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      if (isPlaying) {
        pauseMusic();
      } else {
        playMusic();
      }
    });
  }

  const tryAutoPlayOnInteraction = () => {
    if (!isPlaying) {
      playMusic();
    }
    document.removeEventListener('click', tryAutoPlayOnInteraction);
    document.removeEventListener('touchstart', tryAutoPlayOnInteraction);
  };
  document.addEventListener('click', tryAutoPlayOnInteraction, { once: true });
  document.addEventListener('touchstart', tryAutoPlayOnInteraction, { once: true });

  // ---------------------------------------------------------------------------
  // 5. Fairytale Blush Ripple Effect on Click / Tap
  // ---------------------------------------------------------------------------
  document.addEventListener('click', (e) => {
    if (
      e.target.closest('button') ||
      e.target.closest('a') ||
      e.target.closest('input') ||
      e.target.closest('textarea') ||
      e.target.closest('select') ||
      e.target.closest('iframe')
    ) {
      return;
    }

    const ripple = document.createElement('div');
    ripple.className = 'blush-ripple';
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);

    setTimeout(() => {
      ripple.remove();
    }, 1200);
  });

  // ---------------------------------------------------------------------------
  // 6. Real-time Countdown Timer (Target: 2027-01-14 10:40 AM UTC+05:30)
  // ---------------------------------------------------------------------------
  const weddingTimestamp = new Date(WEDDING_CONFIG.ceremonyIsoDate).getTime();

  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');

  const updateCountdown = () => {
    const now = new Date().getTime();
    const distance = weddingTimestamp - now;

    if (distance <= 0) {
      if (daysEl) daysEl.innerText = '00';
      if (hoursEl) hoursEl.innerText = '00';
      if (minsEl) minsEl.innerText = '00';
      if (secsEl) secsEl.innerText = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.innerText = days < 10 ? '0' + days : days;
    if (hoursEl) hoursEl.innerText = hours < 10 ? '0' + hours : hours;
    if (minsEl) minsEl.innerText = mins < 10 ? '0' + mins : mins;

    if (secsEl) {
      const prevVal = secsEl.innerText;
      const formattedSecs = secs < 10 ? '0' + secs : secs;
      if (prevVal !== String(formattedSecs)) {
        secsEl.innerText = formattedSecs;
        secsEl.classList.remove('cd-active-tick');
        void secsEl.offsetWidth;
        secsEl.classList.add('cd-active-tick');
      }
    }
  };

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ---------------------------------------------------------------------------
  // 7. Toast Notification Utility
  // ---------------------------------------------------------------------------
  const toastEl = document.getElementById('toast-notification');
  let toastTimeout;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.innerText = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3200);
  };

  // ---------------------------------------------------------------------------
  // 8. Download iCal (.ics) for Apple Calendar, Google Calendar & Outlook
  // ---------------------------------------------------------------------------
  const btnDownloadIcs = document.getElementById('btn-download-ics');
  if (btnDownloadIcs) {
    btnDownloadIcs.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Dilsara and Isuru Fairytale Wedding//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:dilsara-isuru-wedding-20270114@fairytale',
        'DTSTAMP:20261215T000000Z',
        'DTSTART:20270114T043000Z',
        'DTEND:20270114T103000Z',
        'SUMMARY:Wedding of Dilsara & Isuru',
        "DESCRIPTION:Join us for the Fairytale Wedding of Dilsara & Isuru.\\n\\nSchedule:\\n10:00 AM - Guest Arrival & Welcome\\n10:40 AM - Sacred Poruwa Ceremony\\n12:30 PM - Wedding Reception & Luncheon\\n03:30 PM - Going Away Ceremony\\n\\nVenue: Earl's Regent Hotel (Regent Grand Ballroom), Kandy",
        "LOCATION:Earl's Regent Hotel (Regent Grand Ballroom), 40/1 Deveni Rajasinghe Mawatha, Kandy, Sri Lanka",
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute('download', 'Dilsara-Isuru-Wedding.ics');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Calendar invite downloaded!');
    });
  }

  // ---------------------------------------------------------------------------
  // 9. Copy Venue Address to Clipboard
  // ---------------------------------------------------------------------------
  const btnCopyAddress = document.getElementById('btn-copy-address');
  if (btnCopyAddress) {
    btnCopyAddress.addEventListener('click', () => {
      const addressText = WEDDING_CONFIG.venueAddress;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addressText).then(() => {
          showToast("Earl's Regent address copied!");
        });
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = addressText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast("Earl's Regent address copied!");
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 10. RSVP Form Submission & WhatsApp Direct Routing
  // ---------------------------------------------------------------------------
  const submitRsvpBtn = document.getElementById('submit-rsvp-btn');
  const rsvpFormWrap = document.getElementById('rsvp-form-wrap');
  const rsvpSuccess = document.getElementById('rsvp-success');

  if (submitRsvpBtn) {
    submitRsvpBtn.addEventListener('click', async () => {
      const name = document.getElementById('rsvp-name').value.trim();
      const attending = document.getElementById('rsvp-attending').value;
      const guests = document.getElementById('rsvp-guests').value;
      const message = document.getElementById('rsvp-msg').value.trim();

      if (!name) {
        alert('Please enter your full name to confirm your RSVP.');
        document.getElementById('rsvp-name').focus();
        return;
      }

      submitRsvpBtn.innerHTML = '<i class="ti ti-loader-2 ti-spin"></i> Sending RSVP...';
      submitRsvpBtn.disabled = true;

      const guestCountDisplay = attending.toLowerCase().includes('unable')
        ? '0 (Unable to attend)'
        : guests;

      const payload = {
        _subject: `Wedding RSVP: ${name} (${attending})`,
        _template: 'table',
        _captcha: 'false',
        'Guest Name': name,
        'Attendance': attending,
        'Number of Guests': guestCountDisplay,
        'Wishes & Blessings': message || 'No message provided',
        'Wedding': "Dilsara & Isuru - January 14, 2027 (Earl's Regent Hotel, Kandy)"
      };

      try {
        const response = await fetch(WEDDING_CONFIG.rsvpEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const result = await response.json().catch(() => ({}));
        const isSuccess =
          response.ok &&
          (result.success === true || result.success === 'true' || result.ok === true);

        if (!isSuccess) {
          throw new Error(result.message || 'RSVP submission failed');
        }

        if (rsvpFormWrap) rsvpFormWrap.style.display = 'none';
        if (rsvpSuccess) {
          rsvpSuccess.style.display = 'block';
          rsvpSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        showToast('Thank you! Your RSVP has been sent.');
      } catch (err) {
        console.error('RSVP email error:', err);
        submitRsvpBtn.innerHTML = '<i class="ti ti-send" aria-hidden="true"></i> Confirm RSVP';
        submitRsvpBtn.disabled = false;
        showToast('Could not send RSVP right now. Please try again or use WhatsApp.');
      }
    });
  }

  const sendWhatsAppRSVP = (phone) => {
    const name = document.getElementById('rsvp-name') ? document.getElementById('rsvp-name').value.trim() : '';
    const guestName = name || 'Guest';
    const attending = document.getElementById('rsvp-attending') ? document.getElementById('rsvp-attending').value : 'Joyfully attending';
    const guests = document.getElementById('rsvp-guests') ? document.getElementById('rsvp-guests').value : '2';
    const message = document.getElementById('rsvp-msg') ? document.getElementById('rsvp-msg').value.trim() : '';

    const text = encodeURIComponent(
      `*Wedding RSVP - ${WEDDING_CONFIG.coupleNames}*\n` +
      `Name: ${guestName}\n` +
      `Attendance: ${attending}\n` +
      `Guests: ${guests}\n` +
      (message ? `Wishes: ${message}\n` : '') +
      `Looking forward to January 14, 2027 at Earl's Regent Hotel (Regent Grand Ballroom), Kandy!`
    );

    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  const rsvpWaDilsara = document.getElementById('rsvp-whatsapp-dilsara');
  const rsvpWaIsuru = document.getElementById('rsvp-whatsapp-isuru');

  if (rsvpWaDilsara) {
    rsvpWaDilsara.addEventListener('click', (e) => {
      e.preventDefault();
      sendWhatsAppRSVP(WEDDING_CONFIG.dilsaraWhatsapp);
    });
  }

  if (rsvpWaIsuru) {
    rsvpWaIsuru.addEventListener('click', (e) => {
      e.preventDefault();
      sendWhatsAppRSVP(WEDDING_CONFIG.isuruWhatsapp);
    });
  }

  // ---------------------------------------------------------------------------
  // 11. Couple Portrait Lightbox Modal
  // ---------------------------------------------------------------------------
  const portraitFrame = document.getElementById('couple-portrait-frame');
  const portraitModal = document.getElementById('portrait-modal');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');

  const openPortraitModal = () => {
    if (portraitModal) {
      portraitModal.classList.add('is-active');
      document.body.style.overflow = 'hidden';
    }
  };

  const closePortraitModal = () => {
    if (portraitModal) {
      portraitModal.classList.remove('is-active');
      document.body.style.overflow = '';
    }
  };

  if (portraitFrame) {
    portraitFrame.addEventListener('click', openPortraitModal);
    portraitFrame.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPortraitModal();
      }
    });
  }

  if (modalClose) modalClose.addEventListener('click', closePortraitModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closePortraitModal);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && portraitModal && portraitModal.classList.contains('is-active')) {
      closePortraitModal();
    }
  });

  // ---------------------------------------------------------------------------
  // 12. Fairytale Floating Rose Petals & Twinkling Fairy Dust Canvas
  // ---------------------------------------------------------------------------
  const petalsCanvas = document.getElementById('floating-petals-canvas');
  if (petalsCanvas) {
    const ctx = petalsCanvas.getContext('2d');
    let width = (petalsCanvas.width = window.innerWidth);
    let height = (petalsCanvas.height = window.innerHeight);

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        width = petalsCanvas.width = window.innerWidth;
        height = petalsCanvas.height = window.innerHeight;
      }, 100);
    });

    const isMobile = window.innerWidth < 600;
    const petalCount = isMobile ? 20 : 32;
    const sparkleCount = isMobile ? 14 : 24;
    const petals = [];
    const sparkles = [];

    // Fairytale Pink, Ivory & Pure White floral palettes
    const palettes = [
      { base: '#FFF7FA', mid: '#F6C7D7', edge: '#DE8FA8', shadow: 'rgba(222, 143, 168, 0.22)' },
      { base: '#FFFFFF', mid: '#FADCE6', edge: '#E6A3B8', shadow: 'rgba(230, 163, 184, 0.18)' },
      { base: '#FFFFFF', mid: '#FCF8F2', edge: '#EADBC8', shadow: 'rgba(212, 178, 140, 0.16)' },
      { base: '#FFFDFA', mid: '#F8E4EC', edge: '#D48DA3', shadow: 'rgba(212, 141, 163, 0.2)' }
    ];

    class FloatingPetal {
      constructor(isInitial = false) {
        this.reset(isInitial);
      }

      reset(isInitial = false) {
        this.x = Math.random() * width;
        this.y = isInitial ? Math.random() * height : -30 - Math.random() * 40;
        this.size = 13 + Math.random() * 13;
        this.widthRatio = 0.54 + Math.random() * 0.24;
        this.palette = palettes[Math.floor(Math.random() * palettes.length)];

        this.speedY = 0.55 + Math.random() * 1.05;
        this.swayAngle = Math.random() * Math.PI * 2;
        this.swaySpeed = 0.012 + Math.random() * 0.018;
        this.swayRadius = 0.6 + Math.random() * 1.1;

        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.018;

        this.flip = Math.random() * Math.PI * 2;
        this.flipSpeed = 0.018 + Math.random() * 0.03;

        this.opacity = 0.45 + Math.random() * 0.4;
      }

      update() {
        this.y += this.speedY;
        this.swayAngle += this.swaySpeed;
        this.x += Math.sin(this.swayAngle) * this.swayRadius;
        this.rotation += this.rotationSpeed;
        this.flip += this.flipSpeed;

        if (this.y > height + 40 || this.x < -40 || this.x > width + 40) {
          this.reset(false);
        }
      }

      draw(c) {
        c.save();
        c.translate(this.x, this.y);
        c.rotate(this.rotation);
        c.scale(Math.cos(this.flip), 1);

        const h = this.size;
        const w = this.size * this.widthRatio;

        c.beginPath();
        c.moveTo(0, -h / 2);
        c.bezierCurveTo(w, -h / 4, w, h / 3, 0, h / 2);
        c.bezierCurveTo(-w, h / 3, -w, -h / 4, 0, -h / 2);
        c.closePath();

        const grad = c.createLinearGradient(0, -h / 2, 0, h / 2);
        grad.addColorStop(0, this.palette.edge);
        grad.addColorStop(0.38, this.palette.mid);
        grad.addColorStop(1, this.palette.base);

        c.fillStyle = grad;
        c.globalAlpha = this.opacity;
        c.shadowColor = this.palette.shadow;
        c.shadowBlur = 5;
        c.fill();

        c.restore();
      }
    }

    class FairySparkle {
      constructor() {
        this.reset(true);
      }

      reset(isInitial = false) {
        this.x = Math.random() * width;
        this.y = isInitial ? Math.random() * height : height + 10;
        this.radius = 1.2 + Math.random() * 2.2;
        this.speedY = -(0.2 + Math.random() * 0.45);
        this.phase = Math.random() * Math.PI * 2;
        this.phaseSpeed = 0.03 + Math.random() * 0.04;
        this.color = Math.random() > 0.45 ? '#FFFFFF' : '#F3C6D6';
      }

      update() {
        this.y += this.speedY;
        this.phase += this.phaseSpeed;
        if (this.y < -15) this.reset(false);
      }

      draw(c) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.phase));
        c.save();
        c.translate(this.x, this.y);
        c.globalAlpha = alpha;
        c.fillStyle = this.color;
        c.shadowColor = 'rgba(236, 194, 208, 0.85)';
        c.shadowBlur = 8;

        // Delicate 4-point fairy star
        const r = this.radius * 2;
        c.beginPath();
        c.moveTo(0, -r);
        c.quadraticCurveTo(0, 0, r, 0);
        c.quadraticCurveTo(0, 0, 0, r);
        c.quadraticCurveTo(0, 0, -r, 0);
        c.quadraticCurveTo(0, 0, 0, -r);
        c.closePath();
        c.fill();
        c.restore();
      }
    }

    for (let i = 0; i < petalCount; i++) {
      petals.push(new FloatingPetal(true));
    }
    for (let i = 0; i < sparkleCount; i++) {
      sparkles.push(new FairySparkle());
    }

    const renderScene = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < sparkles.length; i++) {
        sparkles[i].update();
        sparkles[i].draw(ctx);
      }
      for (let i = 0; i < petals.length; i++) {
        petals[i].update();
        petals[i].draw(ctx);
      }
      requestAnimationFrame(renderScene);
    };

    renderScene();
  }
});
