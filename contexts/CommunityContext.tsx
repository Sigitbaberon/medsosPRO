
import React, { createContext, useState, useContext, useCallback, useEffect } from 'react';
import { CommunityGoal, CommunityRewardClaim, TransactionType } from './types';
import { useAuth } from './AuthContext';

interface CommunityContextType {
  goal: CommunityGoal | null;
  isCompleted: boolean;
  isClaimed: boolean;
  incrementCommunityProgress: () => void;
  claimReward: () => void;
  donateToGoal: (amount: number) => void;
  // Admin functions
  setCommunityGoalForAdmin: (newGoal: CommunityGoal) => void;
  resetCommunityGoalForAdmin: () => void;
}

const CommunityContext = createContext<CommunityContextType | null>(null);

const GOAL_STORAGE_KEY = 'raxnet-community-goal';
const CLAIM_STORAGE_KEY = 'raxnet-community-claim';

const generateNewGoal = (): CommunityGoal => {
    const now = new Date();
    const deadline = new Date(now.setDate(now.getDate() + 7)); // 7-day deadline
    return {
        id: `goal_${new Date().getTime()}`,
        title: 'Misi Komunitas Mingguan',
        description: 'Selesaikan tugas bersama untuk mendapatkan hadiah besar!',
        target: 1000,
        current: 0,
        reward: 100,
        deadline: deadline.toISOString(),
        donations: [],
    }
};

export const CommunityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, updateCoinsBy } = useAuth();
    const [goal, setGoal] = useState<CommunityGoal | null>(null);
    const [claim, setClaim] = useState<CommunityRewardClaim | null>(null);

    useEffect(() => {
        try {
            const savedGoal = localStorage.getItem(GOAL_STORAGE_KEY);
            if (savedGoal) {
                const parsedGoal: CommunityGoal = JSON.parse(savedGoal);
                if (new Date(parsedGoal.deadline) < new Date()) {
                    const newGoal = generateNewGoal();
                    setGoal(newGoal);
                    localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(newGoal));
                    localStorage.removeItem(CLAIM_STORAGE_KEY); 
                } else {
                    // Ensure donations array exists for older data
                    if (!parsedGoal.donations) {
                        parsedGoal.donations = [];
                    }
                    setGoal(parsedGoal);
                }
            } else {
                const newGoal = generateNewGoal();
                setGoal(newGoal);
                localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(newGoal));
            }
        } catch (e) {
            console.error("Failed to handle community goal in storage", e);
        }

        try {
            const savedClaim = localStorage.getItem(CLAIM_STORAGE_KEY);
            if(savedClaim) {
                setClaim(JSON.parse(savedClaim));
            }
        } catch(e) {
            console.error("Failed to load claims", e);
        }
    }, []);

    const updateGoalInStorage = (updatedGoal: CommunityGoal) => {
        setGoal(updatedGoal);
        localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(updatedGoal));
    }

    const updateClaimInStorage = (updatedClaim: CommunityRewardClaim) => {
        setClaim(updatedClaim);
        localStorage.setItem(CLAIM_STORAGE_KEY, JSON.stringify(updatedClaim));
    }
    
    const isCompleted = goal ? goal.current >= goal.target : false;
    const isClaimed = isCompleted && user && claim ? claim.goalId === goal.id && claim.claimedBy.includes(user.id) : false;

    const incrementCommunityProgress = useCallback(() => {
        setGoal(currentGoal => {
            if (!currentGoal || currentGoal.current >= currentGoal.target) return currentGoal;

            const updatedGoal = { ...currentGoal, current: currentGoal.current + 1 };
            updateGoalInStorage(updatedGoal);
            return updatedGoal;
        });
    }, []);

    const claimReward = useCallback(() => {
        if (!user || !goal || !isCompleted || isClaimed) return;

        updateCoinsBy(goal.reward, TransactionType.COMMUNITY_GOAL_REWARD, `Hadiah dari Misi Komunitas`);

        const newClaim: CommunityRewardClaim = claim && claim.goalId === goal.id 
            ? { ...claim, claimedBy: [...claim.claimedBy, user.id] }
            : { goalId: goal.id, claimedBy: [user.id] };
        
        updateClaimInStorage(newClaim);
    }, [user, goal, isCompleted, isClaimed, updateCoinsBy, claim]);

    const donateToGoal = useCallback((amount: number) => {
        if (!user || !goal || user.coins < amount || amount <= 0 || isCompleted) return;

        updateCoinsBy(-amount, TransactionType.COMMUNITY_DONATION, `Donasi untuk Misi Komunitas`);
        
        const contribution = Math.ceil(amount * 0.5); // 1 coin = 0.5 progress

        setGoal(currentGoal => {
            if (!currentGoal) return null;

            // Update donations list
            const existingDonationIndex = currentGoal.donations.findIndex(d => d.userId === user.id);
            let newDonations = [...currentGoal.donations];

            if (existingDonationIndex > -1) {
                newDonations[existingDonationIndex].amount += amount;
            } else {
                newDonations.push({ userId: user.id, username: user.username, amount });
            }

            const updatedGoal = { 
                ...currentGoal, 
                current: currentGoal.current + contribution,
                donations: newDonations
            };

            updateGoalInStorage(updatedGoal);
            return updatedGoal;
        });

    }, [user, goal, isCompleted, updateCoinsBy]);
    
    // --- Admin Functions ---
    const setCommunityGoalForAdmin = useCallback((newGoal: CommunityGoal) => {
        if(user?.role !== 'developer') return;
        updateGoalInStorage(newGoal);
    }, [user]);

    const resetCommunityGoalForAdmin = useCallback(() => {
        if(user?.role !== 'developer') return;
        const newGoal = generateNewGoal();
        updateGoalInStorage(newGoal);
        localStorage.removeItem(CLAIM_STORAGE_KEY);
        setClaim(null);
    }, [user]);

    return (
        <CommunityContext.Provider value={{ goal, isCompleted, isClaimed, incrementCommunityProgress, claimReward, donateToGoal, setCommunityGoalForAdmin, resetCommunityGoalForAdmin }}>
            {children}
        </CommunityContext.Provider>
    );
};


export const useCommunity = (): CommunityContextType => {
    const context = useContext(CommunityContext);
    if (!context) {
        throw new Error('useCommunity must be used within a CommunityProvider');
    }
    return context;
};