import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, Award, QrCode, FileCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from 'axios';

const Home = () => {
    const [certId, setCertId] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!certId.trim()) return toast.error('Please enter a Certificate ID');

        setLoading(true);
        try {
            // Check if certificate exists first or just navigate?
            // Let's navigate to the view page where it will fetch.
            // Or fetch here and then navigate to show detail.
            // Better to navigate directly.
            navigate(`/verify/${certId.trim()}`);
        } catch (err) {
            toast.error('Search failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh]">
            {/* Hero Section */}
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center mb-12"
            >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6 border border-primary/20">
                    <ShieldCheck size={16} />
                    <span>Secure Verification System</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight">
                    Verify Your <span className="gradient-text">Achievements</span> <br/> 
                    with Confidence
                </h1>
                <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10">
                    Our platform provides a secure, fast, and reliable way to verify professional certificates and internship records instantly.
                </p>

                {/* Search Bar */}
                <form 
                    onSubmit={handleSearch}
                    className="relative max-w-xl mx-auto group"
                >
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                    </div>
                    <input 
                        type="text" 
                        value={certId}
                        onChange={(e) => setCertId(e.target.value)}
                        placeholder="Enter Certificate ID (e.g. CERT-12345)"
                        className="w-full pl-12 pr-32 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl dark:shadow-slate-900/50 focus:border-primary dark:focus:border-primary outline-none text-slate-800 dark:text-white transition-all text-lg"
                    />
                    <button 
                        type="submit"
                        disabled={loading}
                        className="absolute right-2 top-2 px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-primary/30 active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                    >
                        {loading ? 'Searching...' : 'Verify Now'}
                    </button>
                </form>
            </motion.div>

            {/* Features Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl mt-12">
                {[
                    { icon: <Award className="text-amber-500" />, title: "Official Authenticity", desc: "Every certificate is record-tied with our central database for 100% accuracy." },
                    { icon: <QrCode className="text-indigo-500" />, title: "Instant QR Check", desc: "Scan the QR code on physical copies to verify instantly on your mobile device." },
                    { icon: <FileCheck className="text-emerald-500" />, title: "E-Verify Ready", desc: "Secure digital signatures and verification logs for employers and institutions." }
                ].map((feature, i) => (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                        key={i}
                        className="p-6 bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
                    >
                        <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-4 shadow-inner">
                            {feature.icon}
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-gray-100 mb-2">{feature.title}</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Home;
