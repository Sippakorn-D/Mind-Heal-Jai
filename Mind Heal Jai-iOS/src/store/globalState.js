let defaultValues = {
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
  checkin_sentiment: 'neutral'
};

export const PRESETS = {
  'balanced': {
    name: '🌱 วันสุขภาพดี',
    values: { ...defaultValues, doomscroll_mins: 10, doomscroll_neg_ratio: 0.05, cyberbullying_toxicity: 0, hostile_cnt: 0, validation_check_freq: 2, del_rate: 0.0, influencer_mins: 10, upward_score: 0.1, night_screen_mins: 0, sleep_latency_mins: 5, checkin_sentiment: 'great' }
  },
  'doomscroll': {
    name: '📱 ติดฟีดข่าวลบ',
    values: { ...defaultValues, doomscroll_mins: 180, doomscroll_neg_ratio: 0.8, checkin_sentiment: 'tired' }
  },
  'insomnia': {
    name: '🌙 จอดึกตาค้าง',
    values: { ...defaultValues, night_screen_mins: 180, sleep_latency_mins: 120, checkin_sentiment: 'tired' }
  },
  'toxic': {
    name: '⚡ โดนคุกคาม',
    values: { ...defaultValues, cyberbullying_toxicity: 85, hostile_cnt: 10, checkin_sentiment: 'overwhelmed' }
  },
  'severe': {
    name: '⚠️ วิกฤตสะสม',
    values: { doomscroll_mins: 240, doomscroll_neg_ratio: 0.85, cyberbullying_toxicity: 90, hostile_cnt: 15, validation_check_freq: 50, del_rate: 0.5, influencer_mins: 180, upward_score: 0.9, night_screen_mins: 200, sleep_latency_mins: 150, checkin_sentiment: 'overwhelmed' }
  }
};

let state = { ...defaultValues };
let listeners = [];

export const getState = () => state;

export const setState = (newState) => {
  state = { ...state, ...newState };
  listeners.forEach(l => l(state));
};

export const subscribe = (fn) => {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter(l => l !== fn);
  };
};
