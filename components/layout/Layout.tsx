
import React, { useEffect } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import { CoinIcon } from '../icons/GenericIcons';

// This component will display global notifications like level-ups, bonuses, etc.
const ToastNotification: React.FC = () => {
    const { notification, clearNotification } = useAuth();

    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => {
                clearNotification();
            }, 5000); // Automatically disappear after 5 seconds
            return () => clearTimeout(timer);
        }
    }, [notification, clearNotification]);

    if (!notification) return null;

    const isLevelUp = notification.type === 'levelUp';

    return (
        <div className="fixed top-5 right-5 z-[100] w-full max-w-sm animate-fade-in" onClick={clearNotification} style={{ cursor: 'pointer' }}>
            <div className={`p-4 rounded-xl shadow-2xl border ${isLevelUp ? 'border-accent-gold/50 bg-gradient-to-br from-dark-card to-yellow-800/40' : 'border-dark-surface bg-dark-card'}`}>
                 <div className="flex items-start gap-4">
                     {isLevelUp && <div className="text-4xl animate-spin-slow" style={{ animationDuration: '5s' }}>🎉</div>}
                     <div className="flex-1">
                        <p className={`font-extrabold text-lg ${isLevelUp ? 'text-accent-gold' : 'text-white'}`}>{notification.message}</p>
                        {notification.bonus && (
                             <p className="text-sm text-green-300 font-semibold flex items-center gap-1.5 mt-1">
                                 Bonus: +{notification.bonus.toLocaleString('id-ID')}
                                 <CoinIcon className="w-4 h-4 text-accent-gold" />
                             </p>
                        )}
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); clearNotification(); }} className="text-gray-500 hover:text-white text-2xl leading-none">&times;</button>
                 </div>
            </div>
        </div>
    );
};


const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen bg-dark-bg text-gray-200">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-dark-bg p-4 md:p-8 pb-24 md:pb-8">
            <div className="animate-fade-in">
                {children}
            </div>
        </main>
      </div>
      <ToastNotification />
    </div>
  );
};

export default Layout;
