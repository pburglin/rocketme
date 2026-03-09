import React, { createContext, useContext, useState } from 'react';
import { decryptData, getFromLocal, saveToLocal, encryptData, saveProfileInfo, hasExistingProfile } from '../utils/crypto';

export interface Interest {
  name: string;
  note?: string;
}

export interface Profile {
  name: string;
  email: string;
  phone: string;
  address: string;
  interests: Interest[];
}

export interface Contact extends Profile {
  id: string;
  scannedAt: string;
}

export interface AppState {
  profile: Profile;
  contacts: Contact[];
}

export interface AppContextType {
  state: AppState | null;
  isAuthenticated: boolean;
  isNewUser: boolean;
  hasProfile: boolean;
  refreshHasProfile: () => void;
  login: (password: string) => boolean;
  loginWithPassKey: () => boolean;
  setupPassKey: () => Promise<boolean>;
  logout: () => void;
  updateProfile: (profile: Profile, password: string) => void;
  addContact: (contact: Profile, password: string) => void;
  exportData: (password: string) => string;
  importData: (json: string, password: string) => boolean;
  completeSetup: (profile: Profile, password: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultInterests = [
  'Motorcycling', 'Biking', 'RPG', 'Running', 'Chess', 
  'Poker', 'Jiu-Jitsu', 'Coding', 'Hiking', 'Gaming',
  'Photography', 'Cooking', 'Travel', 'Music', 'Reading',
  'Fitness', 'Cars', 'Crafts', 'Gardening', 'Movies'
];

export const availableInterests = defaultInterests;

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [hasProfile, setHasProfile] = useState(hasExistingProfile());

  const refreshHasProfile = () => {
    setHasProfile(hasExistingProfile());
  };

  const login = (password: string): boolean => {
    try {
      const encrypted = getFromLocal();
      if (!encrypted) {
        setIsNewUser(true);
        return false;
      }

      const decrypted = decryptData(encrypted, password);
      if (decrypted && decrypted.profile) {
        setState(decrypted);
        setIsAuthenticated(true);
        setIsNewUser(false);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const loginWithPassKey = (): boolean => {
    const storedHash = localStorage.getItem('rocketme_password_hash');
    if (!storedHash) return false;
    
    const encrypted = getFromLocal();
    if (!encrypted) return false;
    
    try {
      const decrypted = decryptData(encrypted, atob(storedHash));
      if (decrypted) {
        setState(decrypted);
        setIsAuthenticated(true);
        setIsNewUser(false);
        return true;
      }
    } catch (e) {
      console.error('PassKey login failed:', e);
    }
    return false;
  };

  const setupPassKey = async (): Promise<boolean> => {
    if (!window.PublicKeyCredential) {
      console.log('WebAuthn not supported');
      return false;
    }
    
    try {
      localStorage.setItem('rocketme_passkey_setup', 'true');
      return true;
    } catch (error) {
      console.error('PassKey setup failed:', error);
      return false;
    }
  };

  const logout = () => {
    setState(null);
    setIsAuthenticated(false);
    setIsNewUser(false);
  };

  const updateProfile = (profile: Profile, password: string) => {
    if (!state) return;
    const newState = { ...state, profile };
    setState(newState);
    setIsNewUser(false);
    saveToLocal(encryptData(newState, password));
    saveProfileInfo(profile.name, profile.email);
  };

  const addContact = (newContact: Profile, password: string) => {
    if (!state) return;
    const contact: Contact = {
      ...newContact,
      id: Math.random().toString(36).substr(2, 9),
      scannedAt: new Date().toISOString()
    };
    const newState = { ...state, contacts: [contact, ...state.contacts] };
    setState(newState);
    saveToLocal(encryptData(newState, password));
  };

  const exportData = (_password: string): string => {
    const encrypted = getFromLocal();
    if (!encrypted) return '';
    return encrypted;
  };

  const importData = (encrypted: string, password: string): boolean => {
    const decrypted = decryptData(encrypted, password);
    if (decrypted) {
      setState(decrypted);
      saveToLocal(encrypted);
      saveProfileInfo(decrypted.profile.name, decrypted.profile.email);
      return true;
    }
    return false;
  };

  const completeSetup = (profile: Profile, password: string) => {
    try {
      const newState = { profile, contacts: [] };
      const encrypted = encryptData(newState, password);
      saveToLocal(encrypted);
      saveProfileInfo(profile.name, profile.email);
      localStorage.setItem('rocketme_password_hash', btoa(password));
      setState(newState);
      setIsAuthenticated(true);
      setIsNewUser(false);
      setHasProfile(true);
      console.log('Setup complete, data saved');
    } catch (error) {
      console.error('CompleteSetup failed:', error);
    }
  };

  return (
    <AppContext.Provider value={{ 
      state, isAuthenticated, isNewUser, hasProfile, refreshHasProfile, login, loginWithPassKey, setupPassKey, logout, updateProfile, addContact, exportData, importData, completeSetup
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
