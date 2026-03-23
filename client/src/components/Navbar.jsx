import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { ShieldCheck, LogOut, LayoutDashboard, Menu, X, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const { isAuthenticated, user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(
        localStorage.getItem('theme') === 'dark' || 
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
    );

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 glass shadow-sm border-b dark:border-slate-800">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="p-2 bg-primary rounded-xl text-white group-hover:rotate-12 transition-transform shadow-lg shadow-primary/30">
                            <ShieldCheck size={24} />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-gray-100">
                            Cert<span className="text-primary">Verify</span>
                        </span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link to="/" className="text-slate-600 dark:text-slate-300 hover:text-primary transition-colors font-medium">Verify</Link>
                        {isAuthenticated ? (
                            <>
                                <Link to="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-primary transition-colors font-medium flex items-center gap-2">
                                    <LayoutDashboard size={18} />
                                    <span>Dashboard</span>
                                </Link>
                                <button 
                                    onClick={handleLogout}
                                    className="px-4 py-2 text-sm font-medium text-white bg-accent rounded-lg hover:bg-opacity-90 transition-all flex items-center gap-2"
                                >
                                    <LogOut size={16} />
                                    <span>Logout</span>
                                </button>
                            </>
                        ) : null}
                        
                        {/* Theme Toggle */}
                        <button 
                            onClick={() => setDarkMode(!darkMode)}
                            className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                    </div>

                    {/* Mobile Toggle */}
                    <div className="md:hidden flex items-center gap-3">
                        <button onClick={() => setDarkMode(!darkMode)} className="p-2 text-slate-600 dark:text-slate-400">
                            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-600 dark:text-slate-400">
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden glass border-t dark:border-slate-800 overflow-hidden"
                    >
                        <div className="flex flex-col gap-4 p-4">
                            <Link 
                                to="/" 
                                onClick={() => setIsMenuOpen(false)}
                                className="p-2 text-slate-600 dark:text-slate-300 font-medium border-b border-transparent hover:border-primary"
                            >
                                Verify
                            </Link>
                            {isAuthenticated ? (
                                <>
                                    <Link 
                                        to="/dashboard" 
                                        onClick={() => setIsMenuOpen(false)}
                                        className="p-2 text-slate-600 dark:text-slate-300 font-medium"
                                    >
                                        Dashboard
                                    </Link>
                                    <button 
                                        onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                                        className="p-2 text-left text-accent font-medium"
                                    >
                                        Logout
                                    </button>
                                </>
                            ) : null}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
