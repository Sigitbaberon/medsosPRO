
import React, { createContext, useState, useContext, useCallback, useEffect } from 'react';
import { Transaction, TransactionType } from './types';
import { useAuth } from './AuthContext';

interface TransactionContextType {
  transactions: Transaction[];
  addTransaction: (type: TransactionType, description: string, amount: number, forUserId?: string) => void;
}

const TransactionContext = createContext<TransactionContextType | null>(null);

const TRANSACTIONS_STORAGE_KEY = 'raxnet-transactions';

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

export const TransactionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    useEffect(() => {
        if (user) {
            const allTransactions = getTransactionsFromStorage();
            setTransactions(allTransactions[user.id] || []);
        } else {
            setTransactions([]);
        }
    }, [user]);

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

        // If the transaction is for the current user, update the state
        if (targetUserId === user?.id) {
            setTransactions(updatedTransactions);
        }

    }, [user]);

    return (
        <TransactionContext.Provider value={{ transactions, addTransaction }}>
            {children}
        </TransactionContext.Provider>
    );
};

export const useTransactions = (): TransactionContextType => {
    const context = useContext(TransactionContext);
    if (!context) {
        throw new Error('useTransactions must be used within a TransactionProvider');
    }
    return context;
};