
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTasks } from '../contexts/TaskContext';
import { useCommunity } from '../contexts/CommunityContext';
import { User, Task, CommunityGoal, SocialPlatform, EngagementType, SystemConfig } from '../contexts/types';
import { getConfig, saveConfig } from './services/configService';
import { SOCIAL_PLATFORMS, PLATFORM_ENGAGEMENTS } from '../constants';
import { 
    AdminIcon, CoinIcon, UsersIcon, CreateIcon, EyeOpenIcon, EyeClosedIcon, 
    TrashIcon, ResetIcon, SettingsIcon, SaveIcon, DashboardIcon,
    WrenchScrewdriverIcon, ExclamationTriangleIcon, ChartBarIcon,
    ChevronUpIcon, ChevronDownIcon,
} from '../components/icons/GenericIcons';
import { SocialPlatformIcon, EngagementTypeIcon } from '../components/icons/IconMap';

// --- Reusable Hook for Sorting ---
const useSortableData = <T,>(items: T[], config: { key: keyof T; direction: 'ascending' | 'descending' } | null = null) => {
    const [sortConfig, setSortConfig] = useState(config);

    const sortedItems = useMemo(() => {
        let sortableItems = [...items];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [items, sortConfig]);

    const requestSort = (key: keyof T) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    return { items: sortedItems, requestSort, sortConfig };
};


// --- Reusable Components ---
const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; }> = ({ title, value, icon }) => (
    <div className="p-5 rounded-xl shadow-lg text-white bg-dark-card border border-dark-surface flex items-center space-x-4">
        <div className="p-3 bg-brand-primary/20 rounded-lg text-brand-primary">{icon}</div>
        <div>
            <p className="text-sm font-medium text-gray-400">{title}</p>
            <p className="text-2xl lg:text-3xl font-extrabold">{value}</p>
        </div>
    </div>
);

const TabButton: React.FC<{ name: string; label: string; activeTab: string; onClick: (name: string) => void; icon: React.ReactNode }> = ({ name, label, activeTab, onClick, icon }) => (
    <button
        onClick={() => onClick(name)}
        className={`flex items-center flex-shrink-0 gap-2 px-4 py-3 font-medium text-sm border-b-2 transition-all duration-200 ${
            activeTab === name
                ? 'border-brand-primary text-white'
                : 'border-transparent text-gray-400 hover:border-brand-secondary/50 hover:text-gray-200'
        }`}
    >
        {icon}
        {label}
    </button>
);

const ConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText: string;
}> = ({ isOpen, onClose, onConfirm, title, message, confirmText }) => {
  const [inputText, setInputText] = useState('');
  if (!isOpen) return null;

  const canConfirm = inputText === confirmText;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]" onClick={onClose}>
      <div className="bg-dark-card p-8 rounded-2xl shadow-2xl border border-red-500/50 w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-full bg-red-500/20 text-red-400">
                <ExclamationTriangleIcon className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-red-400">{title}</h2>
        </div>
        <p className="text-gray-300 mb-6">{message} Untuk melanjutkan, ketik <strong className="text-white font-mono bg-dark-surface px-2 py-1 rounded">{confirmText}</strong> di bawah ini.</p>
        <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            className="w-full bg-dark-bg border-dark-surface rounded-md p-3 text-center font-mono tracking-widest focus:ring-red-500 focus:border-red-500"
        />
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <button onClick={onClose} className="w-full py-3 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-all duration-300">Batal</button>
          <button
            onClick={onConfirm}
            disabled={!canConfirm}
            className="w-full py-3 font-bold text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300"
          >
            Konfirmasi
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main Page ---
const DeveloperDashboardPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('stats');
    const [refreshKey, setRefreshKey] = useState(0);
    const forceRefresh = () => setRefreshKey(prev => prev + 1);
    
    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <AdminIcon className="w-10 h-10 text-brand-primary" />
                <div>
                    <h1 className="text-3xl font-extrabold text-white">Dasbor Developer</h1>
                    <p className="text-gray-400">Pusat kontrol dan analisis ekosistem aplikasi.</p>
                </div>
            </div>

            <div className="bg-dark-card border border-dark-surface rounded-xl shadow-lg">
                <div className="border-b border-dark-surface overflow-x-auto">
                    <div className="flex">
                      <TabButton name="stats" label="Statistik" activeTab={activeTab} onClick={setActiveTab} icon={<ChartBarIcon className="w-5 h-5"/>} />
                      <TabButton name="users" label="Pengguna" activeTab={activeTab} onClick={setActiveTab} icon={<UsersIcon className="w-5 h-5"/>} />
                      <TabButton name="tasks" label="Tugas" activeTab={activeTab} onClick={setActiveTab} icon={<CreateIcon className="w-5 h-5"/>} />
                      <TabButton name="system" label="Sistem" activeTab={activeTab} onClick={setActiveTab} icon={<WrenchScrewdriverIcon className="w-5 h-5"/>} />
                    </div>
                </div>
                
                <div className="p-4 md:p-6 animate-fade-in">
                    {activeTab === 'stats' && <StatsPanel key={refreshKey} />}
                    {activeTab === 'users' && <UserManagementPanel key={refreshKey} forceRefresh={forceRefresh} />}
                    {activeTab === 'tasks' && <TaskManagementPanel key={refreshKey} forceRefresh={forceRefresh} />}
                    {activeTab === 'system' && <SystemConfigPanel key={refreshKey} forceRefresh={forceRefresh} />}
                </div>
            </div>
        </div>
    );
};

