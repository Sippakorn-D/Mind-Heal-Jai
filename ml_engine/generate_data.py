"""
MindPulse - Synthetic Telemetry Data Generator (10,000 Clinical Scenarios)
Based on HIT Award Solution Specifications
"""

import numpy as np
import pandas as pd
import os

def generate_mindpulse_dataset(n_samples=10000, random_seed=42):
    np.random.seed(random_seed)
    
    # 1. Digital Behavior Telemetry Signals (5 Dimensions)
    # 1.1 Doomscrolling
    doom_heavy_mask = np.random.rand(n_samples) < 0.28
    doomscroll_mins = np.where(
        doom_heavy_mask,
        np.random.gamma(shape=4.2, scale=35.0, size=n_samples), # Heavy: ~140-300 mins
        np.random.gamma(shape=2.2, scale=22.0, size=n_samples)  # Normal: ~30-80 mins
    )
    doomscroll_mins = np.clip(doomscroll_mins, 0, 360)
    
    doomscroll_neg_ratio = np.where(
        doom_heavy_mask,
        np.random.beta(a=5.2, b=2.0, size=n_samples), # Heavy negative bias: 0.6 - 0.95
        np.random.beta(a=2.0, b=5.0, size=n_samples)  # Normal balanced feed: 0.1 - 0.4
    )
    doomscroll_neg_ratio = np.clip(doomscroll_neg_ratio, 0.0, 1.0)
    
    # 1.2 Cyberbullying & Toxicity Exposure
    toxic_exposure_mask = np.random.rand(n_samples) < 0.22
    cyberbullying_toxicity = np.where(
        toxic_exposure_mask,
        np.random.beta(a=4.5, b=2.0, size=n_samples) * 100, # 60 - 95 toxicity index
        np.random.beta(a=1.5, b=8.0, size=n_samples) * 100  # 5 - 25 toxicity index
    )
    cyberbullying_toxicity = np.clip(cyberbullying_toxicity, 0.0, 100.0)
    
    hostile_cnt = np.where(
        toxic_exposure_mask,
        np.random.poisson(lam=6.0, size=n_samples),
        np.random.poisson(lam=0.4, size=n_samples)
    )
    hostile_cnt = np.clip(hostile_cnt, 0, 20)
    
    # 1.3 Validation Seeking
    val_seeking_mask = np.random.rand(n_samples) < 0.32
    validation_check_freq = np.where(
        val_seeking_mask,
        np.random.poisson(lam=28.0, size=n_samples), # 20 - 45 times/day
        np.random.poisson(lam=8.0, size=n_samples)   # 3 - 15 times/day
    )
    validation_check_freq = np.clip(validation_check_freq, 0, 60)
    
    del_rate = np.where(
        val_seeking_mask,
        np.random.beta(a=3.8, b=2.2, size=n_samples), # 0.4 - 0.85 delete rate if low likes
        np.random.beta(a=1.2, b=6.0, size=n_samples)  # 0.0 - 0.25
    )
    del_rate = np.clip(del_rate, 0.0, 1.0)
    
    # 1.4 Social Comparison
    comparison_mask = np.random.rand(n_samples) < 0.35
    influencer_mins = np.where(
        comparison_mask,
        np.random.gamma(shape=3.8, scale=35.0, size=n_samples), # 90 - 220 mins
        np.random.gamma(shape=1.8, scale=20.0, size=n_samples)  # 15 - 50 mins
    )
    influencer_mins = np.clip(influencer_mins, 0, 300)
    
    upward_score = np.where(
        comparison_mask,
        np.random.beta(a=4.2, b=2.0, size=n_samples), # 0.55 - 0.90 upward comparison
        np.random.beta(a=2.0, b=4.0, size=n_samples)  # 0.15 - 0.45
    )
    upward_score = np.clip(upward_score, 0.0, 1.0)
    
    # 1.5 Sleep Deprivation (Late night screen 00:00 - 05:00 & latency)
    insomnia_mask = np.random.rand(n_samples) < 0.32
    night_screen_mins = np.where(
        insomnia_mask,
        np.random.gamma(shape=4.0, scale=30.0, size=n_samples), # 80 - 200 mins
        np.random.gamma(shape=1.2, scale=20.0, size=n_samples)  # 0 - 45 mins
    )
    night_screen_mins = np.clip(night_screen_mins, 0, 240)
    
    sleep_latency_mins = np.where(
        insomnia_mask,
        np.random.gamma(shape=3.2, scale=25.0, size=n_samples), # 50 - 140 mins tossing
        np.random.gamma(shape=1.4, scale=15.0, size=n_samples)  # 10 - 30 mins
    )
    sleep_latency_mins = np.clip(sleep_latency_mins, 0, 180)
    
    # 1.6 1-Tap Daily Check-in (Mood sentiment)
    # Check-in options: 'great', 'neutral', 'tired', 'overwhelmed'
    overall_stress_latent = (
        (doomscroll_mins / 240.0) * 0.25 +
        (cyberbullying_toxicity / 100.0) * 0.25 +
        (night_screen_mins / 240.0) * 0.25 +
        (upward_score) * 0.25
    )
    
    checkin_sentiments = []
    sentiment_options = ['great', 'neutral', 'tired', 'overwhelmed']
    modifier_map = {
        'great': -0.20,
        'neutral': 0.00,
        'tired': 0.20,
        'overwhelmed': 0.45
    }
    
    for s in overall_stress_latent:
        if s < 0.22:
            probs = [0.65, 0.25, 0.08, 0.02]
        elif s < 0.45:
            probs = [0.20, 0.50, 0.22, 0.08]
        elif s < 0.70:
            probs = [0.05, 0.25, 0.45, 0.25]
        else:
            probs = [0.02, 0.08, 0.35, 0.55]
        probs = np.array(probs) / np.sum(probs)
        chosen = np.random.choice(sentiment_options, p=probs)
        checkin_sentiments.append(chosen)
        
    checkin_sentiments = np.array(checkin_sentiments)
    checkin_modifiers = np.array([modifier_map[c] for c in checkin_sentiments])
    
    # 2. Feature Engineering: Normalized Biomarker Indices (0.0 - 1.0)
    # Specified explicitly in page 4 of the PDF:
    index_doomscroll = (doomscroll_mins / 240.0 * 0.4) + (doomscroll_neg_ratio * 0.6)
    index_cyberbullying = (cyberbullying_toxicity / 100.0 * 0.6) + (hostile_cnt / 10.0 * 0.4)
    index_validation = (validation_check_freq / 30.0 * 0.5) + (del_rate * 0.5)
    index_social_comp = (influencer_mins / 180.0 * 0.4) + (upward_score * 0.6)
    index_sleep = (night_screen_mins / 240.0 * 0.5) + (sleep_latency_mins / 180.0 * 0.5)
    
    # Clip indices to reasonable domain bounds
    index_doomscroll = np.clip(index_doomscroll, 0.0, 1.2)
    index_cyberbullying = np.clip(index_cyberbullying, 0.0, 1.2)
    index_validation = np.clip(index_validation, 0.0, 1.2)
    index_social_comp = np.clip(index_social_comp, 0.0, 1.2)
    index_sleep = np.clip(index_sleep, 0.0, 1.2)
    
    # 3. Clinical Target Ground Truth Generation (5 Psychological Domains)
    
    # 3.1 PHQ-9 Mind Vitality (Depression Score 0 - 27)
    phq9_raw = (
        (index_doomscroll * 0.28) +
        (index_cyberbullying * 0.25) +
        (index_sleep * 0.25) +
        (index_social_comp * 0.14) +
        (index_validation * 0.08) +
        (checkin_modifiers * 0.20)
    )
    phq9_safe = np.clip(phq9_raw, 0.0, 1.5)
    phq9_scaled = 27.0 * (phq9_safe ** 1.15) + np.random.normal(0, 0.35, size=n_samples)
    score_phq9 = np.clip(np.round(phq9_scaled, 1), 0.0, 27.0)
    
    # 3.2 ST-5 (Perceived Stress Scale 0 - 15)
    st5_raw = (
        (index_cyberbullying * 0.35) +
        (index_validation * 0.25) +
        (index_sleep * 0.20) +
        (index_doomscroll * 0.20) +
        (checkin_modifiers * 0.15)
    )
    st5_safe = np.clip(st5_raw, 0.0, 1.5)
    st5_scaled = 15.0 * (st5_safe ** 1.10) + np.random.normal(0, 0.25, size=n_samples)
    score_st5 = np.clip(np.round(st5_scaled, 1), 0.0, 15.0)
    
    # 3.3 GAD-7 Calm Rhythm (Anxiety Score 0 - 21)
    gad7_raw = (
        (index_validation * 0.32) +
        (index_social_comp * 0.28) +
        (index_doomscroll * 0.22) +
        (index_sleep * 0.18) +
        (checkin_modifiers * 0.18)
    )
    gad7_safe = np.clip(gad7_raw, 0.0, 1.5)
    gad7_scaled = 21.0 * (gad7_safe ** 1.12) + np.random.normal(0, 0.30, size=n_samples)
    score_gad7 = np.clip(np.round(gad7_scaled, 1), 0.0, 21.0)
    
    # 3.4 Maslach Burnout Index (Burnout Score 0 - 100%)
    burnout_raw = (
        (index_sleep * 0.35) +
        (index_social_comp * 0.25) +
        (index_validation * 0.22) +
        (index_doomscroll * 0.18) +
        (checkin_modifiers * 0.22)
    )
    burnout_safe = np.clip(burnout_raw, 0.0, 1.5)
    burnout_scaled = 100.0 * (burnout_safe ** 1.10) + np.random.normal(0, 1.0, size=n_samples)
    score_burnout = np.clip(np.round(burnout_scaled, 1), 0.0, 100.0)
    
    # 3.5 Circadian Sleep Rhythm Disruption (0 - 100%)
    sleep_raw = (
        (index_sleep * 0.70) +
        (index_doomscroll * 0.20) +
        (checkin_modifiers * 0.15)
    )
    sleep_safe = np.clip(sleep_raw, 0.0, 1.5)
    sleep_scaled = 100.0 * (sleep_safe ** 1.05) + np.random.normal(0, 1.0, size=n_samples)
    score_sleep_disruption = np.clip(np.round(sleep_scaled, 1), 0.0, 100.0)
    
    # 4. Overall Risk Tier Classification (Clinical Tiers)
    risk_tiers = []
    for p, g, b in zip(score_phq9, score_gad7, score_burnout):
        if p >= 15.0 or g >= 15.0 or b >= 70.0:
            risk_tiers.append("Severe")
        elif p >= 10.0 or g >= 10.0 or b >= 45.0:
            risk_tiers.append("Moderate")
        elif p >= 5.0 or g >= 5.0 or b >= 25.0:
            risk_tiers.append("Mild")
        else:
            risk_tiers.append("Minimal")
            
    risk_tiers = np.array(risk_tiers)
    
    # 5. Root-Cause Culprit Diagnostic (Which behavior contributed most)
    culprits = []
    culprit_names = [
        "Doomscrolling & Negative Feed",
        "Cyberbullying & Toxicity Exposure",
        "Validation Seeking & Like Anxiety",
        "Social Comparison & Lifestyle Envy",
        "Late Night Screen & Sleep Deprivation"
    ]
    
    for d, c, v, s, sl in zip(index_doomscroll, index_cyberbullying, index_validation, index_social_comp, index_sleep):
        scores = [d, c, v, s, sl]
        idx = int(np.argmax(scores))
        culprits.append(culprit_names[idx])
        
    df = pd.DataFrame({
        # Raw Telemetry Features
        'doomscroll_mins': np.round(doomscroll_mins, 1),
        'doomscroll_neg_ratio': np.round(doomscroll_neg_ratio, 3),
        'cyberbullying_toxicity': np.round(cyberbullying_toxicity, 1),
        'hostile_cnt': hostile_cnt.astype(int),
        'validation_check_freq': validation_check_freq.astype(int),
        'del_rate': np.round(del_rate, 3),
        'influencer_mins': np.round(influencer_mins, 1),
        'upward_score': np.round(upward_score, 3),
        'night_screen_mins': np.round(night_screen_mins, 1),
        'sleep_latency_mins': np.round(sleep_latency_mins, 1),
        'checkin_sentiment': checkin_sentiments,
        'checkin_modifier': checkin_modifiers,
        
        # Engineered Normalized Indices (0.0 - 1.0)
        'index_doomscroll': np.round(index_doomscroll, 4),
        'index_cyberbullying': np.round(index_cyberbullying, 4),
        'index_validation': np.round(index_validation, 4),
        'index_social_comp': np.round(index_social_comp, 4),
        'index_sleep': np.round(index_sleep, 4),
        
        # Target Continuous Psychological Scores
        'score_phq9': score_phq9,
        'score_st5': score_st5,
        'score_gad7': score_gad7,
        'score_burnout': score_burnout,
        'score_sleep_disruption': score_sleep_disruption,
        
        # Categorical Classification Target & Diagnostic
        'risk_tier': risk_tiers,
        'root_cause_culprit': culprits
    })
    
    return df

if __name__ == '__main__':
    os.makedirs('ml_engine/data', exist_ok=True)
    df = generate_mindpulse_dataset(n_samples=10000, random_seed=42)
    output_path = 'ml_engine/data/mindpulse_telemetry_10k.csv'
    df.to_csv(output_path, index=False)
    print(f"Successfully generated {len(df):,} synthetic clinical scenarios to {output_path}")
    print(f"\nRisk Tier distribution:")
    print(df['risk_tier'].value_counts(normalize=True).round(4) * 100)
    print(f"\nNull check:\n{df.isnull().sum()}")
