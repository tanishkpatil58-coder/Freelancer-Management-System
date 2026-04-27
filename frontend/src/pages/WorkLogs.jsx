import { useState } from 'react';
import { Search, Download, Clock, Calendar, Edit2, Trash2, CheckCircle2 } from 'lucide-react';

const WorkLogs = () => {
    const [logs, setLogs] = useState([
        { id: 1, name: 'Akash Singh', task: 'Work', date: 'Mar 26, 2026', hours: 6, status: 'Paid' },
        { id: 2, name: 'Ravi Kumar', task: 'programming', date: 'Mar 26, 2026', hours: 2.2, status: 'Approved' },
        { id: 3, name: 'Ravi Kumar', task: 'frontend programmming', date: 'Mar 26, 2026', hours: 5, status: 'Pending' },
        { id: 4, name: 'Ravi Kumar', task: 'designing', date: 'Mar 26, 2026', hours: 8, status: 'Paid' },
    ]);

    const getStatusStyle = (status) => {
        switch(status) {
            case 'Paid': return 'bg-emerald-50 text-emerald-700';
            case 'Approved': return 'bg-green-50 text-green-700';
            case 'Pending': return 'bg-amber-50 text-amber-700';
            default: return 'bg-slate-50 text-slate-700';
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Work Logs</h1>
                    <p className="text-slate-500 mt-1">Review and approve work hours</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input 
                            type="text" 
                            placeholder="Search logs..." 
                            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg font-medium transition-colors shadow-sm text-sm">
                        <Download className="w-4 h-4" />
                        Import Excel/CSV
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Column: Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                                <Clock className="w-5 h-5" />
                            </div>
                            <h2 className="text-lg font-bold text-slate-900">Log Work</h2>
                        </div>

                        <form className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Freelancer</label>
                                <select className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700">
                                    <option>Alice Chen</option>
                                    <option>Akash Singh</option>
                                    <option>Ravi Kumar</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date</label>
                                <input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Hours Worked</label>
                                <input type="number" placeholder="e.g. 4.5" className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                                <textarea rows="3" placeholder="What was done?" className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700 resize-none"></textarea>
                            </div>
                            <button type="button" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm">
                                + Add Log Entry
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right Column: Log Feed */}
                <div className="lg:col-span-2 space-y-4">
                    {logs.map((log) => (
                        <div key={log.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex items-center justify-between group">
                            <div className="flex items-start gap-4">
                                <div className="p-2 border border-slate-200 rounded-lg text-slate-400 mt-1">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h3 className="font-bold text-slate-900">{log.name}</h3>
                                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${getStatusStyle(log.status)}`}>
                                            {log.status}
                                        </span>
                                    </div>
                                    <p className="text-slate-600 mt-1">{log.task}</p>
                                    <div className="flex items-center gap-2 mt-2 text-sm text-slate-500 font-medium">
                                        <span>{log.date}</span>
                                        <span>•</span>
                                        <span>{log.hours} hours</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                                    <button className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                                </div>
                                {log.status === 'Pending' && (
                                    <button className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors ml-2 shadow-sm">
                                        <CheckCircle2 className="w-4 h-4" />
                                        Approve
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
};

export default WorkLogs;
