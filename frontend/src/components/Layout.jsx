import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Clock, CreditCard, MessageSquare, Settings as SettingsIcon, LogOut, Users, Briefcase, Layers, ChevronDown, User } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import useCurrencyStore from '../store/useCurrencyStore';

const Layout = ({ children }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const { user, logout } = useAuthStore();
    const { currency, setCurrency } = useCurrencyStore();
    const location = useLocation();
    const navigate = useNavigate();

    // Get formatted date
    const today = new Date();
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = today.toLocaleDateString('en-US', dateOptions);

    // Role-based navigation
    const getNavItems = () => {
        if (user?.role === 'ADMIN') {
            return [
                { name: 'Dashboard', path: '/', icon: LayoutDashboard },
                { name: 'Freelancers', path: '/admin/freelancers', icon: Users },
                { name: 'Clients', path: '/admin/clients', icon: Briefcase },
                { name: 'Work Logs', path: '/worklogs', icon: Clock },
                { name: 'Payments', path: '/payments', icon: CreditCard },
                { name: 'Messages', path: '/messages', icon: MessageSquare },
            ];
        }
        if (user?.role === 'FREELANCER') {
            return [
                { name: 'Dashboard', path: '/', icon: LayoutDashboard },
                { name: 'My Profile', path: '/my-profile', icon: User },
                { name: 'My Logs', path: '/my-logs', icon: Clock },
                { name: 'My Earnings', path: '/my-earnings', icon: CreditCard },
                { name: 'Messages', path: '/messages', icon: MessageSquare },
            ];
        }
        // CLIENT
        return [
            { name: 'Dashboard', path: '/', icon: LayoutDashboard },
            { name: 'Directory', path: '/directory', icon: Users },
            { name: 'Messages', path: '/messages', icon: MessageSquare },
        ];
    };

    const navItems = getNavItems();

    return (
        <div className="min-h-screen flex bg-bgLight dark:bg-gray-900 transition-colors duration-300">
            {/* Sidebar */}
            <aside className="w-64 bg-cardLight dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
                <div className="p-6">
                    <div className="flex items-center space-x-2">
                        <img src="/logo2.png" alt="Freelanco Logo" className="h-8 w-auto object-contain" />
                    </div>
                </div>
                
                <nav className="flex-1 px-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                                    isActive 
                                        ? 'bg-blue-50 text-blue-600 font-semibold' 
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                            >
                                <Icon size={20} />
                                <span className="font-medium">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
                
                <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-1">
                    <Link
                        to="/settings"
                        className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                            location.pathname === '/settings' 
                                ? 'bg-blue-50 text-blue-600 font-semibold' 
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                        <SettingsIcon size={20} />
                        <span className="font-medium">Settings</span>
                    </Link>
                    <button 
                        onClick={logout}
                        className="flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg text-slate-600 hover:bg-slate-50 hover:text-rose-600 transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
                {/* Global Top Header */}
                <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 flex-shrink-0">
                    <div>
                        <p className="text-xs font-bold text-slate-400 tracking-wider uppercase">Workspace</p>
                        <p className="text-sm font-medium text-slate-600">{formattedDate}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Currency Switcher */}
                        <select 
                            value={currency} 
                            onChange={(e) => setCurrency(e.target.value)}
                            className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 transition-colors cursor-pointer outline-none"
                        >
                            <option value="INR">INR (₹)</option>
                            <option value="USD">USD ($)</option>
                            <option value="EUR">EUR (€)</option>
                            <option value="GBP">GBP (£)</option>
                        </select>
                        
                        {/* User Pill Dropdown */}
                        <div className="relative">
                            <button 
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-3 px-3 py-1.5 bg-slate-50 border border-slate-100 hover:border-blue-200 rounded-full transition-all focus:outline-none"
                            >
                                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                                    <Layers className="w-4 h-4" />
                                </div>
                                <div className="text-left pr-1">
                                    <p className="text-sm font-bold text-slate-800 leading-tight">{user?.name || 'System Admin'}</p>
                                    <p className="text-xs text-slate-500 capitalize leading-tight">{user?.role?.toLowerCase() || 'Admin'}</p>
                                </div>
                                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown Menu */}
                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg shadow-slate-200/50 py-2 z-50">
                                    <button 
                                        onClick={() => { setIsDropdownOpen(false); navigate('/settings'); }}
                                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2 transition-colors"
                                    >
                                        <User className="w-4 h-4" />
                                        Profile
                                    </button>
                                    <button 
                                        onClick={() => { setIsDropdownOpen(false); navigate('/settings'); }}
                                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2 transition-colors"
                                    >
                                        <SettingsIcon className="w-4 h-4" />
                                        Settings
                                    </button>
                                    <div className="border-t border-slate-100 my-1"></div>
                                    <button 
                                        onClick={() => { setIsDropdownOpen(false); logout(); }}
                                        className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Log out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-auto p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
