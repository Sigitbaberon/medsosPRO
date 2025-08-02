
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { User, Transaction, TransactionType } from './types';

// Constants for localStorage keys
const USERS_DB_KEY = 'raxnet-users-db';
const CURRENT_USER_USERNAME_KEY = 'raxnet-current-user-username';
const TRANSACTIONS_STORAGE_KEY = 'raxnet-transactions';

export interface Notification {
  id: number;
  message: string;
  type: 'levelUp' | 'success' | 'error' | 'info';
  bonus?: number;
}

interface AuthContextType {
  user: User | null;
  notification: Notification | null;
  transactions: Transaction[];
  login: (username: string, password?: string, referralCode?: string) => Promise<string | null>;
  logout: () => void;
  updateCoinsBy: (delta: number, type: TransactionType, description: string) => void;
  updateUserStreak: () => number; // Returns coin bonus
  completeMainTask: (taskId: string, reward: number) => void;
  addXp: (amount: number) => void;
  clearNotification: () => void;
  showNotification: (message: string, type: Notification['type'], bonus?: number) => void;
  addTransaction: (type: TransactionType, description: string, amount: number, forUserId?: string) => void;
  incrementTasksCompleted: () => void;
  // Developer functions
  getAllUsers: () => User[];
  updateUserForAdmin: (originalUsername: string, updatedUserData: User) => string | null;
  deleteUserForAdmin: (username: string) => void;
  deleteAllUsersForAdmin: (usernames: string[]) => void;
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

const saveUsersToStorage = (users: Record<string, User>) => {
    try {
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
    } catch (error) {
        console.error("Failed to save users to localStorage", error);
    }
};

// Helpers for transactions
const getTransactionsFromStorage = (): Record<string, Transaction[]> => {
    try {
        const data = localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    } catch (error) {
        console.error("Failed to parse transactions from localStorage", error);
        return {};
    }
};

const saveTransactionsToStorage = (allTransactions: Record<string, Transaction[]>) => {
    try {
        localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(allTransactions));
    } catch (error) {
        console.error("Failed to save transactions to localStorage", error);
    }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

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

  // Effect to load transactions for the current user
  useEffect(() => {
    if (user) {
        const allTransactions = getTransactionsFromStorage();
        setTransactions(allTransactions[user.id] || []);
    } else {
        setTransactions([]);
    }
  }, [user]);
  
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

