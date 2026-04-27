import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Users, Briefcase, AlertCircle, IndianRupee, Download, Plus, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../store/useAuthStore';
import axios from 'axios';

const AdminFreelancers = () => {
    const { token } = useAuthStore();
    const [freelancers, setFreelancers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newFreelancer, setNewFreelancer] = useState({ name: '', email: '', skills: '' });
    const [totalPaid, setTotalPaid] = useState(0);

    // Fetch freelancers from DB
    const fetchFreelancers = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const allUsers = res.data;
            const freelancerUsers = allUsers.filter(u => u.role === 'FREELANCER').map(u => ({
                id: u.id,
                name: u.name,
                email: u.email,
                skills: u.skills || 'Not specified',
                rating: u.rating || 0.0,
                status: 'Active',
                joined: u.created_at,
            }));
            setFreelancers(freelancerUsers);
            
            const statsRes = await axios.get('http://localhost:5000/api/stats/admin', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTotalPaid(statsRes.data.stats.totalPaid);
        } catch (err) {
            console.error('Failed to fetch freelancers:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFreelancers();
    }, []);

    const statCards = [
        { title: 'Total Freelancers', value: freelancers.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
        { title: 'Active This Month', value: freelancers.filter(f => f.status === 'Active').length, icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { title: 'Pending Reviews', value: freelancers.filter(f => f.status === 'Pending Review').length, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
        { title: 'Total Paid Out', value: `₹${parseFloat(totalPaid).toLocaleString()}`, icon: IndianRupee, color: 'text-purple-600', bg: 'bg-purple-50' },
    ];

    // Delete from DB
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this freelancer? This action cannot be undone.')) {
            try {
                await axios.delete(`http://localhost:5000/api/users/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setFreelancers(freelancers.filter(f => f.id !== id));
            } catch (err) {
                alert('Failed to delete freelancer: ' + (err.response?.data?.message || err.message));
            }
        }
    };

    // Add (local only — real signup is via Auth)
    const handleAdd = (e) => {
        e.preventDefault();
        const added = {
            id: Date.now(),
            name: newFreelancer.name,
            email: newFreelancer.email,
            skills: newFreelancer.skills,
            rating: 0.0,
            status: 'Active',
            joined: new Date().toISOString()
        };
        setFreelancers([added, ...freelancers]);
        setIsAddModalOpen(false);
        setNewFreelancer({ name: '', email: '', skills: '' });
    };

    // CSV Export
    const exportToCSV = () => {
        const headers = ['ID', 'Name', 'Email', 'Skills', 'Rating', 'Status', 'Joined Date'];
        const csvRows = [
            headers.join(','),
            ...freelancers.map(f => [
                f.id,
                `"${f.name}"`,
                `"${f.email}"`,
                `"${f.skills}"`,
                f.rating,
                f.status,
                f.joined
            ].join(','))
        ];
        
        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', 'freelancers_directory.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Freelancers Directory</h1>
                    <p className="text-slate-500 mt-1">Manage, add, and export all registered freelancers.</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button 
                        onClick={exportToCSV}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-medium transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        Export CSV
                    </button>
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors shadow-sm shadow-blue-600/20"
                    >
                        <Plus className="w-4 h-4" />
                        Add Freelancer
                    </button>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.4 }}
                            key={index} 
                            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between"
                        >
                            <div>
                                <p className="text-sm text-slate-500 font-medium">{stat.title}</p>
                                <p className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</p>
                            </div>
                            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                                <Icon size={24} />
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                        type="text" 
                        placeholder="Search freelancers by name or email..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-700">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Freelancer</th>
                                <th className="px-6 py-4 font-semibold">Primary Skills</th>
                                <th className="px-6 py-4 font-semibold">Rating</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold">Joined Date</th>
                                <th className="px-6 py-4 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="6" className="px-6 py-8 text-center text-slate-500">Loading freelancers...</td></tr>
                            ) : freelancers.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.email.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 ? (
                                <tr><td colSpan="6" className="px-6 py-8 text-center text-slate-500">No freelancers found.</td></tr>
                            ) : freelancers.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.email.toLowerCase().includes(searchQuery.toLowerCase())).map((freelancer) => (
                                <tr key={freelancer.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                                {freelancer.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-slate-800">{freelancer.name}</div>
                                                <div className="text-slate-500 text-xs">{freelancer.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">
                                        {freelancer.skills}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1 text-slate-700 font-medium">
                                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                            {freelancer.rating}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                                            freelancer.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                            freelancer.status === 'Pending Review' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                            'bg-rose-50 text-rose-700 border-rose-200'
                                        }`}>
                                            {freelancer.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 font-medium">
                                        {new Date(freelancer.joined).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link to={`/admin/freelancers/${freelancer.id}`} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold transition-colors">
                                                View Profile
                                            </Link>
                                            <button 
                                                onClick={() => handleDelete(freelancer.id)}
                                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                title="Delete Freelancer"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                
                {/* Pagination */}
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500 font-medium">
                    <div>Showing 1 to {freelancers.length} of {freelancers.length} freelancers</div>
                    <div className="flex gap-2">
                        <button className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors">Previous</button>
                        <button className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors">Next</button>
                    </div>
                </div>
            </div>

            {/* Add Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
                    >
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            transition={{ type: "spring", duration: 0.3 }}
                            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
                        >
                            <div className="flex items-center justify-between p-6 border-b border-slate-100">
                                <h2 className="text-xl font-bold text-slate-800">Add New Freelancer</h2>
                                <button onClick={() => setIsAddModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleAdd} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label>
                                    <input required type="text" value={newFreelancer.name} onChange={(e) => setNewFreelancer({...newFreelancer, name: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-800" placeholder="John Doe" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
                                    <input required type="email" value={newFreelancer.email} onChange={(e) => setNewFreelancer({...newFreelancer, email: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-800" placeholder="john@example.com" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Primary Skills (comma separated)</label>
                                    <input required type="text" value={newFreelancer.skills} onChange={(e) => setNewFreelancer({...newFreelancer, skills: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-800" placeholder="React, Node.js, Design" />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition-colors">Cancel</button>
                                    <button type="submit" className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors">Add Freelancer</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminFreelancers;
