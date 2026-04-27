import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Building2, Mail, CreditCard, Briefcase, FileText, User, Clock, Loader2 } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import axios from 'axios';

const AdminClientProfile = () => {
    const { id } = useParams();
    const { token } = useAuthStore();
    const [client, setClient] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/users/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setClient(res.data);
            } catch (err) {
                console.error('Failed to fetch user:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [id, token]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
        );
    }

    if (!client) {
        return (
            <div className="text-center py-20">
                <p className="text-slate-500">Client not found.</p>
                <Link to="/admin/clients" className="text-blue-600 hover:underline mt-2 inline-block">← Back to Clients</Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link to="/admin/clients" className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-500">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Client Profile</h1>
                    <p className="text-slate-500 mt-1">Detailed overview of {client.name}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Column: Client Details */}
                <div className="space-y-6 lg:col-span-1">
                    {/* Main Info Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                                <Building2 className="w-8 h-8" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">{client.name}</h2>
                                <span className="inline-block mt-1 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
                                    Active Account
                                </span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <hr className="border-slate-100" />

                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <Mail className="w-4 h-4 text-slate-400" />
                                    <span>{client.email}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <User className="w-4 h-4 text-slate-400" />
                                    <span>Role: {client.role}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <Clock className="w-4 h-4 text-slate-400" />
                                    <span>Joined: {new Date(client.created_at).toLocaleDateString()}</span>
                                </div>
                                {client.company_name && (
                                    <div className="flex items-center gap-3 text-sm text-slate-600">
                                        <Building2 className="w-4 h-4 text-slate-400" />
                                        <span>Company: {client.company_name}</span>
                                    </div>
                                )}
                                {client.industry && (
                                    <div className="flex items-center gap-3 text-sm text-slate-600">
                                        <Briefcase className="w-4 h-4 text-slate-400" />
                                        <span>Industry: {client.industry}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Additional Info */}
                <div className="space-y-6 lg:col-span-2">
                    {/* Stat Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><CreditCard className="w-5 h-5" /></div>
                                <p className="text-sm text-slate-500 font-medium">Company</p>
                            </div>
                            <p className="text-xl font-bold text-slate-800">{client.company_name || 'Not specified'}</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Briefcase className="w-5 h-5" /></div>
                                <p className="text-sm text-slate-500 font-medium">Industry</p>
                            </div>
                            <p className="text-xl font-bold text-slate-800">{client.industry || 'Not specified'}</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-slate-50 text-slate-600 rounded-lg"><FileText className="w-5 h-5" /></div>
                                <p className="text-sm text-slate-500 font-medium">Member Since</p>
                            </div>
                            <p className="text-xl font-bold text-slate-800">{new Date(client.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                        </div>
                    </div>

                    {/* Account Details */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <h3 className="font-bold text-slate-800 mb-4">Account Details</h3>
                        <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm">
                            <div>
                                <p className="text-slate-500 font-medium">User ID</p>
                                <p className="text-slate-800 font-semibold">#{client.id}</p>
                            </div>
                            <div>
                                <p className="text-slate-500 font-medium">Email</p>
                                <p className="text-slate-800 font-semibold">{client.email}</p>
                            </div>
                            <div>
                                <p className="text-slate-500 font-medium">Full Name</p>
                                <p className="text-slate-800 font-semibold">{client.name}</p>
                            </div>
                            <div>
                                <p className="text-slate-500 font-medium">Account Type</p>
                                <p className="text-slate-800 font-semibold">{client.role}</p>
                            </div>
                            <div>
                                <p className="text-slate-500 font-medium">Company Name</p>
                                <p className="text-slate-800 font-semibold">{client.company_name || 'Not specified'}</p>
                            </div>
                            <div>
                                <p className="text-slate-500 font-medium">Industry</p>
                                <p className="text-slate-800 font-semibold">{client.industry || 'Not specified'}</p>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminClientProfile;
