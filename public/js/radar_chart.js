/**
 * MindPulse - Pentagon Radar Chart Engine (5-Dimension Scalability)
 * Renders glowing cyber-medical radar / spider chart on HTML5 Canvas
 */

const PentagonRadarChart = (function() {
  'use strict';

  let canvas = null;
  let ctx = null;
  let currentValues = [15, 15, 20, 18, 16]; // Default baseline
  let targetValues = [15, 15, 20, 18, 16];
  let animId = null;

  const DOMAIN_LABELS = [
    { label_en: 'PHQ-9 Mind Vitality', label_th: '1. ซึมเศร้า (PHQ-9)', color: '#00f2fe' },
    { label_en: 'Stress Test ST-5', label_th: '2. ความเครียด (ST-5)', color: '#f59e0b' },
    { label_en: 'GAD-7 Calm Rhythm', label_th: '3. วิตกกังวล (GAD-7)', color: '#8b5cf6' },
    { label_en: 'Maslach Burnout', label_th: '4. หมดไฟ (Burnout)', color: '#f43f5e' },
    { label_en: 'Circadian Sleep', label_th: '5. นาฬิกาชีวิต (Sleep)', color: '#6366f1' }
  ];

  function init(canvasId) {
    canvas = document.getElementById(canvasId);
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    
    // Handle High-DPI screens (Retina)
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const size = Math.min(rect.width || 380, 420);
    
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    
    draw();
  }

  function update(percentages) {
    targetValues = [
      Math.min(Math.max(percentages.phq9_pct, 0), 100),
      Math.min(Math.max(percentages.st5_pct, 0), 100),
      Math.min(Math.max(percentages.gad7_pct, 0), 100),
      Math.min(Math.max(percentages.burnout_pct, 0), 100),
      Math.min(Math.max(percentages.sleep_pct, 0), 100)
    ];

    animate();
  }

  function animate() {
    if (animId) cancelAnimationFrame(animId);
    
    let needsUpdate = false;
    for (let i = 0; i < 5; i++) {
      const diff = targetValues[i] - currentValues[i];
      if (Math.abs(diff) > 0.4) {
        currentValues[i] += diff * 0.15;
        needsUpdate = true;
      } else {
        currentValues[i] = targetValues[i];
      }
    }

    draw();

    if (needsUpdate) {
      animId = requestAnimationFrame(animate);
    }
  }

  function draw() {
    if (!ctx || !canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) * 0.36;

    ctx.clearRect(0, 0, width, height);

    // 1. Draw Concentric Grid Rings (20%, 40%, 60%, 80%, 100%)
    const rings = [0.2, 0.4, 0.6, 0.8, 1.0];
    rings.forEach((rRatio, idx) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 / 5) * i - (Math.PI / 2);
        const x = centerX + Math.cos(angle) * (maxRadius * rRatio);
        const y = centerY + Math.sin(angle) * (maxRadius * rRatio);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = idx === 4 ? 'rgba(0, 242, 254, 0.25)' : 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = idx === 4 ? 1.5 : 1;
      ctx.stroke();

      // Ring percentage label
      if (idx > 0) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
        ctx.font = '10px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`${Math.round(rRatio * 100)}%`, centerX + 4, centerY - (maxRadius * rRatio) + 12);
      }
    });

    // 2. Draw 5 Spokes from Center
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI * 2 / 5) * i - (Math.PI / 2);
      const x = centerX + Math.cos(angle) * maxRadius;
      const y = centerY + Math.sin(angle) * maxRadius;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw Label at tip
      const labelDist = maxRadius + 26;
      const labelX = centerX + Math.cos(angle) * labelDist;
      const labelY = centerY + Math.sin(angle) * labelDist;

      ctx.fillStyle = DOMAIN_LABELS[i].color;
      ctx.font = 'bold 11px "Prompt", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(DOMAIN_LABELS[i].label_th, labelX, labelY - 7);

      // Draw percentage value text
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${Math.round(currentValues[i])}%`, labelX, labelY + 7);
    }

    // 3. Draw Polygon for Current Mental Health Impact
    ctx.beginPath();
    const points = [];
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI * 2 / 5) * i - (Math.PI / 2);
      const valRatio = Math.max(currentValues[i] / 100.0, 0.05);
      const px = centerX + Math.cos(angle) * (maxRadius * valRatio);
      const py = centerY + Math.sin(angle) * (maxRadius * valRatio);
      points.push({ x: px, y: py });

      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    // Gradient fill for radar area
    const gradient = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, maxRadius);
    gradient.addColorStop(0, 'rgba(0, 242, 254, 0.45)');
    gradient.addColorStop(0.6, 'rgba(139, 92, 246, 0.35)');
    gradient.addColorStop(1, 'rgba(244, 63, 94, 0.25)');

    ctx.fillStyle = gradient;
    ctx.fill();

    // Polygon boundary stroke
    ctx.strokeStyle = '#00f2fe';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(0, 242, 254, 0.8)';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0; // Reset shadow

    // 4. Draw Vertex Glowing Bulbs
    points.forEach((pt, i) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = DOMAIN_LABELS[i].color;
      ctx.shadowColor = DOMAIN_LABELS[i].color;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.shadowBlur = 0;
    });
  }

  return {
    init,
    update
  };
})();