  const addTransaction = useCallback((type: TransactionType, description: string, amount: number, forUserId?: string) => {
    const targetUserId = forUserId || (user ? user.id : null);
    if (!targetUserId) return;

    const newTransaction: Transaction = {
        id: `txn_${new Date().getTime()}`,
        userId: targetUserId,
        type,
        description,
        amount,
        timestamp: new Date().toISOString(),
    };

    const allTransactions = getTransactionsFromStorage();
    const userTransactions = allTransactions[targetUserId] || [];
    const updatedTransactions = [newTransaction, ...userTransactions];

    allTransactions[targetUserId] = updatedTransactions;
    saveTransactionsToStorage(allTransactions);

    if (targetUserId === user?.id) {
        setTransactions(updatedTransactions);
    }
  }, [user]);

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
            addTransaction(TransactionType.LEVEL_UP_BONUS, `Bonus mencapai Level ${newLevel}`, levelUpBonus);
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
  }, [updateUserStateAndStorage, showNotification, addTransaction]);
  
  const updateCoinsBy = useCallback((delta: number, type: TransactionType, description: string) => {
      setUser(currentUser => {
          if (!currentUser) return null;
          const updatedUser = { ...currentUser, coins: currentUser.coins + delta };
          updateUserStateAndStorage(updatedUser);
          addTransaction(type, description, delta);
          return updatedUser;
      });
  }, [updateUserStateAndStorage, addTransaction]);

  const login = async (username: string, password?: string, referralCode?: string): Promise<string | null> => {
    const users = getUsersFromStorage();
    let userToLogin = users[username];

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
            tasksCompleted: 999,
        };
        if (!users['Sigit']) {
           users['Sigit'] = userToLogin;
        }
    } else if (userToLogin) {
        if (!userToLogin.password) {
            if (!password) return "Pengguna lama harus mengatur kata sandi.";
            userToLogin.password = password;
        } else if (userToLogin.password !== password) {
            return "Kata sandi salah.";
        }
    } else {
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
            tasksCompleted: 0,
        };
        
        if (referralCode) {
            const trimmedCode = referralCode.trim();
            const referrer = Object.values(users).find(u => u.referralCode === trimmedCode);
            if (referrer && referrer.id !== userToLogin.id) {
                const newUserBonus = 250;
                userToLogin.coins += newUserBonus;
                userToLogin.referredBy = referrer.id;
                addTransaction(TransactionType.REFERRAL_BONUS, `Bonus pendaftaran dari ${referrer.username}`, newUserBonus, userToLogin.id);
                
                const referrerBonus = 500;
                referrer.coins += referrerBonus;
                users[referrer.username] = referrer;
                addTransaction(TransactionType.REFERRAL_BONUS, `Bonus referral dari ${username}`, referrerBonus, referrer.id);
            }
        }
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
        
        if (coinBonus > 0) {
            const updatedUser: User = { ...currentUser, dailyStreak: newStreak, lastCompletionDate: today, coins: currentUser.coins + coinBonus };
            updateUserStateAndStorage(updatedUser);
            showNotification(`Bonus rentetan harian!`, 'success', coinBonus);
            addTransaction(TransactionType.STREAK_BONUS, `Bonus rentetan ${newStreak} hari`, coinBonus);
            return updatedUser;
        } else {
             const updatedUser: User = { ...currentUser, dailyStreak: newStreak, lastCompletionDate: today };
             updateUserStateAndStorage(updatedUser);
             return updatedUser;
        }
    });
    return coinBonus;
  }, [updateUserStateAndStorage, showNotification, addTransaction]);
  
  const completeMainTask = useCallback((taskId: string, reward: number) => {
    if (!user || user.completedMainTasks?.includes(taskId)) return;

    setUser(currentUser => {
        if (!currentUser) return null;
        const updatedUser = { 
            ...currentUser, 
            coins: currentUser.coins + reward, 
            completedMainTasks: [...(currentUser.completedMainTasks || []), taskId] 
        };
        updateUserStateAndStorage(updatedUser);
        addTransaction(TransactionType.MAIN_TASK_BONUS, `Bonus dari misi utama`, reward);
        addXp(Math.round(reward / 2));
        showNotification(`Misi Utama Selesai!`, 'success', reward);
        return updatedUser;
    });
  }, [user, addXp, updateUserStateAndStorage, showNotification, addTransaction]);

  const incrementTasksCompleted = useCallback(() => {
    setUser(currentUser => {
        if (!currentUser) return null;
        const updatedUser = { ...currentUser, tasksCompleted: (currentUser.tasksCompleted || 0) + 1 };
        updateUserStateAndStorage(updatedUser);
        return updatedUser;
    });
  }, [updateUserStateAndStorage]);

  // --- Admin Functions ---
  const getAllUsers = useCallback(() => {
    if (user?.role !== 'developer') return [];
    const users = getUsersFromStorage();
    return Object.values(users);
  }, [user]);

  const updateUserForAdmin = useCallback((originalUsername: string, updatedUserData: User) => {
    if (user?.role !== 'developer') return "Hanya developer yang bisa mengubah data.";
    const users = getUsersFromStorage();
    
    const originalUser = users[originalUsername];
    if (!originalUser) return `Pengguna dengan nama ${originalUsername} tidak ditemukan.`;

    if (originalUsername !== updatedUserData.username && users[updatedUserData.username]) {
        return `Username ${updatedUserData.username} sudah digunakan.`;
    }
    
    const coinDifference = updatedUserData.coins - originalUser.coins;
    if (coinDifference !== 0) {
        addTransaction(TransactionType.ADMIN_ADJUSTMENT, `Admin mengubah koin`, coinDifference, originalUser.id);
    }

    if (originalUsername !== updatedUserData.username) {
        delete users[originalUsername];
    }

    users[updatedUserData.username] = updatedUserData;
    saveUsersToStorage(users);
    
    if (user.username === originalUsername && originalUsername !== updatedUserData.username) {
        localStorage.setItem(CURRENT_USER_USERNAME_KEY, updatedUserData.username);
        setUser(updatedUserData);
    }
    
    return null;
  }, [user, addTransaction]);

  const deleteUserForAdmin = useCallback((username: string) => {
    if (user?.role !== 'developer' || user.username === username) return;
    const users = getUsersFromStorage();
    const userToDelete = users[username];

    if (userToDelete) {
        localStorage.removeItem(`raxnet_completed_tasks_${userToDelete.id}`);
        delete users[username];
        saveUsersToStorage(users);
    }
  }, [user]);
  
  const deleteAllUsersForAdmin = useCallback((usernames: string[]) => {
    if (user?.role !== 'developer') return;
    const users = getUsersFromStorage();
    
    usernames.forEach(username => {
        if (user.username !== username && users[username]) {
            localStorage.removeItem(`raxnet_completed_tasks_${users[username].id}`);
            delete users[username];
        }
    });

    saveUsersToStorage(users);
  }, [user]);


  return (
    <AuthContext.Provider value={{ user, notification, transactions, addTransaction, login, logout, updateCoinsBy, updateUserStreak, completeMainTask, addXp, clearNotification, showNotification, incrementTasksCompleted, getAllUsers, updateUserForAdmin, deleteUserForAdmin, deleteAllUsersForAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};