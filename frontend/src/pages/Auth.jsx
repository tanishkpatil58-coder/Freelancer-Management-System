import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';
import { ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [role, setRole] = useState('FREELANCER');
    
    // Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const setAuth = useAuthStore(state => state.setAuth);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            if (isLogin) {
                // Login Flow
                const response = await axios.post('http://localhost:5000/api/auth/login', {
                    email,
                    password
                });
                
                const { user, token } = response.data;
                setAuth(user, token);
                
                // Role-based redirection
                if (user.role === 'ADMIN') {
                    navigate('/admin-dashboard');
                } else if (user.role === 'CLIENT') {
                    navigate('/client-dashboard');
                } else {
                    navigate('/freelancer-dashboard');
                }
            } else {
                // Register Flow
                await axios.post('http://localhost:5000/api/auth/register', {
                    name,
                    email,
                    password,
                    role
                });
                
                // Switch to login after successful registration
                setIsLogin(true);
                setError('');
                alert('Account created successfully! Please log in.');
            }
        } catch (err) {
            setError(err.response?.data?.message || `${isLogin ? 'Login' : 'Registration'} failed. Please try again.`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-gray-900 transition-colors p-4">
            <div className="flex items-center space-x-3 mb-8">
                <img src="/logo2.png" alt="Freelanco Logo" className="h-12 w-auto object-contain" />
            </div>
            <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden">
                
                {/* Tabs */}
                <div className="flex border-b border-gray-100 dark:border-gray-700 relative">
                    <button
                        onClick={() => { setIsLogin(true); setError(''); }}
                        className={`flex-1 py-4 text-center font-medium transition-colors relative z-10 ${
                            isLogin 
                            ? 'text-blue-600 dark:text-blue-400' 
                            : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                        }`}
                    >
                        Login
                        {isLogin && (
                            <motion.div 
                                layoutId="tab-indicator" 
                                className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" 
                            />
                        )}
                    </button>
                    <button
                        onClick={() => { setIsLogin(false); setError(''); }}
                        className={`flex-1 py-4 text-center font-medium transition-colors relative z-10 ${
                            !isLogin 
                            ? 'text-blue-600 dark:text-blue-400' 
                            : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                        }`}
                    >
                        Create Account
                        {!isLogin && (
                            <motion.div 
                                layoutId="tab-indicator" 
                                className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" 
                            />
                        )}
                    </button>
                </div>

                <div className="p-8">
                    {/* Role Selector */}
                    <div className="flex bg-slate-100 dark:bg-gray-700/50 rounded-xl p-1 mb-8 relative">
                        {['FREELANCER', 'CLIENT', 'ADMIN'].map((r) => (
                            <button
                                key={r}
                                type="button"
                                onClick={() => setRole(r)}
                                className={`flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors relative z-10 ${
                                    role === r 
                                    ? 'text-blue-600 dark:text-blue-400' 
                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                                }`}
                            >
                                {role === r && (
                                    <motion.div
                                        layoutId="role-pill"
                                        className="absolute inset-0 bg-white dark:bg-gray-600 rounded-lg shadow-sm -z-10"
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    />
                                )}
                                {r.charAt(0) + r.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>
                    
                    {error && (
                        <div className="mb-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-sm text-center">
                            {error}
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit} className="flex flex-col">
                        <AnimatePresence initial={false}>
                            {!isLogin && (
                                <motion.div
                                    key="name-input"
                                    initial={{ height: 0, opacity: 0, overflow: 'hidden', marginBottom: 0 }}
                                    animate={{ height: 'auto', opacity: 1, marginBottom: 20 }}
                                    exit={{ height: 0, opacity: 0, overflow: 'hidden', marginBottom: 0 }}
                                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                                >
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200 mb-1.5">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:ring-blue-400/20 dark:focus:border-blue-400 transition-all text-slate-700 dark:text-gray-100 placeholder-slate-400"
                                        placeholder="John Doe"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="mb-5">
                            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200 mb-1.5">
                                Email Address
                            </label>
                            <input
                                type="email"
                                required
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:ring-blue-400/20 dark:focus:border-blue-400 transition-all text-slate-700 dark:text-gray-100 placeholder-slate-400"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200 mb-1.5">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:ring-blue-400/20 dark:focus:border-blue-400 transition-all text-slate-700 dark:text-gray-100 placeholder-slate-400 tracking-wider"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-medium transition-colors flex items-center justify-center group disabled:opacity-70 mt-4"
                        >
                            {loading 
                                ? (isLogin ? 'Signing in...' : 'Creating account...') 
                                : (
                                    <>
                                        {isLogin ? 'Sign In' : 'Create Account'}
                                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )
                            }
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Auth;
