import { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { Search, Clock, Calendar, Edit2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FreelancerLogs = () => {
    const { user } = useAuthStore();
    const [logs, setLogs] = useState([]);
    const [formData, setFormData] = useState({
        freelancer: user?.name || 'Freelancer',
        date: new Date().toISOString().split('T')[0],
        hours: '',
        description: '',
    });

    const handleAddLog = () => {
        if (!formData.hours) return;
        const newLog = {
            id: Date.now(),
            name: formData.freelancer,
            task: formData.description || 'General work',
            date: new Date(formData.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            hours: parseFloat(formData.hours),
            status: 'Pending',
        };
        setLogs([newLog, ...logs]);
        setFormData({ ...formData, hours: '', description: '' });
    };

    const handleDeleteLog = (id) => setLogs(logs.filter(l => l.id !== id));

    const getStatusStyle = (s) => {
        if (s === 'Paid') return 'bg-emerald-50 text-emerald-700';
        if (s === 'Approved') return 'bg-green-50 text-green-700';
        return 'bg-amber-50 text-amber-700';
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg"><Clock className="w-5 h-5" /></div>
                            <h2 className="text-lg font-bold text-slate-900">Log Work</h2>
                        </div>
                        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleAddLog(); }}>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Freelancer</label>
                                <select value={formData.freelancer} onChange={(e) => setFormData({...formData, freelancer: e.target.value})} className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700">
                                    <option>{user?.name || 'Freelancer'}</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date</label>
                                <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Hours Worked</label>
                                <input type="number" step="0.5" placeholder="e.g. 4.5" value={formData.hours} onChange={(e) => setFormData({...formData, hours: e.target.value})} className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                                <textarea rows="3" placeholder="What was done?" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700 resize-none"></textarea>
                            </div>
                            <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm">+ Add Log Entry</button>
                        </form>
                    </div>
                </div>
                {/* Right: Logs */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Work Logs</h1>
                            <p className="text-slate-500 mt-1">Review and approve work hours</p>
                        </div>
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <input type="text" placeholder="Search logs..." className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm" />
                        </div>
                    </div>
                    <AnimatePresence>
                        {logs.length === 0 ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24 text-center">
                                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4"><Clock className="w-8 h-8" /></div>
                                <p className="text-slate-500">No work logs found.</p>
                            </motion.div>
                        ) : (
                            logs.map((log) => (
                                <motion.div key={log.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex items-center justify-between group">
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 border border-slate-200 rounded-lg text-slate-400 mt-1"><Calendar className="w-5 h-5" /></div>
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <h3 className="font-bold text-slate-900">{log.name}</h3>
                                                <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${getStatusStyle(log.status)}`}>{log.status}</span>
                                            </div>
                                            <p className="text-slate-600 mt-1">{log.task}</p>
                                            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500 font-medium">
                                                <span>{log.date}</span><span>•</span><span>{log.hours} hours</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                                        <button onClick={() => handleDeleteLog(log.id)} className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default FreelancerLogs;
