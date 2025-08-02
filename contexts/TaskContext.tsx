
import React, { createContext, useState, useContext, useCallback, useEffect } from 'react';
import { Task, SocialPlatform, EngagementType, TransactionType } from './types';
import { useAuth } from './AuthContext';
import { useCommunity } from './CommunityContext';
import { PLATFORM_ENGAGEMENTS, SOCIAL_PLATFORMS } from '../constants';
import { getConfig } from '../pages/services/configService';


interface TaskContextType {
  tasks: Task[];
  userTasks: Task[];
  createTask: (platform: SocialPlatform, engagementType: EngagementType, url: string, quantity: number) => string | null;
  completeTask: (taskId: string) => { success: boolean; bonus: number };
  getCompletedTaskIds: () => string[];
  // Developer functions
  getAllTasks: () => Task[];
  createFakeTasks: (count: number) => void;
  deleteTaskForAdmin: (taskId: string) => void;
  deleteAllTasksForAdmin: (taskIds: string[]) => void;
}

// Mock initial tasks for the very first run if localStorage is empty
const initialTasks: Task[] = [
    { id: 'task_1', creatorId: 'user_abc', creatorUsername: 'KreatorKeren', platform: SocialPlatform.YouTube, engagementType: EngagementType.Subscribe, url: 'https://youtube.com', reward: 50, quantity: 10, completed: 3, totalCost: 550 },
    { id: 'task_2', creatorId: 'user_def', creatorUsername: 'BintangInsta', platform: SocialPlatform.Instagram, engagementType: EngagementType.Like, url: 'https://instagram.com', reward: 10, quantity: 20, completed: 15, totalCost: 220 },
];

const TaskContext = createContext<TaskContextType | null>(null);