// --- Stats Panel ---
const StatsPanel: React.FC = () => {
    const { getAllUsers } = useAuth();
    const { getAllTasks } = useTasks();

    const allUsers = useMemo(() => getAllUsers(), [getAllUsers]);
    const allTasks = useMemo(() => getAllTasks(), [getAllTasks]);
    
    const totalCoinsInSystem = useMemo(() => allUsers.reduce((sum: number, user: User) => sum + user.coins, 0), [allUsers]);

    const platformDistribution = useMemo(() => {
        const counts = allTasks.reduce((acc: Record<string, number>, task: Task) => {
            acc[task.platform] = (acc[task.platform] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).map(([label, value]) => ({ label, value }));
    }, [allTasks]);

    const engagementDistribution = useMemo(() => {
        const counts = allTasks.reduce((acc: Record<string, number>, task: Task) => {
            acc[task.engagementType] = (acc[task.engagementType] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).map(([label, value]) => ({ label, value }));
    }, [allTasks]);

    const BarChart: React.FC<{ data: { label: string; value: number }[]; title: string; }> = ({ data, title }) => {
        const maxValue = Math.max(...data.map(d => d.value), 1);
        return (
            <div className="p-4 bg-dark-surface/50 rounded-lg border border-dark-surface h-full">
                <h3 className="font-bold text-white mb-4">{title}</h3>
                <div className="space-y-2">
                    {data.map(item => (
                        <div key={item.label} className="flex items-center gap-2 text-sm">
                            <div className="w-24 truncate text-gray-400">{item.label}</div>
                            <div className="flex-1 bg-dark-surface rounded-full h-6 relative">
                                <div
                                    className="bg-gradient-to-r from-brand-primary to-brand-secondary h-6 rounded-full transition-all duration-300"
                                    style={{ width: `${(item.value / maxValue) * 100}%` }}
                                ></div>
                                <span className="absolute inset-0 right-2 flex items-center justify-end font-bold text-white text-xs">{item.value}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total Pengguna Aktif" value={allUsers.length} icon={<UsersIcon className="w-8 h-8"/>} />
                <StatCard title="Total Tugas di Sistem" value={allTasks.length} icon={<CreateIcon className="w-8 h-8"/>} />
                <StatCard title="Total Koin Beredar" value={totalCoinsInSystem.toLocaleString('id-ID')} icon={<CoinIcon className="w-8 h-8"/>} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <BarChart data={platformDistribution} title="Distribusi Tugas per Platform" />
                <BarChart data={engagementDistribution} title="Distribusi Tugas per Engagement" />
            </div>
        </div>
    );
};


// --- User Management Panel ---
const UserManagementPanel: React.FC<{ forceRefresh: () => void }> = ({ forceRefresh }) => {
    const { getAllUsers, deleteAllUsersForAdmin, updateUserForAdmin } = useAuth();
    const allUsers = useMemo(() => getAllUsers(), [getAllUsers]);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUsernames, setSelectedUsernames] = useState<string[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const filteredUsers = useMemo(() => 
        allUsers.filter((u: User) => u.username.toLowerCase().includes(searchTerm.toLowerCase())),
    [allUsers, searchTerm]);
    
    const { items: sortedUsers, requestSort, sortConfig } = useSortableData(filteredUsers, { key: 'coins', direction: 'descending' });

    const getSortIcon = (key: keyof User) => {
        if (!sortConfig || sortConfig.key !== key) return <ChevronDownIcon className="w-4 h-4 opacity-0 group-hover:opacity-50" />;
        if (sortConfig.direction === 'ascending') return <ChevronUpIcon className="w-4 h-4 text-brand-primary" />;
        return <ChevronDownIcon className="w-4 h-4 text-brand-primary" />;
    };
    
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedUsernames(sortedUsers.map(u => u.username));
        } else {
            setSelectedUsernames([]);
        }
    };

    const handleSelectOne = (username: string) => {
        setSelectedUsernames(prev =>
            prev.includes(username) ? prev.filter(id => id !== username) : [...prev, username]
        );
    };

    const handleDeleteSelected = () => {
        if (window.confirm(`Anda yakin ingin menghapus ${selectedUsernames.length} pengguna terpilih?`)) {
            deleteAllUsersForAdmin(selectedUsernames);
            setSelectedUsernames([]);
            forceRefresh();
        }
    };
    
    const handleEdit = (user: User) => {
        setEditingUser(user);
        setIsModalOpen(true);
    };
    
    const handleUpdateUser = (originalUsername: string, updatedUserData: User) => {
        const result = updateUserForAdmin(originalUsername, updatedUserData);
        if(!result) { // if no error
            forceRefresh();
        }
        return result;
    };

    const SortableHeader: React.FC<{ sortKey: keyof User, children: React.ReactNode}> = ({ sortKey, children }) => (
        <th className="p-3">
            <button onClick={() => requestSort(sortKey)} className="flex items-center gap-1 group">
                {children} {getSortIcon(sortKey)}
            </button>
        </th>
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
                <input 
                    type="text"
                    placeholder="Cari pengguna..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary"
                />
                <button 
                    onClick={handleDeleteSelected} 
                    disabled={selectedUsernames.length === 0}
                    className="px-4 py-2 bg-red-600 text-white rounded-md font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 flex-shrink-0 transition-all duration-300"
                >
                    <TrashIcon className="w-5 h-5"/> Hapus ({selectedUsernames.length})
                </button>
            </div>
             <div className="overflow-x-auto rounded-lg border border-dark-surface">
                 <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-400 uppercase bg-dark-surface sticky top-0">
                        <tr>
                            <th className="p-3 w-4"><input type="checkbox" onChange={handleSelectAll} className="bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary"/></th>
                            <SortableHeader sortKey="username">Username</SortableHeader>
                            <SortableHeader sortKey="coins">Koin</SortableHeader>
                            <SortableHeader sortKey="level">Level</SortableHeader>
                            <SortableHeader sortKey="role">Peran</SortableHeader>
                            <th className="p-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-surface">
                        {sortedUsers.map((user: User) => (
                            <tr key={user.id} className="hover:bg-dark-surface/50 transition-all duration-200">
                                <td className="p-3"><input type="checkbox" checked={selectedUsernames.includes(user.username)} onChange={() => handleSelectOne(user.username)} className="bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary"/></td>
                                <td className="p-3 font-medium whitespace-nowrap">{user.username}</td>
                                <td className="p-3 text-gray-300 whitespace-nowrap">{user.coins.toLocaleString('id-ID')}</td>
                                <td className="p-3 text-gray-300">{user.level}</td>
                                <td className="p-3 text-gray-300 capitalize">{user.role}</td>
                                <td className="p-3 text-right whitespace-nowrap">
                                    <button onClick={() => handleEdit(user)} className="font-medium text-brand-primary hover:text-brand-secondary">Edit</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {editingUser && <EditUserModal user={editingUser} isOpen={isModalOpen} onClose={() => {setIsModalOpen(false); setEditingUser(null);}} updateUser={handleUpdateUser} />}
        </div>
    );
};

// --- Task Management Panel ---
const TaskManagementPanel: React.FC<{ forceRefresh: () => void }> = ({ forceRefresh }) => {
    const { getAllTasks, deleteAllTasksForAdmin } = useTasks();
    const allTasks = useMemo(() => getAllTasks(), [getAllTasks]);
    
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
    
    const filteredTasks = useMemo(() =>
        allTasks.filter((t: Task) => 
            t.creatorUsername.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.url.toLowerCase().includes(searchTerm.toLowerCase())
        ),
    [allTasks, searchTerm]);
    
    const { items: sortedTasks, requestSort, sortConfig } = useSortableData(filteredTasks, { key: 'totalCost', direction: 'descending' });

    const getSortIcon = (key: keyof Task) => {
        if (!sortConfig || sortConfig.key !== key) return <ChevronDownIcon className="w-4 h-4 opacity-0 group-hover:opacity-50" />;
        if (sortConfig.direction === 'ascending') return <ChevronUpIcon className="w-4 h-4 text-brand-primary" />;
        return <ChevronDownIcon className="w-4 h-4 text-brand-primary" />;
    };
    
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedTaskIds(e.target.checked ? sortedTasks.map(t => t.id) : []);
    };
    
    const handleSelectOne = (taskId: string) => {
        setSelectedTaskIds(prev => prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]);
    };

    const handleDeleteSelected = () => {
        if(window.confirm(`Anda yakin ingin menghapus ${selectedTaskIds.length} tugas terpilih?`)) {
            deleteAllTasksForAdmin(selectedTaskIds);
            setSelectedTaskIds([]);
            forceRefresh();
        }
    };

    const SortableHeader: React.FC<{ sortKey: keyof Task, children: React.ReactNode}> = ({ sortKey, children }) => (
        <th className="p-3">
            <button onClick={() => requestSort(sortKey)} className="flex items-center gap-1 group">
                {children} {getSortIcon(sortKey)}
            </button>
        </th>
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
                <input 
                    type="text"
                    placeholder="Cari berdasarkan kreator atau URL..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary"
                />
                <button 
                    onClick={handleDeleteSelected} 
                    disabled={selectedTaskIds.length === 0}
                    className="px-4 py-2 bg-red-600 text-white rounded-md font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 flex-shrink-0 transition-all duration-300"
                >
                    <TrashIcon className="w-5 h-5"/> Hapus ({selectedTaskIds.length})
                </button>
            </div>
             <div className="overflow-x-auto rounded-lg border border-dark-surface">
                 <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-400 uppercase bg-dark-surface sticky top-0">
                        <tr>
                            <th className="p-3 w-4"><input type="checkbox" onChange={handleSelectAll} className="bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary"/></th>
                            <SortableHeader sortKey="platform">Platform</SortableHeader>
                            <SortableHeader sortKey="engagementType">Jenis</SortableHeader>
                            <SortableHeader sortKey="creatorUsername">Kreator</SortableHeader>
                            <th className="p-3">URL</th>
                            <SortableHeader sortKey="completed">Progress</SortableHeader>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-surface">
                        {sortedTasks.map((task: Task) => (
                             <tr key={task.id} className="hover:bg-dark-surface/50 transition-all duration-200">
                                <td className="p-3"><input type="checkbox" checked={selectedTaskIds.includes(task.id)} onChange={() => handleSelectOne(task.id)} className="bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary"/></td>
                                <td className="p-3"><SocialPlatformIcon platform={task.platform} /></td>
                                <td className="p-3"><EngagementTypeIcon type={task.engagementType} /></td>
                                <td className="p-3 font-medium truncate max-w-xs whitespace-nowrap">{task.creatorUsername}</td>
                                <td className="p-3 text-gray-300 truncate max-w-xs"><a href={task.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{task.url}</a></td>
                                <td className="p-3 text-gray-300 whitespace-nowrap">{task.completed} / {task.quantity}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


// --- System Config Panel ---
const SystemConfigPanel: React.FC<{ forceRefresh: () => void; }> = ({ forceRefresh }) => {
    const { createFakeTasks, deleteAllTasksForAdmin, getAllTasks } = useTasks();
    const { getAllUsers, deleteAllUsersForAdmin } = useAuth();

    const [config, setConfig] = useState<SystemConfig>(getConfig());
    const [fakeTaskCount, setFakeTaskCount] = useState(10);
    const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);
    const [confirmProps, setConfirmProps] = useState({ title: '', message: '', confirmText: '' });

    const handleConfigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, dataset } = e.target;
        if (dataset.type === 'coinReward') {
            setConfig(prev => ({
                ...prev,
                coinRewards: { ...prev.coinRewards, [name]: Number(value) }
            }));
        } else {
            setConfig(prev => ({ ...prev, [name]: Number(value) }));
        }
    };

    const handleSaveConfig = () => {
        saveConfig(config);
        alert("Konfigurasi sistem berhasil disimpan! Perubahan akan berlaku setelah me-refresh halaman.");
        forceRefresh();
    };
    
    const handleCreateFakeTasks = () => {
        createFakeTasks(fakeTaskCount);
        alert(`${fakeTaskCount} tugas palsu berhasil dibuat.`);
        forceRefresh();
    };
    
    const handleDeleteAllTasks = () => {
        const allTaskIds = getAllTasks().map(t => t.id);
        deleteAllTasksForAdmin(allTaskIds);
        forceRefresh();
        alert("Semua tugas telah dihapus.");
    };

    const handleDeleteAllUsers = () => {
        const allUsernames = getAllUsers().map(u => u.username);
        deleteAllUsersForAdmin(allUsernames);
        forceRefresh();
        alert("Semua pengguna telah dihapus.");
    };

    const openConfirmation = (action: () => void, title: string, message: string, confirmText: string) => {
        setConfirmProps({ title, message, confirmText });
        setConfirmAction(() => action); // Store the action in state
        setConfirmModalOpen(true);
    };

    const executeConfirmedAction = () => {
        if(confirmAction) {
            confirmAction();
        }
        setConfirmModalOpen(false);
        setConfirmAction(null);
    };
    
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* App Configuration */}
                <div className="p-6 rounded-xl border border-dark-surface space-y-4">
                    <h3 className="text-xl font-bold mb-2">Konfigurasi Aplikasi</h3>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Biaya Platform (%)</label>
                        <input type="number" name="platformFee" value={config.platformFee * 100} onChange={e => setConfig({...config, platformFee: Number(e.target.value) / 100})} className="w-full bg-dark-surface border-dark-surface rounded-md p-2"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Hadiah Koin per Aksi</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                            {Object.entries(config.coinRewards).map(([type, value]) => (
                                <div key={type} className="flex items-center gap-2">
                                    <label htmlFor={type} className="w-24 text-gray-400 capitalize">{type}</label>
                                    <input type="number" id={type} name={type} data-type="coinReward" value={value} onChange={handleConfigChange} className="w-full bg-dark-surface border-dark-surface rounded-md p-2"/>
                                </div>
                            ))}
                        </div>
                    </div>
                    <button onClick={handleSaveConfig} className="w-full mt-4 flex items-center justify-center gap-2 py-3 px-4 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-all duration-300">
                        <SaveIcon className="w-5 h-5"/> Simpan Konfigurasi
                    </button>
                </div>

                {/* Data & Danger Zone */}
                <div className="space-y-6">
                     <div className="p-6 rounded-xl border border-dark-surface">
                        <h3 className="text-xl font-bold mb-4">Generator Data</h3>
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                            <input type="number" value={fakeTaskCount} onChange={e => setFakeTaskCount(Number(e.target.value))} min="1" max="100" className="w-full bg-dark-surface border-dark-surface rounded-md p-3"/>
                            <button onClick={handleCreateFakeTasks} className="w-full sm:w-auto flex-shrink-0 py-3 px-4 font-bold text-white bg-brand-primary/80 rounded-lg hover:bg-brand-primary transition-all duration-300">
                                Buat Tugas
                            </button>
                        </div>
                    </div>
                     <div className="p-6 rounded-xl border border-red-500/50">
                        <h3 className="text-xl font-bold text-red-400 mb-4">Zona Berbahaya</h3>
                        <div className="space-y-3">
                            <button onClick={() => openConfirmation(handleDeleteAllTasks, "Hapus Semua Tugas", "Tindakan ini akan menghapus SEMUA tugas dari sistem.", "DELETE ALL TASKS")} className="w-full flex items-center justify-center gap-2 px-4 py-3 font-bold text-white bg-red-600/80 hover:bg-red-600 rounded-lg transition-all duration-300">
                                <TrashIcon className="w-5 h-5"/> Hapus Semua Tugas
                            </button>
                            <button onClick={() => openConfirmation(handleDeleteAllUsers, "Hapus Semua Pengguna", "Tindakan ini akan menghapus SEMUA pengguna kecuali akun developer Anda.", "DELETE ALL USERS")} className="w-full flex items-center justify-center gap-2 px-4 py-3 font-bold text-white bg-red-600/80 hover:bg-red-600 rounded-lg transition-all duration-300">
                                <UsersIcon className="w-5 h-5"/> Hapus Semua Pengguna
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setConfirmModalOpen(false)}
                onConfirm={executeConfirmedAction}
                {...confirmProps}
            />
        </div>
    );
};

// --- Edit User Modal ---
const EditUserModal: React.FC<{ user: User; isOpen: boolean; onClose: () => void; updateUser: (originalUsername: string, data: User) => string | null; }> = 
({ user, isOpen, onClose, updateUser }) => {
    const [userData, setUserData] = useState<User>(user);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setUserData(user); // Sync state if user prop changes
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const numValue = ['coins', 'dailyStreak', 'level', 'xp'].includes(name) ? parseInt(value, 10) || 0 : value;
        setUserData(prev => ({ ...prev, [name]: numValue }));
    };

    const handleSave = () => {
        setError(null);
        if(!userData.username || !userData.password) {
            setError("Username dan Password tidak boleh kosong.");
            return;
        }
        const result = updateUser(user.username, userData);
        if (result) {
            setError(result);
        } else {
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-dark-card p-8 rounded-2xl shadow-lg border border-dark-surface w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-white mb-6">Edit Pengguna: {user.username}</h2>
                {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-md mb-4 text-center">{error}</div>}
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
                    <ModalInput label="Username" name="username" value={userData.username} onChange={handleChange} />
                    <ModalInput label="Password" name="password" value={userData.password || ''} onChange={handleChange} placeholder="Masukkan password baru" />
                    <div className="grid grid-cols-2 gap-4">
                        <ModalInput label="Koin" name="coins" type="number" value={userData.coins} onChange={handleChange} />
                        <ModalInput label="Streak Harian" name="dailyStreak" type="number" value={userData.dailyStreak} onChange={handleChange} />
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <ModalInput label="Level" name="level" type="number" value={userData.level} onChange={handleChange} />
                        <ModalInput label="XP" name="xp" type="number" value={userData.xp} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Peran</label>
                        <select name="role" value={userData.role} onChange={handleChange} className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary">
                            <option value="user">User</option>
                            <option value="developer">Developer</option>
                        </select>
                    </div>
                </div>
                 <div className="flex flex-col sm:flex-row gap-4 pt-6">
                    <button onClick={onClose} className="w-full py-3 px-4 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-colors">Batal</button>
                    <button onClick={handleSave} className="w-full py-3 px-4 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-colors">Simpan Perubahan</button>
                </div>
            </div>
        </div>
    );
};

const ModalInput: React.FC<{label: string, name: string, value: string | number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, placeholder?: string}> = 
({ label, name, value, onChange, type = 'text', placeholder }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
        <input 
            id={name} 
            name={name} 
            type={type} 
            value={value} 
            onChange={onChange}
            placeholder={placeholder}
            className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary"
        />
    </div>
);


export default DeveloperDashboardPage;