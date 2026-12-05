/**
 * MindPulse - Interactive Interventions & Self-Care Companion Modules
 * Handles 4-7-8 Somatic Breathing, CBT Reframing, Digital Detox Timer with Web Audio API, and Warm Handoff
 */

const MindPulseInterventions = (function() {
  'use strict';

  // 1. 4-7-8 Somatic Breathing State
  let breathingInterval = null;
  let breathingActive = false;
  let breathPhase = 'inhale'; // inhale (4s), hold (7s), exhale (8s)
  let breathSecondsRemaining = 4;

  // 2. CBT Reframing Cases
  const CBT_CASES = [
    {
      trigger: "ความรู้สึกด้อยค่าตนเอง (Self-Doubt & Insecurity)",
      negative: '"คนอื่นก้าวหน้าไปไกลแล้ว มีความสุขและประสบความสำเร็จ ทำไมตัวเราถึงยังล้มเหลวและดีไม่พอสักที"',
      positive: '"ทุกคนมีจังหวะชีวิตและความท้าทายที่ต่างกัน การเปรียบเทียบไม่ได้วัดคุณค่าที่แท้จริง เรากำลังเติบโตและก้าวหน้าในเส้นทางของเราเองอย่างมีความหมาย"'
    },
    {
      trigger: "ความกังวลต่อการถูกปฏิเสธ (Approval Seeking & Rejection Fear)",
      negative: '"ถ้าคนอื่นไม่เอ่ยปากชมหรือยอมรับ แปลว่าเราไม่มีตัวตนและไร้ค่าในสายตาใคร"',
      positive: '"คุณค่าในตัวเรามาจากจิตใจและการกระทำของเราเอง การไม่ถูกยอมรับในบางสถานการณ์ไม่ได้ลดทอนความดีงามและความสามารถในตัวเรา"'
    },
    {
      trigger: "ภาวะสิ้นหวังจากความเครียดสะสม (Information Overload & Despair)",
      negative: '"รอบตัวมีแต่เรื่องตึงเครียดและปัญหาหนักหนา โลกนี้คงไม่มีอะไรดีขึ้นเลย อยู่ไปก็ไร้ความหวัง"',
      positive: '"ความเครียดสะสมมักทำให้เรามองเห็นแต่ความสิ้นหวัง แต่ในความเป็นจริงยังมีความหวังและสิ่งดีๆ ซ่อนอยู่ในชีวิตประจำวันเสมอ เราเลือกที่จะโฟกัสและดูแลจิตใจตนเองได้"'
    },
    {
      trigger: "ความวิตกกังวลก่อนนอนและภาวะนอนไม่หลับ (Rest & Sleep Anxiety)",
      negative: '"คืนนี้นอนไม่หลับและคิดวนซ้ำ พรุ่งนี้ต้องรับมือกับงานไม่ไหวแน่ๆ ยิ่งเครียดก็ยิ่งนอนไม่หลับ"',
      positive: '"การพักผ่อนทางจิตใจเริ่มต้นจากการปล่อยวางความคิด การนอนนิ่งๆ พักสายตาก็ช่วยให้ร่างกายได้ฟื้นฟู สูดหายใจลึกๆ ร่างกายและจิตใจจะค่อยๆ ปรับเข้าสู่ความสงบตามธรรมชาติ"'
    },
    {
      trigger: "การเผชิญความขัดแย้งและคำพูดทำร้ายจิตใจ (Interpersonal Conflict & Toxicity)",
      negative: '"คำพูดทำร้ายจิตใจและคำต่อว่าพวกนั้นคงเป็นความจริง ตัวเราคงมีข้อบกพร่องตามที่เขาพูด"',
      positive: '"คำพูดบั่นทอนจากผู้อื่นสะท้อนถึงอารมณ์และปัญหาของเขา ไม่ใช่ตัวตนของเรา เรามีสิทธิ์ปกป้องจิตใจตนเอง สร้างขอบเขตที่ปลอดภัย และเลือกเปิดรับเฉพาะสิ่งสร้างสรรค์"'
    }
  ];
  let currentCbtIndex = 0;

  // 3. Digital Detox Timer State
  let detoxInterval = null;
  let detoxSeconds = 25 * 60; // 25 minutes
  let detoxRunning = false;
  let audioCtx = null;
  let soundPlaying = false;
  let noiseNode = null;
  let gainNode = null;

  function init() {
    setupBreathingEvents();
    setupCbtEvents();
    setupDetoxEvents();
    setupHotlineEvents();
  }

  // --- 1. 4-7-8 Breathing Pacer ---
  function setupBreathingEvents() {
    const btnToggle = document.getElementById('btn-toggle-breathing');
    const btnReset = document.getElementById('btn-reset-breathing');
    if (!btnToggle || !btnReset) return;

    btnToggle.addEventListener('click', toggleBreathing);
    btnReset.addEventListener('click', resetBreathing);
  }

  function toggleBreathing() {
    const btn = document.getElementById('btn-toggle-breathing');
    if (!breathingActive) {
      breathingActive = true;
      btn.innerHTML = '<i class="fa-solid fa-pause"></i> <span>พักการฝึก</span>';
      btn.classList.replace('btn-primary', 'btn-outline');
      startBreathingCycle();
    } else {
      breathingActive = false;
      btn.innerHTML = '<i class="fa-solid fa-play"></i> <span>ทำต่อ</span>';
      btn.classList.replace('btn-outline', 'btn-primary');
      clearInterval(breathingInterval);
    }
  }

  function startBreathingCycle() {
    clearInterval(breathingInterval);
    const circle = document.getElementById('breathing-circle');
    const phaseLabel = document.getElementById('breathing-phase-text');
    const timerLabel = document.getElementById('breathing-timer-text');

    breathingInterval = setInterval(() => {
      breathSecondsRemaining--;

      if (breathSecondsRemaining <= 0) {
        if (breathPhase === 'inhale') {
          breathPhase = 'hold';
          breathSecondsRemaining = 7;
          circle.className = 'breathing-circle hold';
          phaseLabel.innerText = 'กลั้นลมหายใจ';
          playSoftChime(520);
        } else if (breathPhase === 'hold') {
          breathPhase = 'exhale';
          breathSecondsRemaining = 8;
          circle.className = 'breathing-circle exhale';
          phaseLabel.innerText = 'ค่อยๆ ผ่อนลมออก';
          playSoftChime(440);
        } else {
          breathPhase = 'inhale';
          breathSecondsRemaining = 4;
          circle.className = 'breathing-circle inhale';
          phaseLabel.innerText = 'สูดลมหายใจเข้า';
          playSoftChime(660);
        }
      }

      timerLabel.innerText = `${breathSecondsRemaining}s`;
    }, 1000);
  }

  function resetBreathing() {
    breathingActive = false;
    clearInterval(breathingInterval);
    breathPhase = 'inhale';
    breathSecondsRemaining = 4;

    const btn = document.getElementById('btn-toggle-breathing');
    const circle = document.getElementById('breathing-circle');
    const phaseLabel = document.getElementById('breathing-phase-text');
    const timerLabel = document.getElementById('breathing-timer-text');

    btn.innerHTML = '<i class="fa-solid fa-play"></i> <span>เริ่มฝึกหายใจ</span>';
    btn.classList.replace('btn-outline', 'btn-primary');
    circle.className = 'breathing-circle';
    phaseLabel.innerText = 'พร้อมเริ่ม';
    timerLabel.innerText = '4s';
  }

  // --- 2. CBT Reframing ---
  function setupCbtEvents() {
    const btnNext = document.getElementById('btn-next-cbt');
    if (btnNext) {
      btnNext.addEventListener('click', nextCbtCase);
    }
  }

  function nextCbtCase() {
    currentCbtIndex = (currentCbtIndex + 1) % CBT_CASES.length;
    const c = CBT_CASES[currentCbtIndex];
    const negEl = document.getElementById('cbt-thought-neg');
    const posEl = document.getElementById('cbt-thought-pos');

    if (negEl && posEl) {
      negEl.style.opacity = 0;
      posEl.style.opacity = 0;
      setTimeout(() => {
        negEl.innerText = c.negative;
        posEl.innerText = c.positive;
        negEl.style.opacity = 1;
        posEl.style.opacity = 1;
      }, 200);
    }
  }

  // --- 3. Digital Detox Timer & Ambient Synthesizer ---
  function setupDetoxEvents() {
    const btnToggle = document.getElementById('btn-toggle-detox');
    const btnSound = document.getElementById('btn-sound-toggle');
    if (!btnToggle) return;

    btnToggle.addEventListener('click', toggleDetoxTimer);
    if (btnSound) {
      btnSound.addEventListener('click', toggleAmbientSound);
    }
  }

  function toggleDetoxTimer() {
    const btn = document.getElementById('btn-toggle-detox');
    if (!detoxRunning) {
      detoxRunning = true;
      btn.innerHTML = '<i class="fa-solid fa-pause"></i> <span>พักจับเวลา</span>';
      detoxInterval = setInterval(updateDetoxDisplay, 1000);
      if (!soundPlaying) toggleAmbientSound();
    } else {
      detoxRunning = false;
      btn.innerHTML = '<i class="fa-solid fa-play"></i> <span>เริ่มต่อ</span>';
      clearInterval(detoxInterval);
      if (soundPlaying) toggleAmbientSound();
    }
  }

  function updateDetoxDisplay() {
    if (detoxSeconds > 0) {
      detoxSeconds--;
      const mins = Math.floor(detoxSeconds / 60).toString().padStart(2, '0');
      const secs = (detoxSeconds % 60).toString().padStart(2, '0');
      document.getElementById('detox-timer-display').innerText = `${mins}:${secs}`;
    } else {
      clearInterval(detoxInterval);
      detoxRunning = false;
      document.getElementById('detox-timer-display').innerText = "00:00 - ยอดเยี่ยม!";
      playSoftChime(880);
    }
  }

  function toggleAmbientSound() {
    const soundText = document.getElementById('sound-toggle-text');
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    if (!soundPlaying) {
      startRainNoise();
      soundPlaying = true;
      if (soundText) soundText.innerText = "เสียงคลื่นฝนบำบัด (On)";
    } else {
      stopRainNoise();
      soundPlaying = false;
      if (soundText) soundText.innerText = "เสียงคลื่นฝนบำบัด (Off)";
    }
  }

  function startRainNoise() {
    if (!audioCtx) return;
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;

    // Pink / Brown soothing rain noise
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 2.5; // Gain
    }

    noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);

    noiseNode.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    noiseNode.start();
  }

  function stopRainNoise() {
    if (noiseNode) {
      try {
        noiseNode.stop();
        noiseNode.disconnect();
      } catch (e) {}
      noiseNode = null;
    }
  }

  function playSoftChime(freq = 520) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.85);
    } catch (e) {}
  }

  // --- 4. Warm Handoff & Hotline Modal ---
  function setupHotlineEvents() {
    const btnClose = document.getElementById('btn-close-handoff-modal');
    const modal = document.getElementById('warm-handoff-modal');
    const btnFindClinic = document.getElementById('btn-find-clinic');

    if (btnClose && modal) {
      btnClose.addEventListener('click', () => {
        modal.classList.remove('show');
      });
    }

    if (btnFindClinic) {
      btnFindClinic.addEventListener('click', () => {
        window.open('https://dmh.go.th/', '_blank');
      });
    }
  }

  function triggerWarmHandoffAlert() {
    const modal = document.getElementById('warm-handoff-modal');
    if (modal) {
      modal.classList.add('show');
      playSoftChime(350);
    }
  }

  return {
    init,
    nextCbtCase,
    triggerWarmHandoffAlert
  };
})();
