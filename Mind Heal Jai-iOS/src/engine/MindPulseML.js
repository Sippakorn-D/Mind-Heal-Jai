const API_URL = 'http://localhost:5000/api/predict';

const CHECKIN_MODIFIERS = {
  great: -0.20,
  neutral: 0.00,
  tired: 0.20,
  overwhelmed: 0.45
};

function computeBiomarkerIndices(rawTelemetry) {
  const index_doomscroll = (Math.min(rawTelemetry.doomscroll_mins || 0, 240) / 240 * 0.4) + ((rawTelemetry.doomscroll_neg_ratio || 0) * 0.6);
  const index_cyberbullying = ((rawTelemetry.cyberbullying_toxicity || 0) / 100 * 0.6) + (Math.min(rawTelemetry.hostile_cnt || 0, 10) / 10 * 0.4);
  const index_validation = (Math.min(rawTelemetry.validation_check_freq || 0, 30) / 30 * 0.5) + ((rawTelemetry.del_rate || 0) * 0.5);
  const index_social_comp = (Math.min(rawTelemetry.influencer_mins || 0, 180) / 180 * 0.4) + ((rawTelemetry.upward_score || 0) * 0.6);
  const index_sleep = (Math.min(rawTelemetry.night_screen_mins || 0, 240) / 240 * 0.5) + (Math.min(rawTelemetry.sleep_latency_mins || 0, 180) / 180 * 0.5);

  return {
    index_doomscroll: Math.min(Math.max(index_doomscroll, 0), 1.2),
    index_cyberbullying: Math.min(Math.max(index_cyberbullying, 0), 1.2),
    index_validation: Math.min(Math.max(index_validation, 0), 1.2),
    index_social_comp: Math.min(Math.max(index_social_comp, 0), 1.2),
    index_sleep: Math.min(Math.max(index_sleep, 0), 1.2)
  };
}

function predictScores(indices) {
  const c_dep = (indices.index_doomscroll * 0.4 + indices.index_cyberbullying * 0.3 + indices.index_social_comp * 0.3);
  const phq9 = Math.min(Math.pow(c_dep, 1.15) * 27, 27);

  const c_str = (indices.index_validation * 0.4 + indices.index_doomscroll * 0.4 + indices.index_sleep * 0.2);
  const st5 = Math.min(Math.pow(c_str, 1.10) * 15, 15);

  const c_anx = (indices.index_cyberbullying * 0.3 + indices.index_validation * 0.4 + indices.index_doomscroll * 0.3);
  const gad7 = Math.min(Math.pow(c_anx, 1.12) * 21, 21);

  const c_burn = (indices.index_doomscroll * 0.3 + indices.index_validation * 0.2 + indices.index_social_comp * 0.3 + indices.index_sleep * 0.2);
  const burnout = Math.min(Math.pow(c_burn, 1.10) * 100, 100);

  const c_sleep = indices.index_sleep;
  const sleep_disruption = Math.min(Math.pow(c_sleep, 1.05) * 100, 100);

  return { phq9, st5, gad7, burnout, sleep_disruption };
}

function classifyRiskTier(scores) {
  const maxRisk = Math.max(
    scores.phq9 / 27,
    scores.st5 / 15,
    scores.gad7 / 21,
    scores.burnout / 100,
    scores.sleep_disruption / 100
  );

  if (maxRisk > 0.75) return 'Severe';
  if (maxRisk > 0.50) return 'Moderate';
  if (maxRisk > 0.25) return 'Mild';
  return 'Minimal';
}

function diagnoseRootCause(indices) {
  const causes = [
    { key: 'doomscroll', score: indices.index_doomscroll, desc_th: 'ความเครียดสะสม' },
    { key: 'cyberbullying', score: indices.index_cyberbullying, desc_th: 'การถูกทำร้ายจิตใจ' },
    { key: 'validation', score: indices.index_validation, desc_th: 'การถูกให้โดดเดียว' },
    { key: 'social_comp', score: indices.index_social_comp, desc_th: 'การด้อยคุณค่าของตัวเอง' },
    { key: 'sleep', score: indices.index_sleep, desc_th: 'การพักผ่อนและนอนไม่เพียงพอ' }
  ];

  const total = causes.reduce((acc, curr) => acc + curr.score, 0) || 1;
  const breakdown = causes.map(c => ({
    ...c,
    percentage: (c.score / total) * 100
  })).sort((a, b) => b.percentage - a.percentage);

  return {
    primary: breakdown[0],
    breakdown
  };
}

