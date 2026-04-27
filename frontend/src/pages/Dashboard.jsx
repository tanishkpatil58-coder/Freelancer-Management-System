import { useState, useEffect } from 'react';
import useAuthStore from '../store/useAuthStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Briefcase, IndianRupee, Clock } from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
    const { user, token } = useAuthStore();
    const [stats, setStats] = useState(null);

    // Mock data for chart - in a real app, this would come from the API
    const chartData = [
        { name: 'Mon', earnings: 4000 },
        { name: 'Tue', earnings: 3000 },
        { name: 'Wed', earnings: 2000 },
        { name: 'Thu', earnings: 2780 },
        { name: 'Fri', earnings: 1890 },
        { name: 'Sat', earnings: 2390 },
        { name: 'Sun', earnings: 3490 },
    ];

    const statCards = [
        { title: 'Total Revenue', value: '₹45,231', icon: IndianRupee, color: 'text-success' },
        { title: 'Active Projects', value: '12', icon: Briefcase, color: 'text-primary-start' },
        { title: 'Hours Logged', value: '143', icon: Clock, color: 'text-warning' },
        { title: 'Total Freelancers', value: '24', icon: Users, color: 'text-textPrimary dark:text-white' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-textPrimary dark:text-white">Welcome back, {user?.name}</h1>
                <p className="text-textSecondary dark:text-gray-400">Here is what's happening with your projects today.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="card flex items-center justify-between">
                            <div>
                                <p className="text-sm text-textSecondary dark:text-gray-400 font-medium">{stat.title}</p>
                                <p className="text-2xl font-bold text-textPrimary dark:text-white mt-1">{stat.value}</p>
                            </div>
                            <div className={`p-3 rounded-lg bg-gray-50 dark:bg-gray-700 ${stat.color}`}>
                                <Icon size={24} />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Chart Section */}
            <div className="card">
                <h2 className="text-lg font-bold text-textPrimary dark:text-white mb-6">Revenue Overview</h2>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} tickFormatter={(value) => `₹${value}`} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="earnings" 
                                stroke="#6366F1" 
                                strokeWidth={3}
                                dot={{r: 4, strokeWidth: 2}}
                                activeDot={{r: 6, strokeWidth: 0}}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
