export const COLORS = {
  bgBase: '#07090e',
  bgSurface: '#0e121b',
  bgElevated: '#151a26',
  bgGlass: 'rgba(22,29,46,0.75)',
  borderSubtle: 'rgba(255,255,255,0.08)',
  borderAccent: 'rgba(0,242,254,0.3)',
  textPrimary: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  cyan: '#00f2fe',
  emerald: '#10b981',
  purple: '#8b5cf6',
  amber: '#f59e0b',
  rose: '#f43f5e',
  indigo: '#6366f1'
};

export const FONTS = {
  heading: 'System',
  body: 'System'
};

export const DOMAIN_CONFIG = [
  { key: 'phq9', label_th: 'ภาวะซึมเศร้า', label_en: 'Depression', color: COLORS.cyan, icon: 'fitness', maxScore: 27 },
  { key: 'st5', label_th: 'ความเครียด', label_en: 'Stress', color: COLORS.amber, icon: 'flash', maxScore: 15 },
  { key: 'gad7', label_th: 'วิตกกังวล', label_en: 'Anxiety', color: COLORS.purple, icon: 'shield-half', maxScore: 21 },
  { key: 'burnout', label_th: 'ภาวะหมดไฟ', label_en: 'Burnout', color: COLORS.rose, icon: 'flame', maxScore: 100 },
  { key: 'sleep', label_th: 'วงจรการนอน', label_en: 'Sleep Disruption', color: COLORS.indigo, icon: 'moon', maxScore: 100 }
];
