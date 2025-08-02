

import React, { useState, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTasks } from '../../contexts/TaskContext';
import { useCommunity } from '../../contexts/CommunityContext';
import { Link } from 'react-router-dom';
import { SocialPlatformIcon, EngagementTypeIcon } from '../icons/IconMap';
import { FacebookIcon, YouTubeIcon } from '../icons/SocialIcons';
import { Task } from '../../contexts/types';
import { CoinIcon, CommunityIcon, CreateIcon, GiftIcon, StreakIcon, TrophyIcon, CopyIcon } from '../icons/GenericIcons';

const XPBar: React.FC = () => {
    const { user } = useAuth();
    if (!user) return null;

    const xpForNextLevel = user.level * 150;
    const progressPercentage = xpForNextLevel > 0 ? (user.xp / xpForNextLevel) * 100 : 0;

    return (
        <div className="bg-dark-card p-4 rounded-xl shadow-lg border border-dark-surface space-y-3">
            <div className="flex justify-between items-center">
                <p className="font-bold text-white text-lg">Level {user.level}</p>
                <p className="text-sm text-gray-400">
                    Next Level: <span className="font-bold text-white">{(xpForNextLevel - user.xp).toLocaleString('id-ID')}</span> XP lagi
                </p>
            </div>
            <div className="w-full bg-dark-surface rounded-full h-4 relative overflow-hidden">
                <div 
                    className="bg-gradient-to-r from-brand-primary to-brand-secondary h-4 rounded-full transition-all duration-500" 
                    style={{ width: `${progressPercentage}%` }}
                ></div>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white/90 tracking-wider">
                    {user.xp.toLocaleString('id-ID')} / {xpForNextLevel.toLocaleString('id-ID')} XP
                </span>
            </div>
        </div>
    );
};


const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; gradient: string }> = ({ title, value, icon, gradient }) => (
    <div className={`p-6 rounded-xl shadow-lg text-white ${gradient} flex items-center space-x-4`}>
        <div className="p-3 bg-white/20 rounded-lg">{icon}</div>
        <div>
            <p className="text-sm font-medium text-white/80">{title}</p>
            <p className="text-3xl font-extrabold">{value}</p>
        </div>
    </div>
);

