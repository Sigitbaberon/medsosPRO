
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { DashboardIcon, CreateIcon, FindIcon, ProTipsIcon, LogoIcon, AdminIcon, HistoryIcon, LeaderboardIcon } from '../icons/GenericIcons';
import { useAuth } from '../../contexts/AuthContext';

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  isBottomNav?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ to, icon, label, isBottomNav = false }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to === '/dashboard' && location.pathname === '/');

  if (isBottomNav) {
    return (
      <NavLink
        to={to}
        className={`flex flex-col items-center justify-center space-y-1 w-full pt-2 pb-1 transition-colors duration-200 ${
            isActive ? 'text-brand-primary' : 'text-gray-400 hover:text-white'
        }`}
      >
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </NavLink>
    );
  }

  return (
    <NavLink
      to={to}
      className={`flex items-center px-4 py-3 text-lg font-medium rounded-lg transition-all duration-200 ${
        isActive
          ? 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white shadow-lg'
          : 'text-gray-400 hover:bg-dark-surface hover:text-white'
      }`}
    >
      {icon}
      <span className="ml-4">{label}</span>
    </NavLink>
  );
};

const Sidebar: React.FC = () => {
  const { user } = useAuth();
  
  const navLinks = [
    { to: "/dashboard", icon: <DashboardIcon className="w-6 h-6" />, label: "Dasbor" },
    { to: "/create-task", icon: <CreateIcon className="w-6 h-6" />, label: "Buat" },
    { to: "/find-tasks", icon: <FindIcon className="w-6 h-6" />, label: "Cari" },
    { to: "/history", icon: <HistoryIcon className="w-6 h-6" />, label: "Riwayat" },
    { to: "/leaderboard", icon: <LeaderboardIcon className="w-6 h-6" />, label: "Peringkat" },
    { to: "/pro-tips", icon: <ProTipsIcon className="w-6 h-6" />, label: "Pusat AI" },
  ];

  if (user?.role === 'developer') {
    navLinks.push({ to: "/developer", icon: <AdminIcon className="w-6 h-6" />, label: "Dev" });
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-dark-card p-6 flex-shrink-0 flex-col justify-between border-r border-dark-surface">
          <div>
              <div className="flex items-center space-x-3 mb-10">
                  <div className="bg-gradient-to-r from-brand-primary to-brand-secondary p-2 rounded-lg">
                      <LogoIcon className="w-8 h-8 text-white"/>
                  </div>
                  <span className="text-2xl font-extrabold text-white">Raxnet</span>
              </div>
              <nav className="space-y-4">
                  {navLinks.map(link => (
                    <NavItem key={link.to} to={link.to} icon={link.icon} label={link.label.includes('AI') ? 'Pusat AI' : link.label.includes('Dev') ? 'Dasbor Dev' : link.label} />
                  ))}
              </nav>
          </div>
          <div className="text-center text-xs text-gray-500">
              <p>&copy; {new Date().getFullYear()} Raxnet</p>
              <p>Percepat Pertumbuhan Anda</p>
          </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-dark-card border-t border-dark-surface z-50 flex justify-around">
        {navLinks.map(link => (
            <NavItem key={`bottom-${link.to}`} {...link} isBottomNav />
        ))}
      </nav>
    </>
  );
};

export default Sidebar;