import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Building2, 
  Users,
  FileText, 
  Receipt, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Settings
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

const LOGO_URL = "https://customer-assets.emergentagent.com/job_5570223f-9857-4032-90cd-6f5437a383e9/artifacts/z5c45tq6_logo.png";

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Building2, label: 'Projects', path: '/dashboard/projects' },
  { icon: Users, label: 'Clients', path: '/dashboard/clients' },
  { icon: FileText, label: 'Letterheads', path: '/dashboard/letterheads' },
  { icon: Receipt, label: 'Quotations', path: '/dashboard/quotations' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 h-screen bg-slate-900 text-white transition-all duration-300 z-40 flex flex-col",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <img 
            src={LOGO_URL} 
            alt="Urban Sight" 
            className={cn(
              "transition-all duration-300",
              collapsed ? "h-8 w-8 object-contain" : "h-10 w-auto"
            )}
          />
          <button
            onClick={onToggle}
            className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
            data-testid="sidebar-toggle-btn"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/dashboard'}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                "hover:bg-slate-700/50 hover:text-white",
                isActive 
                  ? "bg-primary/20 text-white border-l-4 border-primary" 
                  : "text-slate-300",
                collapsed && "justify-center px-3"
              )
            }
            data-testid={`nav-${item.label.toLowerCase()}`}
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span className="font-medium">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User & Logout */}
      <div className="p-4 border-t border-slate-700/50">
        {!collapsed && user && (
          <div className="mb-3 px-2">
            <p className="text-sm text-slate-400 truncate">{user.email}</p>
          </div>
        )}
        <Button
          onClick={handleLogout}
          variant="ghost"
          className={cn(
            "w-full text-slate-300 hover:text-white hover:bg-slate-700/50",
            collapsed ? "justify-center px-3" : "justify-start"
          )}
          data-testid="logout-btn"
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && <span className="ml-3">Logout</span>}
        </Button>
      </div>
    </aside>
  );
}
