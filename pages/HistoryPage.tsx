
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Transaction, TransactionType } from '../contexts/types';
import { CoinIcon } from '../components/icons/GenericIcons';

const TransactionIcon: React.FC<{ type: TransactionType, amount: number }> = ({ type, amount }) => {
    const isIncome = amount > 0;

    const renderIcon = () => {
        switch (type) {
            case TransactionType.TASK_CREATION: return '💸';
            case TransactionType.TASK_COMPLETION: return '🎉';
            case TransactionType.LEVEL_UP_BONUS: return '🌟';
            case TransactionType.STREAK_BONUS: return '🔥';
            case TransactionType.MAIN_TASK_BONUS: return '🏆';
            case TransactionType.COMMUNITY_GOAL_REWARD: return '🎁';
            case TransactionType.COMMUNITY_DONATION: return '🤝';
            case TransactionType.ADMIN_ADJUSTMENT: return '⚙️';
            default: return '💰';
        }
    }

    return <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-xl ${isIncome ? 'bg-green-500/10' : 'bg-red-500/10'}`}>{renderIcon()}</div>;
};

const TransactionRow: React.FC<{ transaction: Transaction }> = ({ transaction }) => {
    const isIncome = transaction.amount > 0;
    const amountColor = isIncome ? 'text-green-400' : 'text-red-400';
    const amountPrefix = isIncome ? '+' : '';

    return (
        <div className="flex items-center justify-between p-4 bg-dark-card border-b border-dark-surface hover:bg-dark-surface/30 transition-all duration-200">
            <div className="flex items-center gap-4 min-w-0">
                <TransactionIcon type={transaction.type} amount={transaction.amount} />
                <div className="min-w-0">
                    <p className="font-bold text-white truncate">{transaction.type}</p>
                    <p className="text-sm text-gray-400 truncate">{transaction.description}</p>
                </div>
            </div>
            <div className="text-right flex-shrink-0 ml-4">
                <p className={`font-extrabold text-lg flex items-center gap-1.5 justify-end ${amountColor}`}>
                    {amountPrefix}{transaction.amount.toLocaleString('id-ID')}
                    <CoinIcon className="w-5 h-5" />
                </p>
                <p className="text-xs text-gray-500">{new Date(transaction.timestamp).toLocaleString('id-ID')}</p>
            </div>
        </div>
    );
};


const HistoryPage: React.FC = () => {
    const { transactions } = useAuth();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold text-white">Riwayat Transaksi</h1>
                <p className="text-gray-400 mt-1">Lacak semua aktivitas koin Anda di sini.</p>
            </div>

            <div className="bg-dark-card border border-dark-surface rounded-xl shadow-lg overflow-hidden">
                {transactions.length > 0 ? (
                    <div className="divide-y divide-dark-surface">
                        {transactions.map(tx => <TransactionRow key={tx.id} transaction={tx} />)}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <p className="text-xl font-bold text-gray-400">Belum ada transaksi.</p>
                        <p className="text-gray-500 mt-2">Selesaikan atau buat tugas untuk memulai!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HistoryPage;