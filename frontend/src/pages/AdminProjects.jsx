import { useState, useEffect } from 'react';
import { Search, Briefcase, Plus, Trash2, X, Building2, Clock, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../store/useAuthStore';
import axios from 'axios';

const AdminProjects = () => {
    const { token, user } = useAuthStore();
    const [projects, setProjects] = useState([]);
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newProject, setNewProject] = useState({ name: '', description: '', client_id: '' });

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5000/api/projects', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProjects(res.data);
            
            // If admin, fetch all clients for the dropdown
            if (user?.role === 'ADMIN') {
                const clientRes = await axios.get('http://localhost:5000/api/users', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setClients(clientRes.data.filter(u => u.role === 'CLIENT'));
            }
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch data:', err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleAddProject = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                name: newProject.name,
                description: newProject.description,
                client_id: user?.role === 'CLIENT' ? user.client_id : newProject.client_id
            };

            await axios.post('http://localhost:5000/api/projects', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setIsAddModalOpen(false);
            setNewProject({ name: '', description: '', client_id: '' });
            fetchProjects();
        } catch (err) {
            alert('Failed to add project: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                // Assuming there's a DELETE endpoint, if not I should add it
                await axios.delete(`http://localhost:5000/api/projects/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProjects(projects.filter(p => p.id !== id));
            } catch (err) {
                alert('Failed to delete project: ' + (err.response?.data?.error || err.message));
            }
        }
    };

    const filteredProjects = projects.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.company_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Projects</h1>
                    <p className="text-slate-500 mt-1">Manage and track all client projects.</p>
                </div>
                <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors shadow-sm shadow-indigo-600/20"
                >
                    <Plus className="w-4 h-4" />
                    New Project
                </button>
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                        type="text" 
                        placeholder="Search projects or clients..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700"
                    />
                </div>
            </div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full py-12 text-center text-slate-500">Loading projects...</div>
                ) : filteredProjects.length === 0 ? (
                    <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-slate-200">
                        No projects found. Click "New Project" to get started.
                    </div>
                ) : filteredProjects.map((project) => (
                    <motion.div 
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        key={project.id}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between"
                    >
                        <div>
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                                    <Briefcase className="w-6 h-6" />
                                </div>
                                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                    project.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'
                                }`}>
                                    {project.status}
                                </span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-1">{project.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                                <Building2 className="w-4 h-4" />
                                <span>{project.company_name || 'Personal Project'}</span>
                            </div>
                            <p className="text-sm text-slate-600 line-clamp-2 mb-6">
                                {project.description || 'No description provided.'}
                            </p>
                        </div>
                        
                        <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{new Date(project.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => handleDelete(project.id)}
                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Add Project Modal */}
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
                            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
                        >
                            <div className="flex items-center justify-between p-6 border-b border-slate-100">
                                <h2 className="text-xl font-bold text-slate-800">Create New Project</h2>
                                <button onClick={() => setIsAddModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleAddProject} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Project Name</label>
                                    <input 
                                        required 
                                        type="text" 
                                        value={newProject.name} 
                                        onChange={(e) => setNewProject({...newProject, name: e.target.value})} 
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800" 
                                        placeholder="Mobile App Development" 
                                    />
                                </div>
                                {user?.role === 'ADMIN' && (
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Client</label>
                                        <select 
                                            required
                                            value={newProject.client_id}
                                            onChange={(e) => setNewProject({...newProject, client_id: e.target.value})}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                                        >
                                            <option value="">Select a client...</option>
                                            {clients.map(c => (
                                                <option key={c.id} value={c.client_id}>{c.name} ({c.company_name})</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                                    <textarea 
                                        rows="3"
                                        value={newProject.description} 
                                        onChange={(e) => setNewProject({...newProject, description: e.target.value})} 
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800 resize-none" 
                                        placeholder="Brief description of the project goals..."
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition-colors">Cancel</button>
                                    <button type="submit" className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors">Create Project</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminProjects;
