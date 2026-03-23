import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Upload, FileText, Users, Eye, Search, Plus, Trash2, Edit, AlertCircle, FileUp, Download, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
    const [stats, setStats] = useState({ totalCertificates: 0, totalVerified: 0, recentUploads: [] });
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [showUpload, setShowUpload] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes, certsRes] = await Promise.all([
                api.get('/api/certificates/analytics'),
                api.get('/api/certificates')
            ]);
            setStats(statsRes.data);
            setCertificates(certsRes.data);
        } catch (err) {
            toast.error('Failed to fetch dashboard data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            const res = await api.post('/api/certificates/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const { results } = res.data;
            toast.success(`Upload success! ${results.success} added, ${results.failed} failed.`);
            fetchData();
            setShowUpload(false);
        } catch (err) {
            toast.error(err.response?.data?.message || 'File upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this certificate?')) return;
        try {
            await api.delete(`/api/certificates/${id}`);
            toast.success('Certificate deleted');
            fetchData();
        } catch (err) {
            toast.error('Delete failed');
        }
    };

    const filteredCerts = certificates.filter(cert => 
        cert.certificateId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.studentName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Admin Dashboard</h1>
                    <p className="text-slate-500 dark:text-slate-400">Welcome back, manager. Here's what's happening today.</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => setShowUpload(!showUpload)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95"
                    >
                        <Plus size={20} />
                        <span>Add Certificates</span>
                    </button>
                    <button onClick={fetchData} className="p-2.5 glass rounded-xl text-slate-500 hover:text-primary transition-all shadow-sm">
                        <svg className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                    </button>
                </div>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Certificates', value: stats.totalCertificates, icon: <FileText className="text-primary" />, bg: 'bg-primary/10' },
                    { label: 'Total Verified', value: stats.totalVerified, icon: <Eye className="text-indigo-500" />, bg: 'bg-indigo-500/10' },
                    { label: 'Success Rate', value: '100%', icon: <ShieldCheck className="text-emerald-500" />, bg: 'bg-emerald-500/10' },
                    { label: 'System Uptime', value: '99.9%', icon: <LayoutDashboard className="text-amber-500" />, bg: 'bg-amber-500/10' }
                ].map((stat, i) => (
                    <div key={i} className="flex flex-col p-6 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
                        <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center mb-4`}>
                            {stat.icon}
                        </div>
                        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{stat.label}</span>
                        <span className="text-2xl font-black text-slate-800 dark:text-white mt-1">{stat.value}</span>
                    </div>
                ))}
            </div>

            {/* Main Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Certificates Table */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">All Records</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                                type="text" 
                                placeholder="Search records..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-primary text-sm"
                            />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b dark:border-slate-700">
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Student</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Cert ID</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Domain</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {loading ? (
                                    <tr><td colSpan="4" className="px-6 py-10 text-center"><div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div></td></tr>
                                ) : filteredCerts.length === 0 ? (
                                    <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400 font-medium">No certificates found</td></tr>
                                ) : filteredCerts.map((cert) => (
                                    <tr key={cert._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-slate-800 dark:text-white">{cert.studentName}</div>
                                            <div className="text-xs text-slate-500">{new Date(cert.issueDate).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-xs text-primary font-bold">{cert.certificateId}</td>
                                        <td className="px-6 py-4"><span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-lg">{cert.internshipDomain}</span></td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button onClick={() => window.open(`/verify/${cert.certificateId}`)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"><Eye size={18} /></button>
                                                <button onClick={() => handleDelete(cert.certificateId)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={18} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Sidebar / Options */}
                <div className="space-y-6">
                    {/* Upload Management Section */}
                    <AnimatePresence>
                        {showUpload && (
                            <motion.div 
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="p-6 bg-white dark:bg-slate-800 rounded-3xl shadow-lg border-2 border-primary/20"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                        <FileUp className="text-primary" /> Bulk Upload
                                    </h3>
                                    <button onClick={() => setShowUpload(false)} className="text-slate-400 hover:text-red-500"><AlertCircle size={20} /></button>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                                    Upload an Excel (.xlsx) file with headers: Certificate ID, Student Name, Internship Domain, Start Date, End Date, Issue Date.
                                </p>
                                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all hover:border-primary">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <Upload className="w-10 h-10 text-slate-400 mb-3" />
                                        <p className="text-sm text-slate-600 dark:text-slate-300 font-bold">{uploading ? 'Processing File...' : 'Drop file or click to upload'}</p>
                                        <p className="text-xs text-slate-400 mt-1">Excel formats only</p>
                                    </div>
                                    <input type="file" className="hidden" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} disabled={uploading} />
                                </label>
                                <div className="mt-4 flex flex-col gap-2">
                                     <button className="text-xs text-primary font-bold flex items-center gap-1 hover:underline">
                                         <Download size={14} /> Download Sample Template
                                     </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Stats or Guidelines */}
                    {!showUpload && (
                        <div className="p-6 bg-indigo-600 text-white rounded-3xl shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20 relative overflow-hidden">
                            <div className="relative z-10">
                                <h3 className="text-xl font-bold mb-2">Usage Guide</h3>
                                <p className="text-indigo-100 text-sm mb-4 leading-relaxed">
                                    Maintain professional standards by verifying student data before bulk upload. All records are immutable after 24 hours.
                                </p>
                                <button className="px-4 py-2 bg-white text-indigo-600 font-bold rounded-xl text-xs hover:bg-indigo-50 transition-colors">
                                    View Documentation
                                </button>
                            </div>
                            <Users className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
