import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = 'onboarding_complete';
const BASELINE_KEY = 'baseline_answers';
const TOUR_KEY = 'app_tour_complete';

// Check if onboarding has been completed
export async function isOnboardingComplete() {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    return value === 'true';
  } catch {
    return false;
  }
}

// Mark onboarding as complete
export async function completeOnboarding() {
  try {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
  } catch (e) {
    console.warn('Failed to save onboarding state:', e);
  }
}

// Save baseline calibration answers
export async function saveBaselineAnswers(answers) {
  try {
    await AsyncStorage.setItem(BASELINE_KEY, JSON.stringify(answers));
  } catch (e) {
    console.warn('Failed to save baseline answers:', e);
  }
}

// Get baseline answers
export async function getBaselineAnswers() {
  try {
    const value = await AsyncStorage.getItem(BASELINE_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

// Check if app tour has been shown
export async function isAppTourComplete() {
  try {
    const value = await AsyncStorage.getItem(TOUR_KEY);
    return value === 'true';
  } catch {
    return false;
  }
}

// Mark app tour as complete
export async function completeAppTour() {
  try {
    await AsyncStorage.setItem(TOUR_KEY, 'true');
  } catch (e) {
    console.warn('Failed to save tour state:', e);
  }
}

// Reset app tour state so it can show again
export async function resetAppTour() {
  try {
    await AsyncStorage.removeItem(TOUR_KEY);
  } catch (e) {
    console.warn('Failed to reset tour state:', e);
  }
}

// Reset everything (for testing/debug)
export async function resetOnboarding() {
  try {
    await AsyncStorage.multiRemove([ONBOARDING_KEY, BASELINE_KEY, TOUR_KEY]);
  } catch (e) {
    console.warn('Failed to reset onboarding:', e);
  }
}