const TaskRow: React.FC<{ task: Task }> = ({ task }) => (
    <div className="flex items-center justify-between p-4 bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-colors">
        <div className="flex items-center space-x-4 min-w-0">
            <SocialPlatformIcon platform={task.platform} className="w-8 h-8 flex-shrink-0"/>
            <EngagementTypeIcon type={task.engagementType} className="w-6 h-6 text-gray-400 flex-shrink-0"/>
            <div className="min-w-0">
                <p className="font-bold text-white truncate">Tugas {task.engagementType}</p>
                <a href={task.url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-primary hover:underline truncate block">{task.url}</a>
            </div>
        </div>
        <div className="text-right flex-shrink-0 ml-4">
             <p className="font-bold text-white">{task.completed} / {task.quantity}</p>
             <p className="text-xs text-gray-400">Selesai</p>
        </div>
    </div>
);

interface MainTask {
    id: string;
    title: string;
    description: string;
    url: string;
    reward: number;
    icon: React.ReactNode;
    buttonColor: string;
}

const mainTasks: MainTask[] = [
    {
        id: 'dev_follow_facebook',
        title: 'Ikuti Developer di Facebook',
        description: 'Dukung kami dengan mengikuti developer di Facebook untuk menjaga platform tetap gratis.',
        url: 'https://www.facebook.com/share/16cUaXXLjy/',
        reward: 500,
        icon: <FacebookIcon className="w-8 h-8 text-white"/>,
        buttonColor: 'bg-blue-600 hover:bg-blue-700',
    },
    {
        id: 'dev_subscribe_youtube',
        title: 'Subscribe Channel Developer',
        description: 'Dapatkan update terbaru dan dukung konten kami dengan subscribe channel YouTube developer.',
        url: 'https://youtube.com/@sigit_setiadi?si=AuOKVeoZc19x0-bJ',
        reward: 500,
        icon: <YouTubeIcon className="w-8 h-8 text-white"/>,
        buttonColor: 'bg-red-600 hover:bg-red-700',
    }
];

const MainTaskCard: React.FC<{ task: MainTask }> = ({ task }) => {
    const { user, completeMainTask } = useAuth();
    const [cardState, setCardState] = useState<'idle' | 'link_opened' | 'confirmed'>('idle');
    
    const isClaimed = useMemo(() => user?.completedMainTasks?.includes(task.id) ?? false, [user?.completedMainTasks, task.id]);

    const handleLinkClick = () => {
        if (cardState === 'idle') {
            setCardState('link_opened');
        }
    };
    
    const handleConfirmationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (cardState === 'link_opened' && e.target.checked) {
            setCardState('confirmed');
        } else if (cardState === 'confirmed' && !e.target.checked) {
            setCardState('link_opened');
        }
    };

    const handleClaim = () => {
        if (cardState === 'confirmed' && !isClaimed) {
            completeMainTask(task.id, task.reward);
        }
    };

    const isStep2Locked = cardState === 'idle';

    if (isClaimed) {
        return (
            <div className="bg-dark-card p-6 rounded-xl shadow-lg border border-green-500/30 flex flex-col h-full opacity-70">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-dark-surface rounded-lg">{task.icon}</div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-400 line-through">{task.title}</h3>
                        <p className="text-gray-500 text-sm">{task.description}</p>
                    </div>
                </div>
                <div className="flex-grow"></div>
                <div className="text-center p-4 bg-green-500/10 rounded-lg mt-auto">
                    <p className="font-bold text-green-400">🎉 Hadiah Telah Diklaim</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className={`bg-dark-card p-6 rounded-xl shadow-lg border border-dark-surface space-y-4 flex flex-col h-full transition-all duration-300 ${!isStep2Locked && 'border-brand-primary/50'}`}>
            <div className="flex items-center gap-4">
                <div className="p-3 bg-dark-surface rounded-lg">{task.icon}</div>
                <div>
                    <h3 className="text-xl font-bold text-white">{task.title}</h3>
                    <p className="text-gray-400 text-sm">{task.description}</p>
                </div>
            </div>
            
            <div className="flex-grow"></div>

            <div className={`mt-auto space-y-4 pt-4 border-t transition-colors duration-300 ${!isStep2Locked ? 'border-brand-primary/30' : 'border-dark-surface/50'}`}>
                <a
                    href={task.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleLinkClick}
                    className={`w-full text-center px-5 py-2.5 font-bold text-white ${task.buttonColor} rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${cardState !== 'idle' ? 'opacity-60 cursor-not-allowed' : 'hover:opacity-90'}`}
                >
                    {cardState !== 'idle' ? "✅ Tautan Telah Dibuka" : "Langkah 1: Buka Tautan"}
                </a>
                
                <div className={`space-y-4 transition-opacity duration-300 ${isStep2Locked ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                    <div className="flex items-center p-3 bg-dark-surface rounded-lg gap-3">
                        <input
                            id={`confirm-${task.id}`}
                            type="checkbox"
                            checked={cardState === 'confirmed'}
                            onChange={handleConfirmationChange}
                            disabled={isStep2Locked}
                            className="h-5 w-5 rounded bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary disabled:cursor-not-allowed"
                        />
                        <label
                            htmlFor={`confirm-${task.id}`}
                            className="text-sm text-gray-300 select-none cursor-pointer"
                        >
                            Saya telah menyelesaikan tindakan ini (follow/subscribe).
                        </label>
                    </div>
                    <button
                        onClick={handleClaim}
                        disabled={cardState !== 'confirmed'}
                        className="w-full px-5 py-2.5 font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 flex items-center justify-center gap-2"
                    >
                        <CoinIcon className="w-5 h-5" /> Langkah 2: Klaim Hadiah {task.reward} Koin
                    </button>
                </div>
            </div>
        </div>
    );
};

const CommunityGoalCard: React.FC = () => {
    const { user, updateCoinsBy } = useAuth();
    const { goal, isCompleted, isClaimed, claimReward, donateToGoal } = useCommunity();
    const [donationAmount, setDonationAmount] = useState(10);

    const topDonors = useMemo(() => {
        if (!goal?.donations) return [];
        return [...goal.donations]
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 3);
    }, [goal?.donations]);

    if (!goal) {
        return <div className="bg-dark-card p-6 rounded-xl border border-dark-surface text-center"><p>Memuat tantangan komunitas...</p></div>;
    }

    const progress = Math.min((goal.current / goal.target) * 100, 100);

    const handleDonation = () => {
        if (donationAmount > 0 && user && user.coins >= donationAmount) {
            donateToGoal(donationAmount);
        }
    };

    const timeRemaining = new Date(goal.deadline).getTime() - new Date().getTime();
    const daysRemaining = Math.max(0, Math.ceil(timeRemaining / (1000 * 60 * 60 * 24)));

    return (
        <div className="bg-dark-card p-6 rounded-xl shadow-lg border border-dark-surface space-y-4">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3"><CommunityIcon className="w-7 h-7"/> {goal.title}</h2>
                    <p className="text-gray-400 text-sm">{goal.description}</p>
                </div>
                <div className="text-right flex-shrink-0">
                     <p className="text-sm text-gray-400">Sisa Waktu</p>
                     <p className="font-bold text-lg">{daysRemaining} Hari</p>
                </div>
            </div>
            
            <div>
                <div className="flex justify-between text-sm font-medium text-gray-300 mb-1">
                    <span>Progress</span>
                    <span>{goal.current.toLocaleString('id-ID')} / {goal.target.toLocaleString('id-ID')}</span>
                </div>
                <div className="w-full bg-dark-surface rounded-full h-4">
                    <div className="bg-gradient-to-r from-brand-primary to-brand-secondary h-4 rounded-full transition-all duration-500" style={{width: `${progress}%`}}></div>
                </div>
            </div>

            <div className="md:flex md:items-start md:gap-6">
                <div className="flex-1">
                    {isCompleted ? (
                        isClaimed ? (
                            <div className="text-center p-3 h-full flex items-center justify-center rounded-lg bg-green-500/20 text-green-300 font-bold">🎉 Hadiah sudah diklaim!</div>
                        ) : (
                            <button onClick={claimReward} className="w-full h-full py-3 font-bold text-white bg-gradient-to-r from-accent-gold to-yellow-600 rounded-lg hover:opacity-90 flex items-center justify-center gap-2">
                            <GiftIcon className="w-6 h-6"/> Klaim Hadiah {goal.reward} Koin!
                            </button>
                        )
                    ) : (
                        <div className="flex items-center gap-4">
                            <p className="flex-grow text-gray-400 text-sm">Bantu capai target lebih cepat!</p>
                            <div className="flex items-center">
                                <input type="number" value={donationAmount} onChange={e => setDonationAmount(Number(e.target.value))} min="1" max={user?.coins} className="w-24 bg-dark-surface rounded-l-md p-2 text-center font-bold"/>
                                <button onClick={handleDonation} disabled={!user || user.coins < donationAmount} className="px-4 py-2 font-semibold text-white bg-brand-primary rounded-r-md hover:bg-brand-secondary disabled:opacity-50">Donasi</button>
                            </div>
                        </div>
                    )}
                </div>
                {topDonors.length > 0 && (
                    <div className="flex-1 mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-dark-surface/50 md:pl-6">
                        <h4 className="text-lg font-bold text-white mb-3 text-center">🏆 Top Donatur</h4>
                        <div className="space-y-2">
                            {topDonors.map((donor, index) => (
                                <div key={donor.userId} className={`flex items-center justify-between p-2 rounded-lg ${index === 0 ? 'bg-accent-gold/20' : 'bg-dark-surface/50'}`}>
                                    <div className="flex items-center gap-2">
                                        <span className={`font-bold w-5 text-center ${index === 0 ? 'text-accent-gold' : 'text-gray-400'}`}>{index + 1}.</span>
                                        <span className={`font-semibold truncate ${index === 0 ? 'text-accent-gold' : 'text-white'}`}>{donor.username}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 font-bold text-white">
                                        {donor.amount.toLocaleString('id-ID')}
                                        <CoinIcon className="w-4 h-4 text-accent-gold"/>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const ReferralCard: React.FC = () => {
    const { user, showNotification } = useAuth();
    const [isCopied, setIsCopied] = useState(false);
    
    if (!user || !user.referralCode) return null;

    const handleCopy = () => {
        navigator.clipboard.writeText(user.referralCode);
        showNotification('Kode referral disalin!', 'success');
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <div className="bg-dark-card p-6 rounded-xl shadow-lg border border-dark-surface space-y-4">
            <h2 className="text-2xl font-bold text-white">Undang Teman & Dapatkan Koin</h2>
            <p className="text-gray-400">Bagikan kode unik Anda! Teman Anda akan mendapatkan <span className="font-bold text-white">250 koin</span> saat mendaftar, dan Anda akan mendapatkan <span className="font-bold text-white">500 koin!</span></p>
            <div className="flex flex-col sm:flex-row items-stretch gap-2 p-2 bg-dark-surface rounded-lg">
                <div className="flex-grow flex items-center justify-center sm:justify-start px-4 py-2 font-mono text-lg tracking-widest text-accent-gold">
                    {user.referralCode}
                </div>
                <button 
                    onClick={handleCopy}
                    className="flex-shrink-0 flex items-center justify-center gap-2 px-6 py-2.5 font-semibold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-all"
                >
                    <CopyIcon className="w-5 h-5"/>
                    {isCopied ? 'Tersalin!' : 'Salin Kode'}
                </button>
            </div>
        </div>
    );
};


const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    const { userTasks } = useTasks();

    return (
        <div className="space-y-8">
            <XPBar />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Koin Anda" value={user?.coins.toLocaleString('id-ID') || 0} icon={<CoinIcon className="w-8 h-8"/>} gradient="bg-gradient-to-br from-accent-gold/80 to-yellow-600" />
                <StatCard title="Tugas Aktif Anda" value={userTasks.length} icon={<CreateIcon className="w-8 h-8"/>} gradient="bg-gradient-to-br from-blue-500 to-blue-700" />
                <StatCard title="Streak Harian" value={`${user?.dailyStreak || 0} Hari`} icon={<StreakIcon className="w-8 h-8"/>} gradient="bg-gradient-to-br from-orange-500 to-orange-700" />
            </div>

            <ReferralCard />

            {mainTasks.length > 0 && (
                 <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <TrophyIcon className="w-8 h-8 text-accent-gold"/>
                        <div>
                            <h2 className="text-2xl font-bold text-white">Misi Utama</h2>
                            <p className="text-gray-400">Selesaikan misi satu kali ini untuk mendapatkan hadiah dan XP besar!</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {mainTasks.map(task => <MainTaskCard key={task.id} task={task} />)}
                    </div>
                </div>
            )}
            
            <CommunityGoalCard />

            <div className="bg-dark-card p-6 rounded-xl shadow-lg border border-dark-surface">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-white">Tugas Aktif Anda</h2>
                    <Link to="/create-task" className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:opacity-90 transition-opacity">
                        + Tugas Baru
                    </Link>
                </div>
                {userTasks.length > 0 ? (
                     <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {userTasks.map(task => <TaskRow key={task.id} task={task} />)}
                     </div>
                ) : (
                    <div className="text-center py-12 border-2 border-dashed border-dark-surface rounded-lg">
                        <p className="text-gray-400">Anda tidak memiliki tugas aktif. 😴</p>
                        <p className="text-gray-500 text-sm mt-1">Siap untuk mendapatkan engagement?</p>
                        <Link to="/create-task" className="mt-4 inline-block px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:opacity-90 transition-opacity">
                            Buat Tugas Pertama Anda
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardPage;