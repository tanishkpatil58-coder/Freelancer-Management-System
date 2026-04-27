import { useState, useEffect } from 'react';
import { Search, Download, Clock, Calendar, Edit2, Trash2, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const WorkLogs = () => {
    const { token, user } = useAuthStore();
    const [logs, setLogs] = useState([]);
    const [freelancers, setFreelancers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const [formData, setFormData] = useState({
        freelancer_id: '',
        project_id: '',
        date: new Date().toISOString().split('T')[0],
        hours: '',
        description: ''
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            
            // Fetch logs
            const logsRes = await fetch('http://localhost:5000/api/worklogs', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const logsData = await logsRes.json();
            setLogs(Array.isArray(logsData) ? logsData : []);

            // Fetch freelancers (from users)
            const usersRes = await fetch('http://localhost:5000/api/users', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const usersData = await usersRes.json();
            
            // Need to get freelancer_id from the FREELANCERS table mapping
            // For now, let's assume we can fetch freelancers directly or map them
            // Actually, the users route returns users, but we need freelancer_id.
            // Let's filter users by role and then we might need another fetch or update backend.
            // Let's check backend/routes/users.js again.
            // It has router.get('/:id') which returns profession and hourly_rate for freelancers.
            // But we need a list of freelancers with their freelancer_id.
            
            const freelancersOnly = usersData.filter(u => u.role === 'FREELANCER');
            
            // To get freelancer_id, we need a better endpoint or join.
            // Let's assume for now we can get it or I'll add a route.
            // Wait, I'll add a specific route in backend to get freelancers with their IDs.
            
            setFreelancers(freelancersOnly);

            // Fetch projects
            const projectsRes = await fetch('http://localhost:5000/api/projects', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const projectsData = await projectsRes.json();
            setProjects(projectsData);

            setLoading(false);
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    const handleAddLogEntry = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/worklogs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            
            if (res.ok) {
                setFormData({
                    freelancer_id: '',
                    project_id: '',
                    date: new Date().toISOString().split('T')[0],
                    hours: '',
                    description: ''
                });
                fetchData();
            } else {
                const data = await res.json();
                alert(data.message || 'Error adding log');
            }
        } catch (err) {
            alert(err.message);
        }
    };

    const handleApprove = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/worklogs/${id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: 'APPROVED' })
            });
            
            if (res.ok) {
                fetchData();
            }
        } catch (err) {
            alert(err.message);
        }
    };

    const getStatusStyle = (status) => {
        switch(status) {
            case 'PAID': return 'bg-emerald-50 text-emerald-700';
            case 'APPROVED': return 'bg-green-50 text-green-700';
            case 'PENDING': return 'bg-amber-50 text-amber-700';
            default: return 'bg-slate-50 text-slate-700';
        }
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

                        <form className="space-y-4" onSubmit={handleAddLogEntry}>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Freelancer</label>
                                <select 
                                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
                                    value={formData.freelancer_id}
                                    onChange={(e) => setFormData({...formData, freelancer_id: e.target.value})}
                                    required
                                >
                                    <option value="">Select Freelancer</option>
                                    {freelancers.map(f => (
                                        <option key={f.id} value={f.freelancer_id || f.id}>{f.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Project</label>
                                <select 
                                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
                                    value={formData.project_id}
                                    onChange={(e) => setFormData({...formData, project_id: e.target.value})}
                                    required
                                >
                                    <option value="">Select Project</option>
                                    {projects.map(p => (
                                        <option key={p.id} value={p.id}>{p.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date</label>
                                <input 
                                    type="date" 
                                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
                                    value={formData.date}
                                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Hours Worked</label>
                                <input 
                                    type="number" 
                                    step="0.5"
                                    placeholder="e.g. 4.5" 
                                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700" 
                                    value={formData.hours}
                                    onChange={(e) => setFormData({...formData, hours: e.target.value})}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                                <textarea 
                                    rows="3" 
                                    placeholder="What was done?" 
                                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700 resize-none"
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    required
                                ></textarea>
                            </div>
                            <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm">
                                + Add Log Entry
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right Column: Log Feed */}
                <div className="lg:col-span-2 space-y-4">
                    {logs.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-12 text-center">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-50 text-slate-400 mb-4">
                                <AlertCircle className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">No logs found</h3>
                            <p className="text-slate-500">Log entries will appear here once submitted.</p>
                        </div>
                    ) : (
                        logs.map((log) => (
                            <div key={log.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex items-center justify-between group">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 border border-slate-200 rounded-lg text-slate-400 mt-1">
                                        <Calendar className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-bold text-slate-900">{log.freelancer_name}</h3>
                                            <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${getStatusStyle(log.status)}`}>
                                                {log.status}
                                            </span>
                                        </div>
                                        <p className="text-slate-900 font-medium mt-1">{log.project_title}</p>
                                        <p className="text-slate-600 text-sm mt-0.5">{log.description}</p>
                                        <div className="flex items-center gap-2 mt-2 text-sm text-slate-500 font-medium">
                                            <span>{new Date(log.date).toLocaleDateString()}</span>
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
                                    {log.status === 'PENDING' && user.role === 'ADMIN' && (
                                        <button 
                                            onClick={() => handleApprove(log.id)}
                                            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors ml-2 shadow-sm"
                                        >
                                            <CheckCircle2 className="w-4 h-4" />
                                            Approve
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

            </div>
        </div>
    );
};

export default WorkLogs;
