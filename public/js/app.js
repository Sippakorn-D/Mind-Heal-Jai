/**
 * MindPulse - Master Application Controller
 * Handles 1-Tap Daily Check-in, Telemetry Sliders, Real-Time AI Inference,
 * Root-Cause Diagnostics, Radar Visualizer, and Report Exporting.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // Application State
  const state = {
    checkin_sentiment: 'neutral',
    doomscroll_mins: 45,
    doomscroll_neg_ratio: 0.30,
    cyberbullying_toxicity: 15,
    hostile_cnt: 0,
    validation_check_freq: 12,
    del_rate: 0.10,
    influencer_mins: 35,
    upward_score: 0.30,
    night_screen_mins: 20,
    sleep_latency_mins: 15,

    // Last Analysis Result
    lastAnalysis: null
  };

  // Presets mapping based on actual scenarios
  const PRESETS = {
    balanced: {
      doomscroll_mins: 20,
      doomscroll_neg_ratio: 0.15,
      cyberbullying_toxicity: 5,
      hostile_cnt: 0,
      validation_check_freq: 6,
      del_rate: 0.05,
      influencer_mins: 20,
      upward_score: 0.15,
      night_screen_mins: 10,
      sleep_latency_mins: 10,
      checkin_sentiment: 'great'
    },
    doomscroll: {
      doomscroll_mins: 180,
      doomscroll_neg_ratio: 0.85,
      cyberbullying_toxicity: 25,
      hostile_cnt: 1,
      validation_check_freq: 15,
      del_rate: 0.20,
      influencer_mins: 50,
      upward_score: 0.40,
      night_screen_mins: 45,
      sleep_latency_mins: 30,
      checkin_sentiment: 'tired'
    },
    insomnia: {
      doomscroll_mins: 50,
      doomscroll_neg_ratio: 0.40,
      cyberbullying_toxicity: 10,
      hostile_cnt: 0,
      validation_check_freq: 10,
      del_rate: 0.10,
      influencer_mins: 40,
      upward_score: 0.30,
      night_screen_mins: 160,
      sleep_latency_mins: 90,
      checkin_sentiment: 'tired'
    },
    toxic: {
      doomscroll_mins: 70,
      doomscroll_neg_ratio: 0.60,
      cyberbullying_toxicity: 85,
      hostile_cnt: 8,
      validation_check_freq: 35,
      del_rate: 0.65,
      influencer_mins: 60,
      upward_score: 0.60,
      night_screen_mins: 60,
      sleep_latency_mins: 45,
      checkin_sentiment: 'overwhelmed'
    },
    severe: {
      doomscroll_mins: 240,
      doomscroll_neg_ratio: 0.90,
      cyberbullying_toxicity: 90,
      hostile_cnt: 12,
      validation_check_freq: 45,
      del_rate: 0.80,
      influencer_mins: 180,
      upward_score: 0.85,
      night_screen_mins: 200,
      sleep_latency_mins: 120,
      checkin_sentiment: 'overwhelmed'
    }
  };

  // Initialize UI & Components
  initApp();

  function initApp() {
    PentagonRadarChart.init('pentagonRadarCanvas');
    MindPulseInterventions.init();
    bindEvents();
    runInference();
  }

  function bindEvents() {
    // 1. 1-Tap Daily Check-in buttons
    const checkinCards = document.querySelectorAll('.checkin-card');
    checkinCards.forEach(card => {
      card.addEventListener('click', (e) => {
        const sentiment = card.getAttribute('data-sentiment');
        setCheckinSentiment(sentiment);
      });
    });

    // 2. Preset scenario buttons
    const presetBtns = document.querySelectorAll('.btn-preset');
    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        presetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const presetKey = btn.getAttribute('data-preset');
        loadPreset(presetKey);
      });
    });

    // 3. Telemetry Sliders
    bindSlider('range-doomscroll-mins', 'val-doomscroll-mins', 'doomscroll_mins', 'นาที', 1);
    bindSlider('range-doomscroll-neg-ratio', 'val-doomscroll-neg-ratio', 'doomscroll_neg_ratio', '%', 0.01, 100);
    bindSlider('range-cyber-toxicity', 'val-cyber-toxicity', 'cyberbullying_toxicity', '/ 100', 1);
    bindSlider('range-hostile-cnt', 'val-hostile-cnt', 'hostile_cnt', 'ข้อความ', 1);
    bindSlider('range-val-freq', 'val-val-freq', 'validation_check_freq', 'ครั้ง', 1);
    bindSlider('range-del-rate', 'val-del-rate', 'del_rate', '%', 0.01, 100);
    bindSlider('range-influencer-mins', 'val-influencer-mins', 'influencer_mins', 'นาที', 1);
    bindSlider('range-upward-score', 'val-upward-score', 'upward_score', '%', 0.01, 100);
    bindSlider('range-night-screen', 'val-night-screen', 'night_screen_mins', 'นาที', 1);
    bindSlider('range-sleep-latency', 'val-sleep-latency', 'sleep_latency_mins', 'นาที', 1);

    // 4. Report Modal events
    const btnExport = document.getElementById('btn-export-report');
    const modalReport = document.getElementById('report-modal');
    const btnCloseReport = document.getElementById('btn-close-report-modal');
    const btnPrint = document.getElementById('btn-print-action');
    const btnDownloadJson = document.getElementById('btn-download-json');
    const btnSos = document.getElementById('btn-sos-emergency');
    const btnDismissBanner = document.getElementById('btn-dismiss-banner');
    const btnToggleMl = document.getElementById('btn-toggle-ml-details');

    if (btnExport && modalReport) {
      btnExport.addEventListener('click', openReportModal);
    }
    if (btnCloseReport && modalReport) {
      btnCloseReport.addEventListener('click', () => modalReport.classList.remove('show'));
    }
    if (btnPrint) {
      btnPrint.addEventListener('click', () => window.print());
    }
    if (btnDownloadJson) {
      btnDownloadJson.addEventListener('click', downloadAnalysisJson);
    }
    if (btnSos) {
      btnSos.addEventListener('click', () => MindPulseInterventions.triggerWarmHandoffAlert());
    }
    if (btnDismissBanner) {
      btnDismissBanner.addEventListener('click', () => {
        document.querySelector('.banner-ethical').style.display = 'none';
      });
    }
    if (btnToggleMl) {
      btnToggleMl.addEventListener('click', () => {
        const panel = document.getElementById('advanced-ml-panel');
        if (panel) {
          panel.style.display = (panel.style.display === 'none' || panel.style.display === '') ? 'block' : 'none';
        }
      });
    }
  }

  function bindSlider(sliderId, displayId, stateKey, unit, multiplier = 1, displayMultiplier = 1) {
    const slider = document.getElementById(sliderId);
    const display = document.getElementById(displayId);
    if (!slider || !display) return;

    slider.addEventListener('input', () => {
      const rawVal = parseFloat(slider.value);
      state[stateKey] = rawVal * multiplier;
      display.innerText = `${Math.round(rawVal * (displayMultiplier === 100 ? 1 : 1))} ${unit}`;
      runInference();
    });
  }

  function setCheckinSentiment(sentiment) {
    state.checkin_sentiment = sentiment;

    const cards = document.querySelectorAll('.checkin-card');
    cards.forEach(c => {
      if (c.getAttribute('data-sentiment') === sentiment) {
        c.classList.add('active');
      } else {
        c.classList.remove('active');
      }
    });

    const labelMap = {
      great: 'สดชื่น / สมดุลดี (Great)',
      neutral: 'ทรงตัว (Neutral)',
      tired: 'อ่อนล้า / นอนไม่พอ (Tired)',
      overwhelmed: 'ตึงเครียด / ซึมๆ (Overwhelmed)'
    };
    const statusEl = document.getElementById('current-sentiment-label');
    if (statusEl) statusEl.innerText = labelMap[sentiment] || sentiment;

    runInference();
  }

  function loadPreset(key) {
    const p = PRESETS[key];
    if (!p) return;

    Object.assign(state, p);

    // Sync Slider Inputs
    setSliderValue('range-doomscroll-mins', 'val-doomscroll-mins', p.doomscroll_mins, 'นาที');
    setSliderValue('range-doomscroll-neg-ratio', 'val-doomscroll-neg-ratio', p.doomscroll_neg_ratio * 100, '%');
    setSliderValue('range-cyber-toxicity', 'val-cyber-toxicity', p.cyberbullying_toxicity, '/ 100');
    setSliderValue('range-hostile-cnt', 'val-hostile-cnt', p.hostile_cnt, 'ข้อความ');
    setSliderValue('range-val-freq', 'val-val-freq', p.validation_check_freq, 'ครั้ง');
    setSliderValue('range-del-rate', 'val-del-rate', p.del_rate * 100, '%');
    setSliderValue('range-influencer-mins', 'val-influencer-mins', p.influencer_mins, 'นาที');
    setSliderValue('range-upward-score', 'val-upward-score', p.upward_score * 100, '%');
    setSliderValue('range-night-screen', 'val-night-screen', p.night_screen_mins, 'นาที');
    setSliderValue('range-sleep-latency', 'val-sleep-latency', p.sleep_latency_mins, 'นาที');

    setCheckinSentiment(p.checkin_sentiment);
  }

  function setSliderValue(sliderId, displayId, val, unit) {
    const slider = document.getElementById(sliderId);
    const display = document.getElementById(displayId);
    if (slider) slider.value = val;
    if (display) display.innerText = `${Math.round(val)} ${unit}`;
  }

  /**
   * Runs the On-Device Machine Learning Pipeline and updates the entire UI
   */
  async function runInference() {
    const analysis = await MindPulseMLClient.analyzeTelemetry(state);
    state.lastAnalysis = analysis;

    updateNormalizedIndexBadges(analysis.indices);
    updateRadarAndGauges(analysis);
    updateDomainCards(analysis.scores, analysis.percentages);
    updateRootCauseSpotlight(analysis.root_cause);
    updateTieredInterventions(analysis.risk_tier, analysis.intervention);

    // Warm handoff trigger if severe
    if (analysis.risk_tier === 'Severe' && !sessionStorage.getItem('notified_severe')) {
      MindPulseInterventions.triggerWarmHandoffAlert();
      sessionStorage.setItem('notified_severe', 'true');
    }
  }

  function updateNormalizedIndexBadges(indices) {
    setElText('idx-badge-doomscroll', `Idx: ${indices.index_doomscroll.toFixed(2)}`);
    setElText('idx-badge-cyberbullying', `Idx: ${indices.index_cyberbullying.toFixed(2)}`);
    setElText('idx-badge-validation', `Idx: ${indices.index_validation.toFixed(2)}`);
    setElText('idx-badge-social-comp', `Idx: ${indices.index_social_comp.toFixed(2)}`);
    setElText('idx-badge-sleep', `Idx: ${indices.index_sleep.toFixed(2)}`);
  }

  function updateRadarAndGauges(analysis) {
    PentagonRadarChart.update(analysis.percentages);

    const overallPct = analysis.percentages.overall_impact;
    setElText('overall-impact-text', `${overallPct}%`);
    const bar = document.getElementById('overall-progress-bar');
    if (bar) bar.style.width = `${Math.min(overallPct, 100)}%`;

    const tierBadge = document.getElementById('overall-tier-badge');
    if (tierBadge) {
      tierBadge.className = `tier-badge tier-${analysis.risk_tier.toLowerCase()}`;
      tierBadge.innerText = `${analysis.risk_tier} Risk Level`;
    }
  }

  function updateDomainCards(scores, pcts) {
    // 1. PHQ-9 Mind Vitality
    setElText('tag-score-phq9', `${scores.phq9.toFixed(1)} / 27`);
    setElText('pct-phq9', `${pcts.phq9_pct}%`);
    setBarWidth('bar-phq9', pcts.phq9_pct);
    setStatusChip('status-phq9', scores.phq9, 5, 10, 15, ['ปกติ/สมบูรณ์', 'ซึมเศร้าเล็กน้อย', 'ซึมเศร้าปานกลาง', 'ซึมเศร้ารุนแรง']);

    // 2. ST-5 Perceived Stress
    setElText('tag-score-st5', `${scores.st5.toFixed(1)} / 15`);
    setElText('pct-st5', `${pcts.st5_pct}%`);
    setBarWidth('bar-st5', pcts.st5_pct);
    setStatusChip('status-st5', scores.st5, 5, 8, 12, ['เครียดต่ำ/สมดุล', 'เครียดปานกลาง', 'เครียดสูง', 'เครียดขั้นวิกฤต']);

    // 3. GAD-7 Anxiety
    setElText('tag-score-gad7', `${scores.gad7.toFixed(1)} / 21`);
    setElText('pct-gad7', `${pcts.gad7_pct}%`);
    setBarWidth('bar-gad7', pcts.gad7_pct);
    setStatusChip('status-gad7', scores.gad7, 5, 10, 15, ['สงบดี', 'กังวลเล็กน้อย', 'กังวลปานกลาง', 'กังวลรุนแรง']);

    // 4. Maslach Burnout
    setElText('tag-score-burnout', `${scores.burnout.toFixed(1)}%`);
    setElText('pct-burnout', `${pcts.burnout_pct}%`);
    setBarWidth('bar-burnout', pcts.burnout_pct);
    setStatusChip('status-burnout', scores.burnout, 25, 45, 70, ['มีพลังทำงานดี', 'เริ่มอ่อนล้า', 'หมดไฟปานกลาง', 'หมดไฟรุนแรง']);

    // 5. Circadian Sleep
    setElText('tag-score-sleep', `${scores.sleep_disruption.toFixed(1)}%`);
    setElText('pct-sleep', `${pcts.sleep_pct}%`);
    setBarWidth('bar-sleep', pcts.sleep_pct);
    setStatusChip('status-sleep', scores.sleep_disruption, 25, 45, 70, ['นอนหลับสนิทดี', 'รบกวนเล็กน้อย', 'นอนหลับไม่ต่อเนื่อง', 'วงจรนอนรวนหนัก']);
  }

  function setStatusChip(chipId, val, t1, t2, t3, labels) {
    const chip = document.getElementById(chipId);
    if (!chip) return;

    if (val < t1) {
      chip.className = 'domain-status-chip chip-minimal';
      chip.innerText = labels[0];
    } else if (val < t2) {
      chip.className = 'domain-status-chip chip-mild';
      chip.innerText = labels[1];
    } else if (val < t3) {
      chip.className = 'domain-status-chip chip-moderate';
      chip.innerText = labels[2];
    } else {
      chip.className = 'domain-status-chip chip-severe';
      chip.innerText = labels[3];
    }
  }

  function updateRootCauseSpotlight(rootCause) {
    setElText('culprit-share-percent', `${rootCause.top_percent}% Impact Contribution`);
    setElText('culprit-title-th', rootCause.primary.name_th);
    setElText('culprit-narrative-text', rootCause.primary.narrative_th);
    setElText('culprit-index-stat', `Normalized Biomarker Index: ${rootCause.primary.index_val.toFixed(3)}`);

    const listContainer = document.getElementById('attribution-list-container');
    if (!listContainer) return;

    listContainer.innerHTML = '';
    rootCause.breakdown.forEach(item => {
      const itemEl = document.createElement('div');
      itemEl.className = 'attr-item';
      itemEl.innerHTML = `
        <div class="attr-info-row">
          <span>${item.name_th.split(':')[0]}</span>
          <strong>${item.percent}%</strong>
        </div>
        <div class="attr-bar-bg">
          <div class="attr-bar-fill" style="width: ${item.percent}%; background-color: ${item.color};"></div>
        </div>
      `;
      listContainer.appendChild(itemEl);
    });
  }

  function updateTieredInterventions(riskTier, intervention) {
    const pill = document.getElementById('intervention-tier-title');
    if (pill) pill.innerText = intervention.badge;

    const listEl = document.getElementById('recommendation-list');
    if (listEl) {
      listEl.innerHTML = '';
      intervention.recommendations.forEach(rec => {
        const li = document.createElement('li');
        li.innerText = rec;
        listEl.appendChild(li);
      });
    }

    // Highlight active action module
    const mBreathing = document.getElementById('module-breathing');
    const mCbt = document.getElementById('module-cbt');
    const mDetox = document.getElementById('module-detox');
    const mHandoff = document.getElementById('module-warm-handoff');

    [mBreathing, mCbt, mDetox, mHandoff].forEach(m => {
      if (m) m.style.borderColor = 'var(--border-subtle)';
    });

    if (riskTier === 'Severe' && mHandoff) {
      mHandoff.style.borderColor = 'var(--rose-danger)';
      mHandoff.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (riskTier === 'Moderate' && mCbt) {
      mCbt.style.borderColor = 'var(--amber-warning)';
    } else if (mDetox) {
      mDetox.style.borderColor = 'var(--emerald-success)';
    }
  }

  function openReportModal() {
    const modal = document.getElementById('report-modal');
    if (!modal || !state.lastAnalysis) return;

    const a = state.lastAnalysis;
    setElText('report-timestamp', `Date: ${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')}`);
    setElText('rep-risk-tier', `${a.risk_tier} Risk (${a.percentages.overall_impact}% Impact)`);
    setElText('rep-phq9', `${a.scores.phq9.toFixed(1)} / 27 (${a.percentages.phq9_pct}%)`);
    setElText('rep-st5', `${a.scores.st5.toFixed(1)} / 15 (${a.percentages.st5_pct}%)`);
    setElText('rep-gad7', `${a.scores.gad7.toFixed(1)} / 21 (${a.percentages.gad7_pct}%)`);
    setElText('rep-culprit-text', `${a.root_cause.primary.name_th} (${a.root_cause.top_percent}%)`);

    const repList = document.getElementById('rep-rec-list');
    if (repList) {
      repList.innerHTML = '';
      a.intervention.recommendations.forEach(r => {
        const li = document.createElement('li');
        li.innerText = r;
        repList.appendChild(li);
      });
    }

    modal.classList.add('show');
  }

  function downloadAnalysisJson() {
    if (!state.lastAnalysis) return;
    const blob = new Blob([JSON.stringify(state.lastAnalysis, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MindPulse_Clinical_Report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function setElText(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
  }

  function setBarWidth(id, pct) {
    const el = document.getElementById(id);
    if (el) el.style.width = `${Math.min(Math.max(pct, 0), 100)}%`;
  }
});
