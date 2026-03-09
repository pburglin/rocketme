import CryptoJS from 'crypto-js';

const STORAGE_KEY = 'rocketme_encrypted_data';
const PROFILE_INFO_KEY = 'rocketme_profile_info';

export const encryptData = (data: any, password: string): string => {
  return CryptoJS.AES.encrypt(JSON.stringify(data), password).toString();
};

export const decryptData = (encryptedData: string, password: string): any | null => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, password);
    const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedText);
  } catch (error) {
    console.error('Decryption failed:', error);
    return null;
  }
};

export const saveToLocal = (encryptedData: string) => {
  localStorage.setItem(STORAGE_KEY, encryptedData);
};

export const getFromLocal = (): string | null => {
  return localStorage.getItem(STORAGE_KEY);
};

export const clearLocal = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(PROFILE_INFO_KEY);
};

// Store profile info separately for quick display without decryption
export const saveProfileInfo = (name: string, email: string) => {
  localStorage.setItem(PROFILE_INFO_KEY, JSON.stringify({ name, email }));
};

// Get profile info without requiring password
export const getProfileInfo = (): { name: string; email: string } | null => {
  const info = localStorage.getItem(PROFILE_INFO_KEY);
  if (info) {
    try {
      return JSON.parse(info);
    } catch {
      return null;
    }
  }
  return null;
};

// Check if user has existing profile
export const hasExistingProfile = (): boolean => {
  return !!localStorage.getItem(STORAGE_KEY);
};
