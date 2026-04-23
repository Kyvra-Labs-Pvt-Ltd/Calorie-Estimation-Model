import React from 'react';
import { ArrowRight, Sparkles, Target, Zap } from 'lucide-react';

export default function LandingHero({ onStart }) {
    return (
        <section style={{ padding: '4rem 0', textAlign: 'center' }}>
            <div className="animate-fade-in">
                <div style={{ 
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem', 
                    background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', 
                    padding: '0.5rem 1.25rem', borderRadius: '99px', fontSize: '0.85rem', 
                    fontWeight: 700, marginBottom: '2rem' 
                }}>
                    <Sparkles size={16} />
                    <span>NEXT-GEN FOOD RECOGNITION</span>
                </div>
                
                <h1 style={{ fontSize: '4.5rem', lineHeight: 1.1, marginBottom: '1.5rem', maxWidth: '900px', margin: '0 auto 1.5rem' }}>
                    Track Your Nutrition with <br/>
                    <span className="text-gradient">Artificial Intelligence</span>
                </h1>
                
                <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 3rem' }}>
                    Stop manual logging. Snap a photo of your plate and let our AI calculate calories, protein, and fats instantly.
                </p>

                <div className="flex-center" style={{ gap: '1.5rem' }}>
                    <button className="btn-premium btn-premium-primary" style={{ padding: '1.25rem 3rem', fontSize: '1.1rem' }} onClick={onStart}>
                        Start Scanning Now <ArrowRight size={20} />
                    </button>
                </div>

                <div className="grid-2" style={{ marginTop: '5rem', maxWidth: '800px', margin: '5rem auto 0' }}>
                    <div className="flex-center" style={{ gap: '1rem', textAlign: 'left' }}>
                        <div style={{ background: 'white', padding: '1rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-premium)' }}>
                            <Target size={24} color="var(--primary)" />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800 }}>98% Accuracy</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Trained on 12k+ food images</div>
                        </div>
                    </div>
                    <div className="flex-center" style={{ gap: '1rem', textAlign: 'left' }}>
                        <div style={{ background: 'white', padding: '1rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-premium)' }}>
                            <Zap size={24} color="var(--secondary)" />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800 }}>Real-time Results</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Powered by RTX 3070 GPU</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
