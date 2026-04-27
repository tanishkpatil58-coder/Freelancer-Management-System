import { useState, useRef, useEffect } from 'react';
import useCurrencyStore from '../store/useCurrencyStore';
import useAuthStore from '../store/useAuthStore';
import { Download, ArrowRight, Eye, FileText, CheckCircle2, ChevronDown, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Payments = () => {
    const { symbol } = useCurrencyStore();
    const { token, user } = useAuthStore();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [pendingApprovals, setPendingApprovals] = useState([]);
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [selectedFreelancer, setSelectedFreelancer] = useState(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            
            // Fetch pending approvals
            const pendingRes = await fetch('http://localhost:5000/api/payments/pending', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const pendingData = await pendingRes.json();
            setPendingApprovals(Array.isArray(pendingData) ? pendingData : []);

            // Fetch payment history
            const historyRes = await fetch('http://localhost:5000/api/payments', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const historyData = await historyRes.json();
            setPaymentHistory(Array.isArray(historyData) ? historyData : []);

            setLoading(false);
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchData();
        }
    }, [token]);

    const handlePay = async () => {
        if (!selectedFreelancer) return;

        try {
            const res = await fetch('http://localhost:5000/api/payments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    freelancer_id: selectedFreelancer.freelancer_id,
                    amount: selectedFreelancer.total_amount,
                    date: new Date().toISOString().split('T')[0],
                    note: selectedFreelancer.notes || 'Payment for approved work'
                })
            });

            if (res.ok) {
                setSelectedFreelancer(null);
                fetchData();
            } else {
                const data = await res.json();
                alert(data.message || 'Error processing payment');
            }
        } catch (err) {
            alert(err.message);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
    );

    return (
        <div className="space-y-12 max-w-7xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Payments</h1>
                <p className="text-slate-500 mt-1">Settle invoices and view transaction history</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Pending Approvals */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-slate-900">Pending Approvals</h2>
                        <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs font-bold">{pendingApprovals.length} Freelancers</span>
                    </div>

                    <div className="space-y-4">
                        {pendingApprovals.length === 0 ? (
                            <div className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">No pending approvals</div>
                        ) : (
                            pendingApprovals.map((item) => (
                                <div 
                                    key={item.freelancer_id} 
                                    onClick={() => setSelectedFreelancer(item)}
                                    className={`bg-white rounded-xl shadow-sm border p-5 cursor-pointer transition-all ${
                                        selectedFreelancer?.freelancer_id === item.freelancer_id ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-100 hover:border-blue-200'
                                    }`}
                                >
                                    <div className="flex items-start gap-4 mb-6">
                                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                                            {item.initial}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">{item.name}</h3>
                                            <p className="text-sm text-slate-500">{item.items} items approved</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-slate-50 pt-4">
                                        <span className="text-sm text-slate-500 font-medium">Total Owing</span>
                                        <span className="text-lg font-bold text-slate-900">{symbol}{parseFloat(item.total_amount).toLocaleString()}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Right Column: Details/Placeholder */}
                <div>
                    <AnimatePresence mode="wait">
                        {selectedFreelancer ? (
                            <motion.div 
                                key="details"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="h-full bg-white border border-slate-200 rounded-xl shadow-sm p-8 flex flex-col"
                            >
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900">Generate Payment</h3>
                                        <p className="text-slate-500">Invoice details for {selectedFreelancer.name}</p>
                                    </div>
                                </div>

                                <div className="bg-slate-50 rounded-xl p-6 mb-8 flex-1 border border-slate-100">
                                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-200">
                                        <span className="text-slate-600 font-medium">Approved Items</span>
                                        <span className="font-bold text-slate-900">{selectedFreelancer.items}</span>
                                    </div>
                                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-200">
                                        <span className="text-slate-600 font-medium">Work Description</span>
                                        <span className="text-slate-900 text-right max-w-[200px] truncate" title={selectedFreelancer.notes}>{selectedFreelancer.notes}</span>
                                    </div>
                                    <div className="flex justify-between items-center mt-6">
                                        <span className="text-lg font-bold text-slate-900">Total Payable</span>
                                        <span className="text-2xl font-bold text-blue-600">{symbol}{parseFloat(selectedFreelancer.total_amount).toLocaleString()}</span>
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <button onClick={() => setSelectedFreelancer(null)} className="flex-1 py-3 border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors">
                                        Cancel
                                    </button>
                                    <button onClick={handlePay} className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">
                                        <CheckCircle2 className="w-5 h-5" />
                                        Confirm & Pay
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="placeholder"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="h-full min-h-[300px] border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-8 bg-slate-50/50"
                            >
                                <div className="relative" ref={dropdownRef}>
                                    <button 
                                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                        className="group flex flex-col items-center justify-center focus:outline-none"
                                    >
                                        <div className="w-12 h-12 bg-white rounded-full shadow-sm border border-slate-200 flex items-center justify-center text-slate-400 mb-4 group-hover:border-blue-300 group-hover:text-blue-500 transition-colors">
                                            <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">Select a Freelancer</h3>
                                        <p className="text-slate-500 text-center max-w-xs">Click here to choose a freelancer and generate their payment.</p>
                                    </button>

                                    {/* Dropdown Menu */}
                                    <AnimatePresence>
                                        {isDropdownOpen && (
                                            <motion.div 
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-64 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-10"
                                            >
                                                {pendingApprovals.length === 0 ? (
                                                    <div className="p-4 text-center text-sm text-slate-500">No pending approvals</div>
                                                ) : (
                                                    <div className="max-h-60 overflow-y-auto">
                                                        {pendingApprovals.map((item) => (
                                                            <button
                                                                key={item.freelancer_id}
                                                                onClick={() => {
                                                                    setSelectedFreelancer(item);
                                                                    setIsDropdownOpen(false);
                                                                }}
                                                                className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center gap-3 border-b border-slate-50 last:border-0 transition-colors"
                                                            >
                                                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                                                                    {item.initial}
                                                                </div>
                                                                <div>
                                                                    <div className="font-bold text-slate-900 text-sm">{item.name}</div>
                                                                    <div className="text-xs text-slate-500 font-medium">Due: {symbol}{parseFloat(item.total_amount).toLocaleString()}</div>
                                                                </div>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Bottom Section: Payment History */}
            <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Payment History</h2>
                        <p className="text-slate-500 text-sm">Record of all past transactions</p>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg font-medium transition-colors shadow-sm text-sm">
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
                                    <th className="px-6 py-4">Freelancer</th>
                                    <th className="px-6 py-4">Note</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Amount</th>
                                    <th className="px-6 py-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {paymentHistory.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                            <div className="flex flex-col items-center gap-2">
                                                <AlertCircle className="w-8 h-8 text-slate-300" />
                                                <p>No payment history found</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paymentHistory.map((payment) => (
                                        <tr key={payment.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 text-slate-500">{new Date(payment.date).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 font-bold text-slate-900">{payment.freelancer_name}</td>
                                            <td className="px-6 py-4 max-w-xs truncate" title={payment.note}>{payment.note}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                                                    payment.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                }`}>
                                                    {payment.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-bold text-slate-900">{symbol}{parseFloat(payment.amount).toLocaleString()}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default Payments;
