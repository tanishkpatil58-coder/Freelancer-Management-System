import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import useCurrencyStore from '../store/useCurrencyStore';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertCircle, IndianRupee, Clock, Users, PlusCircle, CheckSquare, Sparkles, RefreshCcw, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const AdminDashboard = () => {
    const { user, token } = useAuthStore();
    const { symbol, currency } = useCurrencyStore();
    const [insights, setInsights] = useState([]);
    const navigate = useNavigate();
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const handleRefreshAnalysis = async () => {
        setIsAnalyzing(true);
        try {
            const res = await axios.post('http://localhost:5000/api/ai/analyze', {
                totalPaid: '93,000.00',
                pendingPayouts: '18,750.00',
                hoursToReview: '7.5',
                activeTeam: '5',
                currency: currency,
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInsights(res.data.insights);
        } catch (err) {
            const errorInsights = err.response?.data?.insights;
            setInsights(errorInsights || [{ icon: '⚠️', text: err.message || 'Failed to connect to analysis server.' }]);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const chartData = [
        { name: '1', amount: 15000 },
        { name: '5', amount: 30000 },
        { name: '10', amount: 55000 },
        { name: '15', amount: 45000 },
        { name: '20', amount: 20000 },
    ];

    const statCards = [
        { title: 'Pending Payouts', value: `${symbol}18,750.00`, icon: AlertCircle, color: 'text-white', bg: 'bg-[#F97316]' },
        { title: 'Total Paid (Lifetime)', value: `${symbol}93,000.00`, icon: IndianRupee, color: 'text-white', bg: 'bg-[#6366F1]' },
        { title: 'Hours to Review', value: '7.5h', icon: Clock, color: 'text-white', bg: 'bg-[#3B82F6]' },
        { title: 'Active Team', value: '5', icon: Users, color: 'text-white', bg: 'bg-[#10B981]' },
    ];

    const recentActivity = [
        { name: 'Akash Singh', task: 'Work', time: '6h', color: 'bg-emerald-500' },
        { name: 'Ravi Kumar', task: 'programming', time: '2.2h', color: 'bg-emerald-500' },
        { name: 'Ravi Kumar', task: 'frontend programmming', time: '5h', color: 'bg-amber-500' },
        { name: 'Ravi Kumar', task: 'designing', time: '8h', color: 'bg-emerald-500' },
        { name: 'Carol Wu', task: 'testing', time: '9h', color: 'bg-emerald-500' },
    ];

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
                    <p className="text-slate-500 mt-1">{getGreeting()}, <span className="font-semibold text-blue-600">{user?.name || 'System Admin'}</span>. Here's what's happening today.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/worklogs')} className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg font-medium transition-colors shadow-sm">
                        <PlusCircle className="w-4 h-4" />
                        Log Hours
                    </button>
                    <button onClick={() => navigate('/payments')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-medium transition-colors shadow-sm">
                        <CheckSquare className="w-4 h-4" />
                        Review Pending
                    </button>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.4 }}
                            key={index} 
                            className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between"
                        >
                            <div>
                                <p className="text-sm text-slate-500 font-medium">{stat.title}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
                            </div>
                            <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
                                <Icon size={24} />
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Column: Charts */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Financial Insights Banner */}
                    <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-5 rounded-xl">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start gap-4">
                                <div className="p-2 bg-white rounded-lg shadow-sm text-blue-600">
                                    <Sparkles className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">Financial Insights</h3>
                                    <p className="text-sm text-slate-500 mt-1">Click refresh to analyze spending patterns and get optimization tips.</p>
                                </div>
                            </div>
                            <button 
                                onClick={handleRefreshAnalysis}
                                disabled={isAnalyzing}
                                className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors disabled:opacity-50"
                            >
                                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
                                {isAnalyzing ? 'Analyzing...' : 'Refresh Analysis'}
                            </button>
                        </div>

                        {/* AI Insights Results */}
                        <AnimatePresence>
                            {insights.length > 0 && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-4 pt-4 border-t border-slate-200 space-y-3"
                                >
                                    {insights.map((insight, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.1 }}
                                            className="flex items-start gap-3 text-sm"
                                        >
                                            <span className="text-lg leading-none">{insight.icon}</span>
                                            <p className="text-slate-700 leading-relaxed">{insight.text}</p>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Chart Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-lg font-bold text-slate-900">Payment Volume</h2>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">LAST 20 PAYMENTS</span>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 5, right: 0, bottom: 0, left: -20 }}>
                                    <defs>
                                        <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `${value / 1000}k`} />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                                        formatter={(value) => [`${symbol}${value}`, 'Volume']}
                                    />
                                    <Area type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" activeDot={{r: 6, strokeWidth: 0, fill: '#3B82F6'}} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Right Column: Recent Activity */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 h-full">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
                            <Clock className="w-4 h-4 text-slate-400" />
                        </div>
                        
                        <div className="space-y-6">
                            {recentActivity.map((activity, index) => (
                                <div key={index} className="flex items-center justify-between pb-6 border-b border-slate-50 last:border-0 last:pb-0">
                                    <div className="flex items-start gap-3">
                                        <div className={`w-2 h-2 rounded-full mt-2 ${activity.color}`}></div>
                                        <div>
                                            <p className="font-bold text-slate-900 text-sm">{activity.name}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">{activity.task}</p>
                                        </div>
                                    </div>
                                    <div className="px-2 py-1 bg-slate-50 rounded text-xs font-semibold text-slate-600">
                                        {activity.time}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;
