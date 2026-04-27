import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import useCurrencyStore from '../store/useCurrencyStore';
import { AlertCircle, IndianRupee, Clock, Users, PlusCircle, TrendingUp, Sparkles, RefreshCcw, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const FreelancerDashboard = () => {
    const { user, token } = useAuthStore();
    const { symbol, currency } = useCurrencyStore();
    const navigate = useNavigate();
    const [insights, setInsights] = useState([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        stats: { pendingPay: 0, totalEarned: 0, hoursToReview: 0, activeTeam: 0 },
        recentActivity: []
    });

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5000/api/stats/freelancer', {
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
                totalPaid: data.stats.totalEarned,
                pendingPayouts: data.stats.pendingPay,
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
        { title: 'My Pending Pay', value: `${symbol}${parseFloat(data.stats.pendingPay).toLocaleString()}`, icon: AlertCircle, bg: 'bg-[#F97316]' },
        { title: 'Total Earned', value: `${symbol}${parseFloat(data.stats.totalEarned).toLocaleString()}`, icon: IndianRupee, bg: 'bg-[#6366F1]' },
        { title: 'Hours to Review', value: `${data.stats.hoursToReview}h`, icon: Clock, bg: 'bg-[#3B82F6]' },
        { title: 'Active Team', value: data.stats.activeTeam.toString(), icon: Users, bg: 'bg-[#10B981]' },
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
                    <p className="text-slate-500 mt-1">{getGreeting()}, <span className="font-semibold text-blue-600">{user?.name || 'Freelancer'}</span>. Here's your work summary.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/my-logs')} className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg font-medium transition-colors shadow-sm">
                        <Clock className="w-4 h-4" />
                        Log Hours
                    </button>
                    <button onClick={() => navigate('/my-earnings')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-medium transition-colors shadow-sm">
                        <TrendingUp className="w-4 h-4" />
                        Track Earnings
                    </button>
                </div>
            </div>

            {/* Profile Completion Banner */}
            {user?.skills ? null : (
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold text-slate-900">Complete your profile</h3>
                        <span className="text-sm font-bold text-blue-600">60%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 mb-3">
                        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all" style={{ width: '60%' }}></div>
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Complete these to unlock auto-matching: <span className="font-semibold text-slate-700 underline cursor-pointer">Add Skills, Bio</span></p>
                        <button onClick={() => navigate('/settings')} className="px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg text-sm font-medium transition-colors">
                            Complete Profile
                        </button>
                    </div>
                </div>
            )}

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
                            <div className={`p-3 rounded-lg ${stat.bg} text-white`}>
                                <Icon size={24} />
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Financial Insights */}
                    <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl">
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

                    {/* Recommended for You */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-slate-900">Recommended for You</h2>
                            <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold">Auto Match</span>
                        </div>
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <p className="text-slate-500">{user?.skills ? 'No new matches found based on your skills.' : 'Complete your profile to see matches.'}</p>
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

                        {data.recentActivity.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                                    <Clock className="w-6 h-6" />
                                </div>
                                <p className="font-bold text-slate-900 mb-1">No activity</p>
                                <p className="text-sm text-slate-500">Logs will appear here.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {data.recentActivity.map((a, i) => (
                                    <div key={i} className="flex items-center justify-between pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                                        <div className="flex items-start gap-3">
                                            <div className={`w-2 h-2 rounded-full mt-2 ${a.color}`}></div>
                                            <div>
                                                <p className="font-bold text-slate-900 text-sm">{a.name}</p>
                                                <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[120px]">{a.task}</p>
                                            </div>
                                        </div>
                                        <div className="px-2 py-1 bg-slate-50 rounded text-xs font-semibold text-slate-600">{a.time}h</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FreelancerDashboard;
