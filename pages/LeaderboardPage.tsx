
import React, { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCommunity } from '../contexts/CommunityContext';
import { User } from '../contexts/types';
import { LeaderboardIcon, CoinIcon } from '../components/icons/GenericIcons';

type LeaderboardTab = 'level' | 'tasks' | 'donors';

const TabButton: React.FC<{ name: LeaderboardTab; label: string; activeTab: LeaderboardTab; onClick: (name: LeaderboardTab) => void; }> = ({ name, label, activeTab, onClick }) => (
    <button
        onClick={() => onClick(name)}
        className={`px-4 sm:px-6 py-3 font-bold text-sm sm:text-base transition-all duration-300 rounded-t-lg ${
            activeTab === name
                ? 'bg-dark-card text-brand-primary border-b-2 border-brand-primary'
                : 'bg-dark-surface text-gray-400 hover:text-white'
        }`}
    >
        {label}
    </button>
);

const RankItem: React.FC<{ rank: number; user: any; value: string; isCurrentUser: boolean }> = ({ rank, user, value, isCurrentUser }) => {
    const rankColor = rank === 1 ? 'border-accent-gold' : rank === 2 ? 'border-gray-400' : rank === 3 ? 'border-yellow-700' : 'border-dark-surface';
    const rankTextColor = rank === 1 ? 'text-accent-gold' : rank === 2 ? 'text-gray-300' : rank === 3 ? 'text-yellow-600' : 'text-brand-primary';

    return (
        <div className={`flex items-center p-4 rounded-xl border-2 transition-all duration-300 ${isCurrentUser ? 'bg-brand-primary/20 border-brand-primary shadow-lg' : `bg-dark-surface/50 ${rankColor}`}`}>
            <div className={`w-10 h-10 flex-shrink-0 flex items-center justify-center text-2xl font-extrabold ${rankTextColor}`}>
                {rank}
            </div>
            <div className="flex-grow mx-4 min-w-0">
                <p className="font-bold text-white truncate text-lg">{user.username}</p>
            </div>
            <div className="text-right flex-shrink-0">
                <p className="font-extrabold text-white text-xl">{value}</p>
            </div>
        </div>
    )
};


const LeaderboardPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<LeaderboardTab>('level');
    const { user: currentUser, getAllUsers } = useAuth();
    const { goal } = useCommunity();

    const allUsers = useMemo(() => getAllUsers().filter(u => u.role !== 'developer'), [getAllUsers]);

    const levelLeaderboard = useMemo(() => {
        return [...allUsers].sort((a, b) => {
            if (b.level !== a.level) return b.level - a.level;
            return b.xp - a.xp;
        }).slice(0, 50);
    }, [allUsers]);

    const taskLeaderboard = useMemo(() => {
        return [...allUsers].sort((a, b) => b.tasksCompleted - a.tasksCompleted).slice(0, 50);
    }, [allUsers]);

    const donorLeaderboard = useMemo(() => {
        if (!goal || !goal.donations) return [];
        return [...goal.donations].sort((a, b) => b.amount - a.amount).slice(0, 50);
    }, [goal]);

    const renderLeaderboard = () => {
        let data: any[] = [];
        let valueKey: string = '';
        let valueSuffix = '';

        switch (activeTab) {
            case 'level':
                data = levelLeaderboard;
                valueKey = 'level';
                valueSuffix = ' LVL';
                break;
            case 'tasks':
                data = taskLeaderboard;
                valueKey = 'tasksCompleted';
                valueSuffix = ' Tugas';
                break;
            case 'donors':
                data = donorLeaderboard;
                valueKey = 'amount';
                valueSuffix = ''; // Amount already has coin icon
                break;
        }

        return (
            <div className="space-y-3">
                {data.length > 0 ? data.map((item, index) => (
                    <RankItem
                        key={item.id || item.userId}
                        rank={index + 1}
                        user={item}
                        value={`${item[valueKey].toLocaleString('id-ID')}${valueSuffix}`}
                        isCurrentUser={currentUser?.id === (item.id || item.userId)}
                    />
                )) : (
                    <div className="text-center py-16 text-gray-500">
                        <p className="font-bold text-lg">Data belum tersedia.</p>
                        <p>Jadilah yang pertama untuk mendominasi papan peringkat ini!</p>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <LeaderboardIcon className="w-10 h-10 text-brand-primary" />
                <div>
                    <h1 className="text-3xl font-extrabold text-white">Papan Peringkat</h1>
                    <p className="text-gray-400 mt-1">Lihat siapa yang teratas dan bersainglah untuk mendapatkan kemuliaan!</p>
                </div>
            </div>

            <div className="border-b-2 border-dark-surface flex items-center space-x-2">
                <TabButton name="level" label="Level Tertinggi" activeTab={activeTab} onClick={setActiveTab} />
                <TabButton name="tasks" label="Raja Tugas" activeTab={activeTab} onClick={setActiveTab} />
                <TabButton name="donors" label="Donatur Teratas" activeTab={activeTab} onClick={setActiveTab} />
            </div>

            <div className="bg-dark-card p-4 sm:p-6 rounded-xl shadow-lg border border-dark-surface animate-fade-in">
                {renderLeaderboard()}
            </div>
        </div>
    );
};

export default LeaderboardPage;