# Mind Heal JaI

Mind Heal JaI is a mental health screening and self-care companion app built with React Native (Expo) and a Python machine learning backend. It uses everyday smartphone usage patterns and a quick daily mood check-in to estimate mental health risk across five clinical scales, highlight the primary behavioral driver behind that risk, and suggest practical self-care steps.

This project is intended as an early-warning and self-awareness tool, not a replacement for professional psychiatric diagnosis or medical care.

---

## What It Tracks

Instead of asking users to fill out long questionnaires every week, the app combines a one-tap daily mood check-in with five passive digital behavior signals:

1. **Doomscrolling** (`doomscroll_mins`, `doomscroll_neg_ratio`) — time spent reading news or negative feeds continuously.
2. **Toxic Notifications** (`cyberbullying_toxicity`, `hostile_cnt`) — frequency and severity of hostile or abusive messages detected on-device.
3. **Validation Seeking** (`validation_check_freq`, `del_rate`) — repeated checking of likes/engagement and deleting posts with low interaction.
4. **Social Comparison** (`influencer_mins`, `upward_score`) — passive browsing of lifestyle and influencer content.
5. **Sleep Disruption** (`night_screen_mins`, `sleep_latency_mins`) — late-night screen usage and delay before falling asleep.

These inputs are combined with a 4-state daily check-in (`Great`, `Neutral`, `Tired`, `Overwhelmed`) to estimate scores across five standard scales:

- **Depression (PHQ-9):** 0-27
- **Perceived Stress (ST-5):** 0-15
- **Anxiety (GAD-7):** 0-21
- **Burnout (MBI-based index):** 0-100%
- **Sleep Disruption (PSQI-based index):** 0-21

---

## Normalized Feature Formulas

Raw telemetry values are normalized into five behavior indices before being passed to the models:

- `index_doomscroll = (doomscroll_mins / 240) * 0.4 + doomscroll_neg_ratio * 0.6`
- `index_cyberbullying = (cyberbullying_toxicity / 100) * 0.6 + (hostile_cnt / 10) * 0.4`
- `index_validation = (validation_check_freq / 30) * 0.5 + del_rate * 0.5`
- `index_social_comp = (influencer_mins / 180) * 0.4 + upward_score * 0.6`
- `index_sleep = (night_screen_mins / 240) * 0.5 + (sleep_latency_mins / 180) * 0.5`

Each index is clamped to `[0.0, 1.2]`.

---

## Privacy Approach

- Notification content is scanned locally on the device to compute toxicity scores rather than uploading chat logs or personal messages to an external server.
- Only aggregated behavioral metrics and computed scores are used for risk estimation, following PDPA data-minimization principles.

---

## Model Evaluation

The backend models were trained and evaluated on a synthetic dataset of 10,000 behavioral scenarios (7,000 train / 1,500 validation / 1,500 test):

| Model | Task | Test Metrics |
| :--- | :--- | :--- |
| Random Forest Regressor | Predicts 5 continuous domain scores | Clinical 3-scale (PHQ-9, ST-5, GAD-7): R2 = 0.8969, MAE = 0.6154, RMSE = 0.8697 |
| HistGradientBoosting Classifier | Classifies overall risk tier (`Minimal`, `Mild`, `Moderate`, `Severe`) | Accuracy = 91.53%, Macro F1 = 0.8563, Weighted F1 = 0.9137 |

---

## Tiered Care Flow

Recommendations in the app adjust based on the predicted risk tier:

- **Minimal / Mild:** Light reminders around screen-time limits, taking breaks, and winding down before sleep.
- **Moderate:** Guided CBT cognitive reframing prompts and an interactive 4-7-8 breathing timer.
- **Severe:** Direct escalation card with quick access to Thailand's Department of Mental Health 24/7 hotline (`1323`).

---

## Project Structure

- `Mind Heal Jai-iOS/` — Expo Router mobile and web app (TypeScript / React Native)
- `ml_engine/` — Data generator, model training script, saved models, and Flask API server
- `public/` — Static web prototype

---

## Running Locally

### 1. Train the ML models (optional if models already exist)

Make sure Python dependencies are installed (`pandas`, `numpy`, `scikit-learn`, `joblib`, `flask`, `flask-cors`), then run:

```bash
python ml_engine/generate_data.py
python ml_engine/train_models.py
```

### 2. Start the Flask API server

```bash
python ml_engine/api_server.py
```

The API and static web view will be available at `http://127.0.0.1:5000/`.

### 3. Run the Expo app

```bash
cd "Mind Heal Jai-iOS"
npm install
npx expo start --web
```