const TASKS_STORAGE_KEY = 'raxnet-tasks';

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, updateCoinsBy, updateUserStreak, addXp, incrementTasksCompleted } = useAuth();
  const { incrementCommunityProgress } = useCommunity();
  
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const savedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
      if (savedTasks) return JSON.parse(savedTasks);
    } catch (error) {
      console.error("Gagal memuat tugas dari localStorage", error);
    }
    // Initialize with default tasks only if local storage is empty
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(initialTasks));
    return initialTasks;
  });

  useEffect(() => {
    try {
        localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error("Gagal menyimpan tugas ke localStorage", error);
    }
  }, [tasks]);

  const userTasks = tasks.filter(task => task.creatorId === user?.id);

  const getCompletedTaskIds = useCallback(() => {
    if (!user) return [];
    try {
      const completedIds = localStorage.getItem(`raxnet_completed_tasks_${user.id}`);
      return completedIds ? JSON.parse(completedIds) : [];
    } catch (error) {
      console.error("Gagal memuat ID tugas yang selesai", error);
      return [];
    }
  }, [user]);

  const createTask = useCallback((platform: SocialPlatform, engagementType: EngagementType, url: string, quantity: number): string | null => {
    if (!user) return "Pengguna belum masuk";
    
    const { coinRewards, platformFee } = getConfig();
    const rewardPerAction = coinRewards[engagementType];
    const costPerAction = Math.ceil(rewardPerAction * (1 + platformFee));
    const totalCost = costPerAction * quantity;

    if (user.coins < totalCost) {
      return "Koin tidak cukup!";
    }

    const newTask: Task = {
      id: `task_${new Date().getTime()}`,
      creatorId: user.id,
      creatorUsername: user.username,
      platform,
      engagementType,
      url,
      quantity,
      completed: 0,
      reward: rewardPerAction,
      totalCost,
    };

    setTasks(prevTasks => [newTask, ...prevTasks]);
    updateCoinsBy(-totalCost, TransactionType.TASK_CREATION, `Buat tugas ${engagementType} untuk ${platform}`);
    return null; // Success
  }, [user, updateCoinsBy]);

  const completeTask = useCallback((taskId: string): { success: boolean; bonus: number } => {
    if (!user) return { success: false, bonus: 0 };

    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return { success: false, bonus: 0 };
    
    const taskToComplete = tasks[taskIndex];
    if (taskToComplete.creatorId === user.id) return { success: false, bonus: 0 };

    const completedIds = getCompletedTaskIds();
    if (completedIds.includes(taskId)) return { success: false, bonus: 0 };

    const streakBonus = updateUserStreak();
    
    updateCoinsBy(taskToComplete.reward, TransactionType.TASK_COMPLETION, `Selesaikan tugas ${taskToComplete.engagementType}`);
    
    // Grant XP for completing the task
    const xpGained = Math.ceil(taskToComplete.reward / 4); // 25% of coin reward as XP
    addXp(xpGained);
    incrementTasksCompleted();

    try {
        localStorage.setItem(`raxnet_completed_tasks_${user.id}`, JSON.stringify([...completedIds, taskId]));
    } catch (error) {
        console.error("Gagal menyimpan ID tugas yang selesai", error);
    }
    
    incrementCommunityProgress();

    setTasks(prevTasks => {
        const newTasks = [...prevTasks];
        const taskToUpdate = newTasks[taskIndex];
        taskToUpdate.completed += 1;
        return newTasks;
    });

    return { success: true, bonus: streakBonus };
  }, [user, tasks, updateCoinsBy, getCompletedTaskIds, updateUserStreak, incrementCommunityProgress, addXp, incrementTasksCompleted]);
  
  // --- Admin Functions ---
  const getAllTasks = useCallback(() => {
    return tasks;
  }, [tasks]);

  const deleteTaskForAdmin = useCallback((taskId: string) => {
    if(user?.role !== 'developer') return;
    setTasks(prev => prev.filter(t => t.id !== taskId));
  }, [user]);

  const deleteAllTasksForAdmin = useCallback((taskIds: string[]) => {
    if (user?.role !== 'developer') return;
    setTasks(prev => prev.filter(t => !taskIds.includes(t.id)));
  }, [user]);

  const createFakeTasks = useCallback((count: number) => {
    if (user?.role !== 'developer') return;
    
    const { coinRewards, platformFee } = getConfig();
    const fakeUsernames = ['SultanSosmed', 'RatuKonten', 'EngageMaster', 'ViralVibes', 'ProPlayer'];
    const newFakeTasks: Task[] = [];
    
    for (let i = 0; i < count; i++) {
        const platform = SOCIAL_PLATFORMS[Math.floor(Math.random() * SOCIAL_PLATFORMS.length)];
        const availableEngagements = PLATFORM_ENGAGEMENTS[platform];
        const engagementType = availableEngagements[Math.floor(Math.random() * availableEngagements.length)];
        const quantity = Math.floor(Math.random() * 91) + 10; // 10-100
        const completed = Math.floor(Math.random() * quantity);
        const reward = coinRewards[engagementType];
        const totalCost = Math.ceil(reward * (1 + platformFee)) * quantity;
        
        const newTask: Task = {
            id: `fake_task_${new Date().getTime()}_${i}`,
            creatorId: `fake_user_${i}`,
            creatorUsername: fakeUsernames[Math.floor(Math.random() * fakeUsernames.length)],
            platform,
            engagementType,
            url: `https://www.${platform.toLowerCase()}.com/fakelink${i}`,
            quantity,
            completed,
            reward,
            totalCost,
        };
        newFakeTasks.push(newTask);
    }
    setTasks(prev => [...newFakeTasks, ...prev]);
  }, [user]);

  // FIX: Renamed variable to avoid confusion and ensure correct filtering.
  const availableTasksForUser = tasks.filter(t => {
      if (!user) return true;
      if (user.role === 'developer') return true; // Dev sees all
      if (t.creatorId === user.id) return false; // Hide user's own tasks
      if (t.completed >= t.quantity) return false; // Hide completed tasks
      if (getCompletedTaskIds().includes(t.id)) return false; // Hide tasks already done by user
      return true;
  });

  return (
    <TaskContext.Provider value={{ tasks: availableTasksForUser, userTasks, createTask, completeTask, getCompletedTaskIds, getAllTasks, createFakeTasks, deleteTaskForAdmin, deleteAllTasksForAdmin }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};