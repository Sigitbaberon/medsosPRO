
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { User } from '../../contexts/types';

// Constants for localStorage keys
const USERS_DB_KEY = 'raxnet-users-db';
const CURRENT_USER_USERNAME_KEY = 'raxnet-current-user-username';

export interface Notification {
  id: number;
  message: string;
  type: 'levelUp' | 'success' | 'error' | 'info';
  bonus?: number;
}

interface AuthContextType {
  user: User | null;
  notification: Notification | null;
  login: (username: string, password?: string, referralCode?: string) => Promise<string | null>;
  logout: () => void;
  updateCoinsBy: (delta: number) => void;
  updateUserStreak: () => number; // Returns coin bonus
  completeMainTask: (taskId: string, reward: number) => void;
  addXp: (amount: number) => void;
  clearNotification: () => void;
  // Developer functions
  getAllUsers: () => User[];
  updateUserForAdmin: (originalUsername: string, updatedUserData: User) => string | null;
  deleteUserForAdmin: (username: string) => void;
  deleteAllUsersForAdmin: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Helper to get all users from storage.
const getUsersFromStorage = (): Record<string, User> => {
    try {
        const usersData = localStorage.getItem(USERS_DB_KEY);
        return usersData ? JSON.parse(usersData) : {};
    } catch (error) {
        console.error("Failed to parse users from localStorage", error);
        return {};
    }
};

// Helper to save all users to storage.
const saveUsersToStorage = (users: Record<string, User>) => {
    try {
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
    } catch (error) {
        console.error("Failed to save users to localStorage", error);
    }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);

  // On initial app load, check for a logged-in user session.
  useEffect(() => {
    const currentUsername = localStorage.getItem(CURRENT_USER_USERNAME_KEY);
    if (currentUsername) {
      const users = getUsersFromStorage();
      const sessionUser = users[currentUsername];
      if (sessionUser) {
        // Data validation for users created before new features
        if (typeof sessionUser.dailyStreak === 'undefined') sessionUser.dailyStreak = 0;
        if (typeof sessionUser.lastCompletionDate === 'undefined') sessionUser.lastCompletionDate = '';
        if (typeof sessionUser.completedMainTasks === 'undefined') sessionUser.completedMainTasks = [];
        if (typeof sessionUser.role === 'undefined') sessionUser.role = 'user';
        if (typeof sessionUser.level === 'undefined') sessionUser.level = 1;
        if (typeof sessionUser.xp === 'undefined') sessionUser.xp = 0;
        if (typeof sessionUser.referralCode === 'undefined') sessionUser.referralCode = sessionUser.username.toUpperCase() + new Date().getTime().toString(36).slice(-4);
        if (typeof sessionUser.tasksCompleted === 'undefined') sessionUser.tasksCompleted = 0;
        setUser(sessionUser);
      } else {
        localStorage.removeItem(CURRENT_USER_USERNAME_KEY);
      }
    }
  }, []);
  
  const showNotification = useCallback((message: string, type: Notification['type'], bonus?: number) => {
    setNotification({ id: Date.now(), message, type, bonus });
  }, []);

  const clearNotification = useCallback(() => setNotification(null), []);

  const updateUserStateAndStorage = useCallback((updatedUser: User) => {
    const users = getUsersFromStorage();
    users[updatedUser.username] = updatedUser;
    saveUsersToStorage(users);
    setUser(updatedUser);
  }, []);

  const addXp = useCallback((amount: number) => {
    setUser(currentUser => {
        if (!currentUser) return null;
        
        let newXp = currentUser.xp + amount;
        let newLevel = currentUser.level;
        let xpForNextLevel = newLevel * 150;
        let levelUpBonus = 0;
  
        if(newXp >= xpForNextLevel && newLevel < 99) { // Cap level at 99
            newLevel += 1;
            newXp -= xpForNextLevel;
            levelUpBonus = newLevel * 100;
            showNotification(`Anda naik ke Level ${newLevel}!`, 'levelUp', levelUpBonus);
        }
        
        const updatedUser: User = {
            ...currentUser,
            level: newLevel,
            xp: newXp,
            coins: currentUser.coins + levelUpBonus,
        };
        
        updateUserStateAndStorage(updatedUser);
        return updatedUser;
    });
  }, [updateUserStateAndStorage, showNotification]);

  const login = async (username: string, password?: string, referralCode?: string): Promise<string | null> => {
    const users = getUsersFromStorage();
    let userToLogin = users[username];

    // Developer Login
    if (username === 'Sigit' && password === 'Setiadi') {
        userToLogin = users['Sigit'] || {
            id: 'user_sigit',
            username: 'Sigit',
            password: 'Setiadi',
            role: 'developer',
            coins: 999999,
            dailyStreak: 99,
            level: 99,
            xp: 0,
            lastCompletionDate: '',
            completedMainTasks: [],
            referralCode: 'DEV001',
            tasksCompleted: 999
        };
        if (!users['Sigit']) {
           users['Sigit'] = userToLogin;
        }
    } else if (userToLogin) { // Existing user
        if (!userToLogin.password) { // User from old system, set their new password
            if (!password) return "Pengguna lama harus mengatur kata sandi.";
            userToLogin.password = password;
        } else if (userToLogin.password !== password) {
            return "Kata sandi salah.";
        }
    } else { // New user (Registration)
        if (!password) return "Pendaftaran memerlukan kata sandi.";
        userToLogin = { 
            id: `user_${new Date().getTime()}`,
            username, 
            password,
            role: 'user',
            coins: 1000,
            dailyStreak: 0,
            lastCompletionDate: '',
            completedMainTasks: [],
            level: 1,
            xp: 0,
            referralCode: username.toUpperCase() + new Date().getTime().toString(36).slice(-4),
            tasksCompleted: 0
        };
    }
    
    // Data validation for older accounts
    if (typeof userToLogin.role === 'undefined') userToLogin.role = 'user';
    if (typeof userToLogin.level === 'undefined') userToLogin.level = 1;
    if (typeof userToLogin.xp === 'undefined') userToLogin.xp = 0;
    if (typeof userToLogin.referralCode === 'undefined') userToLogin.referralCode = userToLogin.username.toUpperCase() + new Date().getTime().toString(36).slice(-4);
    if (typeof userToLogin.tasksCompleted === 'undefined') userToLogin.tasksCompleted = 0;
    
    users[username] = userToLogin;
    saveUsersToStorage(users);
    localStorage.setItem(CURRENT_USER_USERNAME_KEY, username);
    setUser(userToLogin);
    return null;
  };

