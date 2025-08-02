
import React, { useState } from 'react';
import { useTasks } from '../contexts/TaskContext';
import { Task } from '../contexts/types';
import { SocialPlatformIcon, EngagementTypeIcon } from '../components/icons/IconMap';
import { CoinIcon } from '../components/icons/GenericIcons';

const TaskItem: React.FC<{ task: Task, onComplete: (taskId: string, url: string) => void, isDisabled: boolean }> = ({ task, onComplete, isDisabled }) => {
    return (
        <div className={`bg-dark-card border border-dark-surface rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-brand-primary/50 transition-all duration-300 shadow-lg ${isDisabled ? 'opacity-50' : ''}`}>
            <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="p-3 bg-dark-surface rounded-lg">
                    <SocialPlatformIcon platform={task.platform} className="w-8 h-8" />
                </div>
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                         <EngagementTypeIcon type={task.engagementType} className="w-5 h-5 text-gray-400" />
                        <h3 className="text-lg font-bold text-white truncate">{task.engagementType} konten ini</h3>
                    </div>
                    <p className="text-sm text-gray-400 truncate">oleh {task.creatorUsername}</p>
                </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                 <div className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-dark-surface whitespace-nowrap">
                    <CoinIcon className="w-5 h-5 text-accent-gold" />
                    <span className="font-bold text-white">{task.reward} Koin</span>
                </div>
                <button 
                    onClick={() => onComplete(task.id, task.url)}
                    disabled={isDisabled}
                    className="w-full sm:w-auto px-6 py-2.5 font-semibold text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:opacity-90 transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Mulai Tugas
                </button>
            </div>
        </div>
    );
};


const FindTasksPage: React.FC = () => {
    const { tasks, completeTask } = useTasks();
    const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
    const [disabledTasks, setDisabledTasks] = useState<string[]>([]);

    const handleCompleteTask = (taskId: string, url: string) => {
        setDisabledTasks(prev => [...prev, taskId]);
        const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
        if (newWindow) newWindow.opener = null;

        setMessage({ type: 'success', text: 'Tautan tugas dibuka. Mohon selesaikan aksinya. Koin akan ditambahkan setelah beberapa saat.' });
        
        // Give user time to perform the action
        setTimeout(() => {
            const result = completeTask(taskId);
            if (result.success) {
                let successMessage = 'Tugas selesai! Koin telah ditambahkan ke akun Anda.';
                if (result.bonus > 0) {
                    successMessage += ` Anda juga mendapatkan bonus ${result.bonus} koin dari rentetan harian!`;
                }
                setMessage({ type: 'success', text: successMessage });
            } else {
                setMessage({ type: 'error', text: 'Tidak dapat menyelesaikan tugas. Anda mungkin sudah melakukannya atau ini adalah tugas Anda sendiri.' });
            }
             setTimeout(() => setMessage(null), 5000);
        }, 3000); 
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold text-white">Cari Tugas</h1>
                <p className="text-gray-400 mt-1">Selesaikan tugas dari pengguna lain untuk mendapatkan koin.</p>
            </div>

            {message && (
                <div className={`p-4 rounded-md animate-fade-in ${message.type === 'success' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                    {message.text}
                </div>
            )}
            
            {tasks.length > 0 ? (
                 <div className="space-y-4">
                    {tasks.map(task => (
                        <TaskItem key={task.id} task={task} onComplete={handleCompleteTask} isDisabled={disabledTasks.includes(task.id)} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 border-2 border-dashed border-dark-surface rounded-lg">
                    <p className="text-2xl font-bold text-gray-400">🚀 Semua tugas selesai untuk saat ini!</p>
                    <p className="text-gray-500 mt-2">Cek kembali nanti untuk kesempatan lain mendapatkan koin.</p>
                </div>
            )}
        </div>
    );
};

export default FindTasksPage;