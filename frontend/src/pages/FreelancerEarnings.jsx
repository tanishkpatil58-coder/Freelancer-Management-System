import { useState } from 'react';
import useCurrencyStore from '../store/useCurrencyStore';
import { Download, Eye } from 'lucide-react';

const FreelancerEarnings = () => {
    const { symbol } = useCurrencyStore();
    const [payments] = useState([]);

    const handleDownloadCSV = () => {
        if (payments.length === 0) return;
        const headers = ['Date', 'Note', 'Status', 'Amount'];
        const rows = payments.map(p => [p.date, p.note, p.status, `${symbol}${p.amount}`]);
        const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'my_payments.csv'; a.click();
        URL.revokeObjectURL(url);
    };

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
                                        No payments found in history.
                                    </td>
                                </tr>
                            ) : (
                                payments.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 text-slate-500">{p.date}</td>
                                        <td className="px-6 py-4">{p.note}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-xs font-bold">{p.status}</span>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-900">{symbol}{p.amount}</td>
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
