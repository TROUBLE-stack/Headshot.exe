import { HistoryItem, DeviceProfileData } from '../types';

const HISTORY_KEY = 'headshot_exe_history';
const PROFILE_KEY = 'headshot_exe_profile';

// --- History Management ---

export const getHistory = (): HistoryItem[] => {
    try {
        const itemsJSON = localStorage.getItem(HISTORY_KEY);
        return itemsJSON ? JSON.parse(itemsJSON) : [];
    } catch (error) {
        console.error("Failed to parse history from localStorage", error);
        return [];
    }
};

export const addHistoryItem = (item: Omit<HistoryItem, 'id'>): void => {
    try {
        const history = getHistory();
        const newItem: HistoryItem = { ...item, id: new Date().toISOString() + Math.random() };
        const updatedHistory = [newItem, ...history].slice(0, 50); // Keep latest 50 items
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
    } catch (error) {
        console.error("Failed to save history item to localStorage", error);
    }
};

export const clearHistory = (): void => {
    try {
        localStorage.removeItem(HISTORY_KEY);
    } catch (error) {
        console.error("Failed to clear history from localStorage", error);
    }
};

// --- Device Profile Management ---

export const getDeviceProfile = (): DeviceProfileData | null => {
    try {
        const profileJSON = localStorage.getItem(PROFILE_KEY);
        return profileJSON ? JSON.parse(profileJSON) : null;
    } catch (error) {
        console.error("Failed to parse device profile from localStorage", error);
        return null;
    }
};

export const saveDeviceProfile = (profile: DeviceProfileData): void => {
    try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch (error) {
        console.error("Failed to save device profile to localStorage", error);
    }
};

export const clearDeviceProfile = (): void => {
    try {
        localStorage.removeItem(PROFILE_KEY);
    } catch (error) {
        console.error("Failed to clear device profile from localStorage", error);
    }
};