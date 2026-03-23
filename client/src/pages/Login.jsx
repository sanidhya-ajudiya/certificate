import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setCredentials } from '../store/slices/authSlice';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, Building, User } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!username || !password) return toast.error('Please enter all fields');

        setLoading(true);
        try {
            const response = await api.post('/api/admin/login', { username, password });
            const { token, role, username: userName } = response.data;
            
            // Credentials are set in redux and handled by api interceptor
            dispatch(setCredentials({ user: { username: userName, role }, token }));
            toast.success('Admin Login successful!');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
            // Check if seeded - if fail, maybe offer seeding
            // (Normally hidden, but for demo let's assume it's there)
            if (err.response?.status === 401 && username === 'admin' && password === 'admin123') {
                toast("Try seeding first if login fails", { icon: "🌱" });
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSeed = async () => {
        try {
            const res = await api.post('/api/admin/seed');
            toast.success(res.data.message);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Seed failed');
        }
    }

    return (
        <div className="flex items-center justify-center min-h-[70vh]">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md p-8 glass rounded-3xl shadow-2xl dark:shadow-slate-900/50"
            >
                <div className="flex flex-col items-center mb-8">
                    <div className="p-3 bg-primary rounded-2xl text-white shadow-lg shadow-primary/30 mb-4">
                        <Lock size={32} />
                    </div>
                    <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Admin Access</h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">Enter credentials to manage certificates</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1">Username</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <User className="text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                            </div>
                            <input 
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-slate-800 dark:text-white transition-all shadow-inner"
                                placeholder="Admin ID"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1">Password</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Lock className="text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                            </div>
                            <input 
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-12 pr-12 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-slate-800 dark:text-white transition-all shadow-inner"
                                placeholder="••••••••"
                            />
                            <button 
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-primary"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <button 
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 px-6 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/30 active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : 'Sign In'}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 text-center">
                    <button 
                        onClick={handleSeed}
                        className="text-xs text-slate-400 hover:text-primary transition-colors"
                    >
                        Missing admin? Click to seed initial account.
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
