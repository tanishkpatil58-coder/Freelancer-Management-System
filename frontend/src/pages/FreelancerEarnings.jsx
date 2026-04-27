import { useState, useEffect } from 'react';
import useCurrencyStore from '../store/useCurrencyStore';
import useAuthStore from '../store/useAuthStore';
import { Download, Eye, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';

const FreelancerEarnings = () => {
    const { symbol } = useCurrencyStore();
    const { token } = useAuthStore();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5000/api/payments', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPayments(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchPayments();
        }
    }, [token]);

    const handleDownloadCSV = () => {
        if (payments.length === 0) return;
        const headers = ['Date', 'Note', 'Status', 'Amount'];
        const rows = payments.map(p => [new Date(p.date).toLocaleDateString(), p.note, p.status, `${symbol}${p.amount}`]);
        const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'my_payments.csv'; a.click();
        URL.revokeObjectURL(url);
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
    );

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">My Payments</h1>
                    <p className="text-slate-500 mt-1">History of all processed transactions</p>
                </div>
                <button onClick={handleDownloadCSV} className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg font-medium transition-colors shadow-sm text-sm">
                    <Download className="w-4 h-4" />
                    Download CSV
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-medium">
                            <tr>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Note</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {payments.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <AlertCircle className="w-8 h-8 text-slate-200" />
                                            <p>No payments found in history.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                payments.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 text-slate-500">{new Date(p.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4">{p.note}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                                                p.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                                            }`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-900">{symbol}{parseFloat(p.amount).toLocaleString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default FreelancerEarnings;