function getIntervention(riskTier) {
  switch (riskTier) {
    case 'Severe':
      return {
        type: 'Warm Handoff',
        recommendation_th: 'แนะนำให้ปรึกษาผู้เชี่ยวชาญ โทรสายด่วนสุขภาพจิต 1323'
      };
    case 'Moderate':
      return {
        type: 'Therapeutic',
        recommendation_th: 'ฝึกปรับเปลี่ยนความคิด (CBT Reframing) และฝึกการหายใจแบบ 4-7-8'
      };
    case 'Mild':
    case 'Minimal':
    default:
      return {
        type: 'Gentle Nudges',
        recommendation_th: 'ทำ Digital Detox, จำกัดเวลาการใช้แอป และเปิดโหมดห้ามรบกวนก่อนนอน'
      };
  }
}

function analyzeTelemetry(rawInputs) {
  const indices = computeBiomarkerIndices(rawInputs);
  
  if (rawInputs.checkin_sentiment && CHECKIN_MODIFIERS[rawInputs.checkin_sentiment] !== undefined) {
      const mod = CHECKIN_MODIFIERS[rawInputs.checkin_sentiment];
      Object.keys(indices).forEach(key => {
          indices[key] = Math.max(0, Math.min(1.2, indices[key] + mod));
      });
  }

  const scores = predictScores(indices);
  const percentages = {
    phq9_pct: (scores.phq9 / 27) * 100,
    st5_pct: (scores.st5 / 15) * 100,
    gad7_pct: (scores.gad7 / 21) * 100,
    burnout_pct: scores.burnout,
    sleep_disruption_pct: scores.sleep_disruption
  };
  const risk_tier = classifyRiskTier(scores);
  const root_cause = diagnoseRootCause(indices);
  const intervention = getIntervention(risk_tier);

  return {
    indices,
    scores,
    percentages,
    risk_tier,
    root_cause,
    intervention,
    is_live_ai: false,
    model_name: ""
  };
}

async function analyzeTelemetryAsync(rawInputs) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(rawInputs),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data.status === 'success' && data.predictions) {
        const dom = data.predictions.domains;
        const scores = {
          phq9: dom.phq9_depression.score,
          st5: dom.st5_stress.score,
          gad7: dom.gad7_anxiety.score,
          burnout: dom.maslach_burnout.score,
          sleep_disruption: dom.circadian_sleep.score,
        };
        const percentages = {
          phq9_pct: dom.phq9_depression.percent,
          st5_pct: dom.st5_stress.percent,
          gad7_pct: dom.gad7_anxiety.percent,
          burnout_pct: dom.maslach_burnout.percent,
          sleep_disruption_pct: dom.circadian_sleep.percent,
        };

        const rc = data.root_cause_diagnostic;
        const root_cause = {
          primary: {
            key: rc.culprit_key,
            desc_th: rc.primary_culprit_th,
            score: rc.culprit_index_value,
            percentage: rc.attribution_percentage,
          },
          breakdown: rc.all_contributions.map(c => ({
            key: c.key,
            desc_th: c.description_th,
            score: c.value,
            percentage: c.share_percent,
          })),
        };

        return {
          indices: data.biomarker_indices,
          scores,
          percentages,
          risk_tier: data.predictions.risk_tier,
          overall_impact_percent: data.predictions.overall_impact_percent,
          root_cause,
          intervention: {
            type: data.intervention.tier_badge,
            recommendation_th: data.intervention.summary_th,
            list: data.intervention.recommendations,
          },
          is_live_ai: true,
          model_name: "Python AI REST API (RandomForest & HistGradientBoosting)",
        };
      }
    }
  } catch (err) {
    console.log('⚠️ AI API offline or timed out, falling back to local engine:', err.message);
  }

  // Fallback to local synchronous JS calculation
  return analyzeTelemetry(rawInputs);
}

export {
  CHECKIN_MODIFIERS,
  computeBiomarkerIndices,
  predictScores,
  classifyRiskTier,
  diagnoseRootCause,
  getIntervention,
  analyzeTelemetry,
  analyzeTelemetryAsync
};
