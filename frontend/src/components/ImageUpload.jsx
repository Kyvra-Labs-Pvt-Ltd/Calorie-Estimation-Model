import React, { useRef, useState } from 'react';
import { UploadCloud, Camera, Loader2, Sparkles, ShieldCheck } from 'lucide-react';

export default function ImageUpload({ onPredictions }) {
    const [dragActive, setDragActive] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [preview, setPreview] = useState(null);
    const fileInputRef = useRef(null);
    const cameraInputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(e.type === "dragenter" || e.type === "dragover");
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
    };

    const handleFile = async (file) => {
        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
        setIsScanning(true);
        
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/predict', { method: 'POST', body: formData });
            const data = await res.json();
            
            // Artificial delay for smooth UX transition
            setTimeout(() => {
                onPredictions(data, data.quality_warning, objectUrl);
                setIsScanning(false);
            }, 2000);
        } catch (err) {
            console.error(err);
            setIsScanning(false);
        }
    };

    return (
        <div className="glass-effect animate-fade-in" style={{ padding: '3rem', borderRadius: 'var(--radius-xl)', textAlign: 'center' }}>
            <div className="flex-center" style={{ marginBottom: '1.5rem' }}>
                <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '50%', color: 'var(--primary)' }}>
                    <Sparkles size={32} />
                </div>
            </div>
            
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Instant AI Analysis</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', maxWidth: '400px', margin: '0 auto 2.5rem' }}>
                Snap or upload a photo of your meal. Our advanced vision AI identifies everything on your plate in seconds.
            </p>

            {isScanning ? (
                <div style={{ position: 'relative', height: '350px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: '#000' }}>
                    <img src={preview} alt="Scanning" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
                    <div className="scan-line" style={{ 
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', 
                        background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
                        boxShadow: '0 0 20px var(--primary)',
                        animation: 'scanTopDown 2s ease-in-out infinite' 
                    }}></div>
                    <div className="flex-center" style={{ position: 'absolute', inset: 0, zIndex: 10, flexDirection: 'column', color: '#fff', gap: '1rem' }}>
                        <Loader2 size={40} className="animate-spin" />
                        <span style={{ fontWeight: 600, letterSpacing: '0.05em' }}>AI ANALYZING PLATE...</span>
                    </div>
                </div>
            ) : (
                <div className="grid-2">
                    <div 
                        onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        style={{ 
                            border: `2px dashed ${dragActive ? 'var(--primary)' : '#e2e8f0'}`,
                            borderRadius: 'var(--radius-lg)', padding: '3rem 1rem', cursor: 'pointer',
                            background: dragActive ? 'rgba(99, 102, 241, 0.05)' : 'white',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} style={{ display: 'none' }} />
                        <UploadCloud size={40} color={dragActive ? 'var(--primary)' : 'var(--text-muted)'} style={{ marginBottom: '1rem' }} />
                        <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Drop Image Here</h4>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>or click to browse</span>
                    </div>

                    <div 
                        onClick={() => cameraInputRef.current?.click()}
                        style={{ 
                            background: 'white', border: '1px solid #e2e8f0',
                            borderRadius: 'var(--radius-lg)', padding: '3rem 1rem', cursor: 'pointer',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
                    >
                        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} style={{ display: 'none' }} />
                        <Camera size={40} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                        <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Use Camera</h4>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>snap a fresh photo</span>
                    </div>
                </div>
            )}

            <div className="flex-center" style={{ marginTop: '2.5rem', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <ShieldCheck size={16} color="#10b981" />
                <span>Secure & Private Analysis</span>
            </div>

            <style>{`
                @keyframes scanTopDown {
                    0% { top: 0%; }
                    50% { top: 100%; }
                    100% { top: 0%; }
                }
                .animate-spin { animation: spin 1.5s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
