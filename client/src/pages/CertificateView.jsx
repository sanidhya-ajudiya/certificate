import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, Share2, CornerUpLeft, Award, Calendar, User, Briefcase, CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { QRCodeSVG } from 'qrcode.react';

const CertificateView = () => {
    const { id } = useParams();
    const [certificate, setCertificate] = useState(null);
    const [loading, setLoading] = useState(true);
    const certificateRef = useRef(null);

    useEffect(() => {
        fetchCertificate();
    }, [id]);

    const fetchCertificate = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/api/certificates/verify/${id}`);
            setCertificate(res.data);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Certificate not found');
            setCertificate(null);
        } finally {
            setLoading(false);
        }
    };

    const downloadPDF = async () => {
        if (!certificateRef.current) return;
        
        toast.loading('Generating PDF...', { id: 'pdf' });
        try {
             // Scale up for better quality
            const canvas = await html2canvas(certificateRef.current, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff'
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('l', 'mm', 'a4'); // landscape
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Certificate_${certificate.certificateId}.pdf`);
            toast.success('Successfully downloaded!', { id: 'pdf' });
        } catch (err) {
            toast.error('Failed to generate PDF', { id: 'pdf' });
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <p className="text-slate-500 font-medium">Verifying credentials...</p>
        </div>
    );

    if (!certificate) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            <div className="w-20 h-20 bg-red-100 text-red-500 rounded-3xl flex items-center justify-center mb-6">
                <ShieldCheck size={40} />
            </div>
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Invalid Certificate</h2>
            <p className="text-slate-500 max-w-sm mb-8">We couldn't find any official record matching this Certificate ID. Please verify the ID and try again.</p>
            <Link to="/" className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 transition-all shadow-lg active:scale-95">
                <CornerUpLeft size={20} />
                <span>Go Back Search</span>
            </Link>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-10 py-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shadow-sm">
                        <CheckCircle2 size={28} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 dark:text-white">Verification Successful</h2>
                        <p className="text-emerald-600 font-bold text-sm tracking-wide flex items-center gap-1">
                            <ShieldCheck size={14} /> VALID OFFICIAL RECORD
                        </p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={downloadPDF}
                        className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-xl active:scale-95"
                    >
                        <Download size={20} />
                        <span>Download PDF</span>
                    </button>
                    <button onClick={() => toast.success('Link copied to clipboard')} className="p-3 glass rounded-2xl text-slate-600 dark:text-slate-300 hover:text-primary transition-all shadow-sm">
                        <Share2 size={24} />
                    </button>
                </div>
            </header>

            {/* Premium Certificate Preview (A4 Aspect Ratio) */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                ref={certificateRef}
                className="relative bg-white text-slate-900 shadow-2xl p-12 md:p-20 border-[16px] border-slate-900 rounded-lg overflow-hidden transform-gpu"
                style={{ aspectRatio: '1.414/1' }}
            >
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/5 rounded-full -ml-32 -mb-32"></div>
                <div className="absolute top-10 left-10 w-40 h-40 border-l-[3px] border-t-[3px] border-amber-400"></div>
                <div className="absolute bottom-10 right-10 w-40 h-40 border-r-[3px] border-b-[3px] border-amber-400"></div>

                <div className="relative flex flex-col items-center justify-between h-full text-center">
                    <div className="flex flex-col items-center">
                        <div className="w-24 h-24 bg-slate-900 text-amber-400 rounded-full flex items-center justify-center mb-6 shadow-xl ring-4 ring-amber-400 ring-offset-2">
                            <Award size={48} />
                        </div>
                        <h1 className="text-5xl md:text-7xl font-serif text-slate-900 mb-2 uppercase tracking-[0.2em] font-black">Certificate</h1>
                        <p className="text-xl md:text-2xl font-medium text-slate-500 uppercase tracking-[0.5em] mb-12">Of Internship Completion</p>
                    </div>

                    <div className="space-y-6">
                        <p className="text-lg text-slate-500 italic">This is to certify that</p>
                        <h2 className="text-4xl md:text-6xl font-black text-slate-900 underline decoration-amber-400 decoration-wavy underline-offset-8">
                            {certificate.studentName}
                        </h2>
                        <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
                            has successfully completed their professional internship in the field of <br/>
                            <strong className="text-slate-900 font-extrabold text-2xl uppercase tracking-wider">{certificate.internshipDomain}</strong>
                        </p>
                        <p className="text-slate-500">
                             from <span className="text-slate-900 font-bold">{new Date(certificate.startDate).toLocaleDateString()}</span> to 
                             <span className="text-slate-900 font-bold"> {new Date(certificate.endDate).toLocaleDateString()}</span>
                        </p>
                    </div>

                    <div className="w-full flex justify-between items-end mt-12 px-6">
                        <div className="text-left space-y-4">
                            <div className="w-48 h-[1px] bg-slate-400"></div>
                            <div className="flex flex-col">
                                <span className="font-bold text-slate-900">Program Director</span>
                                <span className="text-xs text-slate-500">Official Signature</span>
                            </div>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm mb-2">
                                <QRCodeSVG value={`https://certverify.io/verify/${certificate.certificateId}`} size={80} />
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">ID: {certificate.certificateId}</span>
                        </div>

                        <div className="text-right space-y-4">
                            <div className="w-48 h-[1px] bg-slate-400 ml-auto"></div>
                            <div className="flex flex-col">
                                <span className="font-bold text-slate-900">Issue Date</span>
                                <span className="text-xs text-slate-500">{new Date(certificate.issueDate).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Detail Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass p-8 rounded-3xl space-y-6 shadow-lg">
                    <h3 className="text-xl font-bold flex items-center gap-2 mb-4 dark:text-white">
                        <Award className="text-primary" /> Internship Details
                    </h3>
                    <div className="space-y-4">
                         <DetailItem icon={<Briefcase size={18}/>} label="Domain" value={certificate.internshipDomain} />
                         <DetailItem icon={<Calendar size={18}/>} label="StartDate" value={new Date(certificate.startDate).toLocaleDateString()} />
                         <DetailItem icon={<Calendar size={18}/>} label="EndDate" value={new Date(certificate.endDate).toLocaleDateString()} />
                         <DetailItem icon={<Award size={18}/>} label="CertID" value={certificate.certificateId} />
                    </div>
                </div>
                <div className="glass p-8 rounded-3xl flex flex-col items-center justify-center space-y-4 shadow-lg">
                    <div className="p-4 bg-white dark:bg-white rounded-2xl shadow-inner">
                         <QRCodeSVG value={`https://cert-verify-app.vercel.app/verify/${certificate.certificateId}`} size={160} />
                    </div>
                    <p className="text-sm text-slate-500 font-medium text-center">
                        Scan this QR code to verify the <br/> authenticity of this document instantly.
                    </p>
                </div>
            </div>
        </div>
    );
};

const DetailItem = ({ icon, label, value }) => (
    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
            {icon}
            <span className="text-sm font-semibold">{label}</span>
        </div>
        <span className="font-bold text-slate-800 dark:text-gray-100 uppercase text-sm tracking-wide">{value}</span>
    </div>
);

export default CertificateView;
