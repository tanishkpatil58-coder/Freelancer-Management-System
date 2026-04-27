import { useState, useEffect } from 'react';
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
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        stats: { pendingPayouts: 0, totalPaid: 0, hoursToReview: 0, activeTeam: 0 },
        recentActivity: [],
        chartData: []
    });

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5000/api/stats/admin', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchStats();
        }
    }, [token]);

    const handleRefreshAnalysis = async () => {
        setIsAnalyzing(true);
        try {
            const res = await axios.post('http://localhost:5000/api/ai/analyze', {
                totalPaid: data.stats.totalPaid,
                pendingPayouts: data.stats.pendingPayouts,
                hoursToReview: data.stats.hoursToReview,
                activeTeam: data.stats.activeTeam,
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

    const statCards = [
        { title: 'Pending Payouts', value: `${symbol}${parseFloat(data.stats.pendingPayouts).toLocaleString()}`, icon: AlertCircle, color: 'text-white', bg: 'bg-[#F97316]' },
        { title: 'Total Paid (Lifetime)', value: `${symbol}${parseFloat(data.stats.totalPaid).toLocaleString()}`, icon: IndianRupee, color: 'text-white', bg: 'bg-[#6366F1]' },
        { title: 'Hours to Review', value: `${data.stats.hoursToReview}h`, icon: Clock, color: 'text-white', bg: 'bg-[#3B82F6]' },
        { title: 'Active Team', value: data.stats.activeTeam.toString(), icon: Users, color: 'text-white', bg: 'bg-[#10B981]' },
    ];

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
    );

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
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">MONTHLY TREND</span>
                        </div>
                        <div className="h-[300px] w-full">
                            {data.chartData.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-slate-400 text-sm">No payment data yet</div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={data.chartData} margin={{ top: 5, right: 0, bottom: 0, left: -20 }}>
                                        <defs>
                                            <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `${symbol}${value}`} />
                                        <Tooltip 
                                            contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                                            formatter={(value) => [`${symbol}${parseFloat(value).toLocaleString()}`, 'Volume']}
                                        />
                                        <Area type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" activeDot={{r: 6, strokeWidth: 0, fill: '#3B82F6'}} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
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
                            {data.recentActivity.length === 0 ? (
                                <div className="text-slate-400 text-sm text-center py-8">No recent activity</div>
                            ) : (
                                data.recentActivity.map((activity, index) => (
                                    <div key={index} className="flex items-center justify-between pb-6 border-b border-slate-50 last:border-0 last:pb-0">
                                        <div className="flex items-start gap-3">
                                            <div className={`w-2 h-2 rounded-full mt-2 ${
                                                activity.status === 'PAID' ? 'bg-emerald-500' : 
                                                activity.status === 'APPROVED' ? 'bg-blue-500' : 'bg-amber-500'
                                            }`}></div>
                                            <div>
                                                <p className="font-bold text-slate-900 text-sm">{activity.name}</p>
                                                <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[120px]">{activity.task}</p>
                                            </div>
                                        </div>
                                        <div className="px-2 py-1 bg-slate-50 rounded text-xs font-semibold text-slate-600">
                                            {activity.time}h
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;
