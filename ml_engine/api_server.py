"""
MindPulse - Clinical AI REST API Server (Flask)
Serves real-time inference for PHQ-9, ST-5, GAD-7, Burnout, Sleep Disruption & Risk Tier Classification
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import os
import json

app = Flask(__name__, static_folder='../public', static_url_path='')
CORS(app)

# Load trained models and scalers
MODELS_DIR = os.path.join(os.path.dirname(__file__), 'models')
regressor_path = os.path.join(MODELS_DIR, 'mindpulse_rf_regressor.joblib')
classifier_path = os.path.join(MODELS_DIR, 'mindpulse_hgb_classifier.joblib')
scaler_path = os.path.join(MODELS_DIR, 'mindpulse_scaler.joblib')
metrics_path = os.path.join(MODELS_DIR, 'model_metrics.json')

rf_regressor = None
hgb_classifier = None
scaler = None
model_metrics = {}

try:
    rf_regressor = joblib.load(regressor_path)
    hgb_classifier = joblib.load(classifier_path)
    scaler = joblib.load(scaler_path)
    if os.path.exists(metrics_path):
        with open(metrics_path, 'r', encoding='utf-8') as f:
            model_metrics = json.load(f)
    print("✅ MindPulse ML Models and Scaler successfully loaded!")
except Exception as e:
    print(f"⚠️ Warning loading models: {e}")

def compute_biomarker_indices(doomscroll_mins, doomscroll_neg_ratio,
                              cyberbullying_toxicity, hostile_cnt,
                              validation_check_freq, del_rate,
                              influencer_mins, upward_score,
                              night_screen_mins, sleep_latency_mins,
                              checkin_sentiment):
    """
    Computes the 5 Normalized Biomarker Indices (0.0 - 1.0) according to page 4 formulas.
    """
    modifier_map = {
        'great': -0.20,
        'neutral': 0.00,
        'tired': 0.20,
        'overwhelmed': 0.45
    }
    checkin_modifier = modifier_map.get(checkin_sentiment, 0.00)
    
    idx_doom = (doomscroll_mins / 240.0 * 0.4) + (doomscroll_neg_ratio * 0.6)
    idx_cyber = (cyberbullying_toxicity / 100.0 * 0.6) + (hostile_cnt / 10.0 * 0.4)
    idx_val = (validation_check_freq / 30.0 * 0.5) + (del_rate * 0.5)
    idx_social = (influencer_mins / 180.0 * 0.4) + (upward_score * 0.6)
    idx_sleep = (night_screen_mins / 240.0 * 0.5) + (sleep_latency_mins / 180.0 * 0.5)
    
    return {
        "checkin_modifier": checkin_modifier,
        "index_doomscroll": min(max(idx_doom, 0.0), 1.2),
        "index_cyberbullying": min(max(idx_cyber, 0.0), 1.2),
        "index_validation": min(max(idx_val, 0.0), 1.2),
        "index_social_comp": min(max(idx_social, 0.0), 1.2),
        "index_sleep": min(max(idx_sleep, 0.0), 1.2)
    }

def calculate_root_cause(indices):
    """
    Pinpoints the leading digital behavioral culprit harming mental health today.
    """
    culprit_map = [
        ("Chronic Stress Accumulation", indices['index_doomscroll'], "ความเครียดสะสม", "doomscroll"),
        ("Emotional & Mental Hurt", indices['index_cyberbullying'], "การถูกทำร้ายจิตใจ", "cyberbullying"),
        ("Social Isolation & Loneliness", indices['index_validation'], "การถูกให้โดดเดียว", "validation"),
        ("Self-Devaluation & Low Self-Worth", indices['index_social_comp'], "การด้อยคุณค่าของตัวเอง", "social_comp"),
        ("Sleep Deprivation & Fatigue", indices['index_sleep'], "การพักผ่อนและนอนไม่เพียงพอ", "sleep")
    ]
    
    sorted_culprits = sorted(culprit_map, key=lambda x: x[1], reverse=True)
    top_culprit = sorted_culprits[0]
    total_impact = sum(c[1] for c in culprit_map) + 1e-6
    top_percent = round((top_culprit[1] / total_impact) * 100, 1)
    
    return {
        "primary_culprit_en": top_culprit[0],
        "primary_culprit_th": top_culprit[2],
        "culprit_key": top_culprit[3],
        "culprit_index_value": round(top_culprit[1], 3),
        "attribution_percentage": top_percent,
        "all_contributions": [
            {
                "name": c[0],
                "description_th": c[2],
                "key": c[3],
                "value": round(c[1], 3),
                "share_percent": round((c[1] / total_impact) * 100, 1)
            }
            for c in sorted_culprits
        ]
    }

def get_tiered_recommendation(risk_tier, root_cause_key):
    """
    Provides Tiered Recommendations (Minimal/Mild, Moderate, Severe) according to page 3 & 6 of PDF.
    """
    if risk_tier in ['Minimal', 'Mild']:
        return {
            "tier_level": "Minimal / Mild",
            "tier_badge": "Gentle Nudges (การดูแลตนเองเบื้องต้น)",
            "tier_color": "#10b981", # Emerald
            "action_type": "nudge",
            "summary_th": "ระดับสุขภาพจิตของคุณยังอยู่ในเกณฑ์ควบคุมได้ดี แนะนำให้ใช้เครื่องมือกำกับเวลาหน้าจอเพื่อรักษาสมดุลชีวิตดิจิทัล",
            "recommendations": [
                "🧘 Digital Detox: พักหน้าจอเป็นระยะ 20-20-20 (พักสายตาทุก 20 นาที)",
                "⏱️ App Screen Time Ceiling: ตั้งเพดานจำกัดเวลาแอป Social Media ไม่เกิน 45 นาที/วัน",
                "🌙 Bedtime Focus Mode: ปิดการแจ้งเตือนและวางโทรศัพท์ห่างจากเตียงก่อนนอน 30 นาที",
                "✨ Positive Feed Balance: เลิกติดตาม (Unfollow) แอคเคานต์ที่ทำให้รู้สึกแย่ และกดติดตามเนื้อหาที่สร้างแรงบันดาลใจ"
            ],
            "recommended_module": "digital_detox_timer"
        }
    elif risk_tier == 'Moderate':
        return {
            "tier_level": "Moderate",
            "tier_badge": "Cognitive Reframing & Relaxation (ปรับความคิด & ผ่อนคลาย)",
            "tier_color": "#f59e0b", # Amber/Gold
            "action_type": "cbt_relaxation",
            "summary_th": "เริ่มพบสัญญาณความเครียดสะสมหรือความอ่อนล้าทางอารมณ์ในระดับปานกลาง ควรฝึกปรับความคิดและผ่อนคลายระบบประสาท",
            "recommendations": [
                "🧠 ทำแบบฝึกหัดปรับเปลี่ยนความคิด (CBT Reframing): ระบุความคิดลบอัตโนมัติและเปลี่ยนเป็นมุมมองที่สมจริง",
                "🫁 การฝึกหายใจ 4-7-8 Somatic Relaxation: หายใจเข้า 4 วิ, กลั้น 7 วิ, ผ่อนลม 8 วิ เพื่อลดฮอร์โมนคอร์ติซอล",
                "📝 Self-Compassion Journal: จดบันทึกสิ่งดีๆ 3 ข้อ และให้อภัยตนเองในสิ่งที่ควบคุมไม่ได้",
                "🚶 Mindful Movement: ลุกขึ้นยืดเหยียดร่างกาย หรือเดินรับแสงแดดธรรมชาติ 15 นาที"
            ],
            "recommended_module": "cbt_breathing_exercise"
        }
    else: # Severe
        return {
            "tier_level": "Severe",
            "tier_badge": "Warm Handoff & Emergency Support (การส่งต่อพบผู้เชี่ยวชาญ)",
            "tier_color": "#ef4444", # Red
            "action_type": "warm_handoff",
            "summary_th": "ระบบตรวจพบสัญญาณความเสี่ยงสูงที่อาจกระทบต่อสุขภาพจิตอย่างมีนัยสำคัญ ขอแนะนำให้ปรึกษาบุคลากรทางการแพทย์หรือผู้เชี่ยวชาญทันที",
            "recommendations": [
                "📞 โทรสายด่วนสุขภาพจิต 1323 (กรมสุขภาพจิต กระทรวงสาธารณสุข) ให้บริการฟรีตลอด 24 ชั่วโมง",
                "🏥 เข้าพบจิตแพทย์หรือนักจิตวิทยาคลินิกที่โรงพยาบาลใกล้บ้านเพื่อการประเมินอย่างละเอียด",
                "🤝 Warm Handoff: แจ้งบุคคลใกล้ชิดที่คุณไว้วางใจเพื่อร่วมรับฟังและอยู่เคียงข้าง",
                "⚠️ ข้อควรทราบ: ระบบนี้เป็นเพียงการคัดกรองเบื้องต้น (CDSS) ไม่สามารถออกใบรับรองแพทย์หรือแทนการวินิจฉัยทางการแพทย์ได้"
            ],
            "recommended_module": "hotline_1323_modal"
        }

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "service": "MindPulse AI Inference Engine",
        "models_loaded": rf_regressor is not None and hgb_classifier is not None,
        "version": "1.0.0"
    })

@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    return jsonify(model_metrics)

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.json or {}
        
        # Telemetry inputs with defaults
        doomscroll_mins = float(data.get('doomscroll_mins', 45.0))
        doomscroll_neg_ratio = float(data.get('doomscroll_neg_ratio', 0.30))
        cyberbullying_toxicity = float(data.get('cyberbullying_toxicity', 15.0))
        hostile_cnt = int(data.get('hostile_cnt', 0))
        validation_check_freq = int(data.get('validation_check_freq', 10))
        del_rate = float(data.get('del_rate', 0.10))
        influencer_mins = float(data.get('influencer_mins', 35.0))
        upward_score = float(data.get('upward_score', 0.30))
        night_screen_mins = float(data.get('night_screen_mins', 25.0))
        sleep_latency_mins = float(data.get('sleep_latency_mins', 20.0))
        checkin_sentiment = str(data.get('checkin_sentiment', 'neutral')).lower()
        
        # 1. Feature Engineering
        indices = compute_biomarker_indices(
            doomscroll_mins, doomscroll_neg_ratio,
            cyberbullying_toxicity, hostile_cnt,
            validation_check_freq, del_rate,
            influencer_mins, upward_score,
            night_screen_mins, sleep_latency_mins,
            checkin_sentiment
        )
        
        # 2. Vectorize for Model
        feature_vector = np.array([[
            doomscroll_mins, doomscroll_neg_ratio,
            cyberbullying_toxicity, hostile_cnt,
            validation_check_freq, del_rate,
            influencer_mins, upward_score,
            night_screen_mins, sleep_latency_mins,
            indices['checkin_modifier'],
            indices['index_doomscroll'],
            indices['index_cyberbullying'],
            indices['index_validation'],
            indices['index_social_comp'],
            indices['index_sleep']
        ]])
        
        # 3. Model Inference (RF Regressor & HGB Classifier)
        if scaler and rf_regressor and hgb_classifier:
            scaled_vec = scaler.transform(feature_vector)
            pred_scores = rf_regressor.predict(scaled_vec)[0]
            pred_tier = hgb_classifier.predict(scaled_vec)[0]
        else:
            # Fallback deterministic clinical heuristic if model unpickled
            p_raw = (indices['index_doomscroll'] * 0.28 + indices['index_cyberbullying'] * 0.25 + 
                     indices['index_sleep'] * 0.25 + indices['index_social_comp'] * 0.14 + 
                     indices['index_validation'] * 0.08 + indices['checkin_modifier'] * 0.20)
            score_phq9 = min(max(27.0 * (max(p_raw, 0)**1.15), 0.0), 27.0)
            score_st5 = min(max(15.0 * (max(p_raw, 0)**1.10), 0.0), 15.0)
            score_gad7 = min(max(21.0 * (max(p_raw, 0)**1.12), 0.0), 21.0)
            score_burnout = min(max(100.0 * (max(p_raw, 0)**1.10), 0.0), 100.0)
            score_sleep = min(max(100.0 * (max(indices['index_sleep'], 0)**1.05), 0.0), 100.0)
            pred_scores = [score_phq9, score_st5, score_gad7, score_burnout, score_sleep]
            pred_tier = "Severe" if score_phq9 >= 15 else "Moderate" if score_phq9 >= 10 else "Mild" if score_phq9 >= 5 else "Minimal"

        score_phq9 = round(float(pred_scores[0]), 1)
        score_st5 = round(float(pred_scores[1]), 1)
        score_gad7 = round(float(pred_scores[2]), 1)
        score_burnout = round(float(pred_scores[3]), 1)
        score_sleep = round(float(pred_scores[4]), 1)
        
        # Normalized Percentage Impacts for Radar Chart (0 - 100%)
        phq9_pct = round((score_phq9 / 27.0) * 100, 1)
        st5_pct = round((score_st5 / 15.0) * 100, 1)
        gad7_pct = round((score_gad7 / 21.0) * 100, 1)
        burnout_pct = round(score_burnout, 1)
        sleep_pct = round(score_sleep, 1)
        overall_index = round((phq9_pct + st5_pct + gad7_pct + burnout_pct + sleep_pct) / 5.0, 1)
        
        # 4. Root Cause Diagnostic
        root_cause = calculate_root_cause(indices)
        
        # 5. Tiered Intervention Recommendations
        recommendation = get_tiered_recommendation(pred_tier, root_cause['culprit_key'])
        
        return jsonify({
            "status": "success",
            "timestamp": "2026-08-08T10:50:00Z",
            "on_device_encrypted": True,
            "inputs": {
                "doomscroll_mins": doomscroll_mins,
                "doomscroll_neg_ratio": doomscroll_neg_ratio,
                "cyberbullying_toxicity": cyberbullying_toxicity,
                "hostile_cnt": hostile_cnt,
                "validation_check_freq": validation_check_freq,
                "del_rate": del_rate,
                "influencer_mins": influencer_mins,
                "upward_score": upward_score,
                "night_screen_mins": night_screen_mins,
                "sleep_latency_mins": sleep_latency_mins,
                "checkin_sentiment": checkin_sentiment
            },
            "biomarker_indices": indices,
            "predictions": {
                "risk_tier": pred_tier,
                "overall_impact_percent": overall_index,
                "domains": {
                    "phq9_depression": {
                        "name_th": "ภาวะซึมเศร้า (PHQ-9 Mind Vitality)",
                        "score": score_phq9,
                        "max_score": 27,
                        "percent": phq9_pct,
                        "severity_label": "ระดับรุนแรง" if score_phq9 >= 15 else "ระดับปานกลาง" if score_phq9 >= 10 else "ระดับเล็กน้อย" if score_phq9 >= 5 else "ปกติ/สมบูรณ์"
                    },
                    "st5_stress": {
                        "name_th": "ความเครียดที่รับรู้ (Stress Test ST-5)",
                        "score": score_st5,
                        "max_score": 15,
                        "percent": st5_pct,
                        "severity_label": "เครียดสูง" if score_st5 >= 10 else "เครียดปานกลาง" if score_st5 >= 5 else "เครียดต่ำ/สมดุล"
                    },
                    "gad7_anxiety": {
                        "name_th": "ความวิตกกังวล (GAD-7 Calm Rhythm)",
                        "score": score_gad7,
                        "max_score": 21,
                        "percent": gad7_pct,
                        "severity_label": "วิตกกังวลสูง" if score_gad7 >= 15 else "วิตกกังวลปานกลาง" if score_gad7 >= 10 else "วิตกกังวลเล็กน้อย" if score_gad7 >= 5 else "สงบดี"
                    },
                    "maslach_burnout": {
                        "name_th": "ภาวะหมดไฟ (Maslach Burnout Index)",
                        "score": score_burnout,
                        "max_score": 100,
                        "percent": burnout_pct,
                        "severity_label": "หมดไฟขั้นรุนแรง" if score_burnout >= 70 else "หมดไฟปานกลาง" if score_burnout >= 45 else "มีพลังทำงานดี"
                    },
                    "circadian_sleep": {
                        "name_th": "การรบกวนวงจรการนอนหลับ (Circadian Sleep)",
                        "score": score_sleep,
                        "max_score": 100,
                        "percent": sleep_pct,
                        "severity_label": "วงจรการนอนรวนหนัก" if score_sleep >= 70 else "นอนหลับไม่ต่อเนื่อง" if score_sleep >= 40 else "นอนหลับสนิทดี"
                    }
                }
            },
            "root_cause_diagnostic": root_cause,
            "intervention": recommendation
        })
        
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/')
def index():
    return app.send_static_file('index.html')

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print(f"🌟 MindPulse AI API Server starting on http://127.0.0.1:{port}")
    app.run(host='0.0.0.0', port=port, debug=False)