  const logout = () => {
    localStorage.removeItem(CURRENT_USER_USERNAME_KEY);
    setUser(null);
  };

  const updateCoinsBy = useCallback((delta: number) => {
    setUser(currentUser => {
        if (!currentUser) return null;
        const updatedUser = { ...currentUser, coins: currentUser.coins + delta };
        updateUserStateAndStorage(updatedUser);
        return updatedUser;
    });
  }, [updateUserStateAndStorage]);

  const updateUserStreak = useCallback(() => {
    let coinBonus = 0;
    setUser(currentUser => {
        if (!currentUser) return null;

        const today = new Date().toDateString();
        if (currentUser.lastCompletionDate === today) return currentUser;

        const yesterday = new Date(Date.now() - 86400000).toDateString();
        let newStreak = currentUser.dailyStreak ?? 0;

        if (currentUser.lastCompletionDate === yesterday) newStreak += 1;
        else newStreak = 1;

        if (newStreak >= 7) coinBonus = 50;
        else if (newStreak >= 3) coinBonus = 20;

        const updatedUser: User = { ...currentUser, dailyStreak: newStreak, lastCompletionDate: today, coins: currentUser.coins + coinBonus };
        updateUserStateAndStorage(updatedUser);
        
        if (coinBonus > 0) {
            showNotification(`Bonus rentetan harian!`, 'success', coinBonus);
        }

        return updatedUser;
    });
    return coinBonus;
  }, [updateUserStateAndStorage, showNotification]);
  
  const completeMainTask = useCallback((taskId: string, reward: number) => {
    if (!user || user.completedMainTasks?.includes(taskId)) return;
    
    const updatedUser: User = { 
      ...user, 
      coins: user.coins + reward, 
      completedMainTasks: [...(user.completedMainTasks || []), taskId] 
    };
    
    updateUserStateAndStorage(updatedUser);
    // Big XP for main task
    addXp(Math.round(reward / 2));
    showNotification(`Misi Utama Selesai!`, 'success', reward);

  }, [user, addXp, updateUserStateAndStorage, showNotification]);

  // --- Admin Functions ---
  const getAllUsers = useCallback(() => {
    if (user?.role !== 'developer') return [];
    const users = getUsersFromStorage();
    return Object.values(users).filter(u => u.role !== 'developer');
  }, [user]);

  const updateUserForAdmin = useCallback((originalUsername: string, updatedUserData: User) => {
    if (user?.role !== 'developer') return "Hanya developer yang bisa mengubah data.";
    const users = getUsersFromStorage();
    
    if (!users[originalUsername]) return `Pengguna dengan nama ${originalUsername} tidak ditemukan.`;

    // Check if new username is taken by another user
    if (originalUsername !== updatedUserData.username && users[updatedUserData.username]) {
        return `Username ${updatedUserData.username} sudah digunakan.`;
    }

    // If username changes, remove the old entry
    if (originalUsername !== updatedUserData.username) {
        delete users[originalUsername];
    }

    users[updatedUserData.username] = updatedUserData;
    saveUsersToStorage(users);
    
    // If the developer is editing their own account and changes their username, update the session key
    if (user.username === originalUsername && originalUsername !== updatedUserData.username) {
        localStorage.setItem(CURRENT_USER_USERNAME_KEY, updatedUserData.username);
        setUser(updatedUserData);
    }
    
    return null;
  }, [user]);

  const deleteUserForAdmin = useCallback((username: string) => {
    if (user?.role !== 'developer') return;
    const users = getUsersFromStorage();
    const userToDelete = users[username];

    if (userToDelete) {
        // Clean up associated data like completed tasks
        localStorage.removeItem(`raxnet_completed_tasks_${userToDelete.id}`);
        delete users[username];
        saveUsersToStorage(users);
    }
  }, [user]);
  
  const deleteAllUsersForAdmin = useCallback(() => {
    if (user?.role !== 'developer') return;
    let users = getUsersFromStorage();
    let devAccount = null;

    if (user.username && users[user.username]) {
        devAccount = users[user.username];
    }
    
    // Clear all user-related data from localStorage
     Object.keys(localStorage).forEach(key => {
        if (key.startsWith('raxnet_completed_tasks_')) {
            localStorage.removeItem(key);
        }
    });

    // Reset users database, keeping only the developer account
    const newUsersDb = devAccount ? { [devAccount.username]: devAccount } : {};
    saveUsersToStorage(newUsersDb);
    
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, notification, login, logout, updateCoinsBy, updateUserStreak, completeMainTask, addXp, clearNotification, getAllUsers, updateUserForAdmin, deleteUserForAdmin, deleteAllUsersForAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
