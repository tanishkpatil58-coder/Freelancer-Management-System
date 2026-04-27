import { useState } from 'react';
import useCurrencyStore from '../store/useCurrencyStore';
import { Upload, UserPlus, Mail, Building2, IndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';

const ClientDirectory = () => {
    const { symbol } = useCurrencyStore();

    const [team] = useState([
        { id: 1, name: 'Alice Chen', initial: 'A', role: 'UI Designer', email: 'alice@design.co', rate: '4,500.00', status: 'Active' },
        { id: 2, name: 'Ravi Kumar', initial: 'R', role: 'Full Stack Dev', email: 'ravi@dev.in', rate: '1,500.00', status: 'Active' },
        { id: 3, name: 'Carol Wu', initial: 'C', role: 'Copywriter', email: 'carol@write.me', rate: '3,000.00', status: 'Active' },
        { id: 4, name: 'Akash Singh', initial: 'A', role: 'Frontend Developer', email: 'a@gmail.com', rate: '2,000.00', status: 'Active' },
        { id: 5, name: 'Atul Sharma', initial: 'A', role: 'Frontend Developer', email: 'atul11@lmn.com', rate: '2,500.00', status: 'Active' },
        { id: 6, name: 'q', initial: 'q', role: 'w', email: 'q@gmail.com', rate: '6,969.00', status: 'Active' },
    ]);

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Team</h1>
                    <p className="text-slate-500 mt-1">Manage external talent and contractors</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg font-medium transition-colors shadow-sm">
                        <Upload className="w-4 h-4" />
                        Import Data
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-medium transition-colors shadow-sm">
                        <UserPlus className="w-4 h-4" />
                        Add Freelancer
                    </button>
                </div>
            </div>

            {/* Team Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {team.map((member, index) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.07, duration: 0.4 }}
                        key={member.id}
                        className="bg-white rounded-xl shadow-sm border border-slate-100 p-6"
                    >
                        {/* Avatar & Name */}
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-lg">
                                {member.initial}
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">{member.name}</h3>
                                <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded mt-0.5">
                                    {member.status}
                                </span>
                            </div>
                        </div>

                        {/* Info Rows */}
                        <div className="space-y-4 mb-6">
                            <div className="flex items-center gap-3 text-sm pb-4 border-b border-slate-50">
                                <Building2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                <span className="text-slate-700">{member.role}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm pb-4 border-b border-slate-50">
                                <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                <span className="text-blue-600">{member.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <IndianRupee className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                <span className="text-slate-700">{symbol}{member.rate} / hr</span>
                            </div>
                        </div>

                        {/* View Profile Button */}
                        <button className="w-full py-2.5 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg font-medium transition-colors text-sm">
                            View Profile
                        </button>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default ClientDirectory;
