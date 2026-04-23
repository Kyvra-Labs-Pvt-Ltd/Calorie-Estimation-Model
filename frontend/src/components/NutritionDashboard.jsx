import React, { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, Zap, Beef, Wheat, Droplets, ArrowLeft, CheckCircle2, Search, PlusCircle, Sparkles, Eye, Edit2 } from 'lucide-react';

const MacroCard = ({ label, value, unit, color, icon: Icon }) => (
    <div className="glass-effect" style={{
        padding: '1.5rem', borderRadius: 'var(--radius-md)', flex: 1,
        borderBottom: `4px solid ${color}`, background: 'white'
    }}>
        <div style={{ color, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Icon size={20} />
            <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
        </div>
        <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {value}<span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginLeft: '4px' }}>{unit}</span>
        </div>
    </div>
);

export default function NutritionDashboard({ predictions, imageUrl, onCancel }) {
    const [selectedItems, setSelectedItems] = useState({});
    const [portions, setPortions] = useState({});
    const [editingItem, setEditingItem] = useState(null);
    const [customNames, setCustomNames] = useState({});
    const [viewMode, setViewMode] = useState('bounded');
    const items = predictions?.items || [];

    useEffect(() => {
        const sel = {};
        const por = {};
        items.forEach((item, idx) => {
            const key = item.label_canonical || `item_${idx}`;
            sel[key] = true;
            por[key] = item.portion_g || 100;
        });
        setSelectedItems(sel);
        setPortions(por);
    }, [predictions]);

    const handleRename = (oldName, newName) => {
        setCustomNames(prev => ({ ...prev, [oldName]: newName }));
        setEditingItem(null);
    };

    const calculateTotals = () => {
        let calories = 0, protein = 0, fat = 0;
        items.forEach((item, idx) => {
            const key = item.label_canonical || `item_${idx}`;
            if (selectedItems[key]) {
                const factor = (portions[key] || 100) / 100;
                calories += (item.calories || 0) * factor;
                protein += (item.protein || 0) * factor;
                fat += (item.fats || item.fat || 0) * factor;
            }
        });
        return { calories, protein, fat };
    };

    const totals = calculateTotals();

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <button className="btn-premium btn-premium-secondary" onClick={onCancel}>
                    <ArrowLeft size={18} /> Back to Scan
                </button>
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    color: '#10b981', fontWeight: 700, fontSize: '0.9rem',
                    background: 'rgba(16, 185, 129, 0.1)', padding: '0.5rem 1rem', borderRadius: '99px'
                }}>
                    <CheckCircle2 size={18} />
                    <span>Automatically Logged to History</span>
                </div>
            </div>

            <div className="grid-2">
                {/* Left: Visual Evidence */}
                <div className="glass-effect" style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', height: 'fit-content' }}>
                    {/* View Selector Tabs */}
                    <div style={{
                        display: 'flex', background: '#f8fafc', padding: '0.5rem',
                        gap: '0.5rem', borderBottom: '1px solid #e2e8f0'
                    }}>
                        {['original', 'bounded', 'boundary'].map(mode => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode)}
                                style={{
                                    flex: 1, padding: '0.6rem', borderRadius: 'var(--radius-md)',
                                    border: 'none', cursor: 'pointer', fontWeight: 700,
                                    fontSize: '0.75rem', textTransform: 'capitalize',
                                    background: viewMode === mode ? 'white' : 'transparent',
                                    color: viewMode === mode ? 'var(--primary)' : 'var(--text-muted)',
                                    boxShadow: viewMode === mode ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {mode === 'boundary' ? 'Boundary Booster' : `${mode} View`}
                            </button>
                        ))}
                    </div>

                    <div style={{ position: 'relative' }}>
                        <img
                            src={viewMode === 'boundary' && predictions?.debug_image ? `data:image/jpeg;base64,${predictions.debug_image}` : imageUrl}
                            alt="Meal"
                            style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block' }}
                        />

                        {viewMode === 'bounded' && (
                            <svg
                                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                                viewBox="0 0 1 1"
                                preserveAspectRatio="none"
                            >
                                {items.map((item, idx) => {
                                    const key = item.label_canonical || `item_${idx}`;
                                    if (!selectedItems[key] || !item.box) return null;
                                    const [x1, y1, x2, y2] = item.box;
                                    return (
                                        <rect
                                            key={idx}
                                            x={x1} y={y1} width={x2 - x1} height={y2 - y1}
                                            fill="transparent"
                                            stroke="var(--primary)"
                                            strokeWidth="0.005"
                                            style={{ filter: 'drop-shadow(0 0 8px var(--primary))', opacity: 0.8 }}
                                        />
                                    );
                                })}
                            </svg>
                        )}

                        <div style={{
                            position: 'absolute', bottom: '1rem', right: '1rem',
                            background: 'rgba(0,0,0,0.7)', color: 'white',
                            padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem'
                        }} className="flex-center">
                            <div style={{
                                width: '8px', height: '8px', borderRadius: '50%',
                                background: (predictions?.average_confidence || 0) > 0.7 ? '#10b981' : '#f59e0b',
                                marginRight: '0.5rem'
                            }}></div>
                            AI Confidence: {((predictions?.average_confidence || 0) * 100).toFixed(0)}%
                        </div>
                    </div>

                    <div style={{ padding: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.4rem' }}>Detailed Breakdown</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {items.map((item, idx) => {
                                const key = item.label_canonical || `item_${idx}`;
                                return (
                                    <div key={idx} className="flex-center justify-between" style={{
                                        padding: '1rem', borderRadius: 'var(--radius-md)',
                                        background: selectedItems[key] ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                                        border: '1px solid #f1f5f9', transition: 'all 0.3s'
                                    }}>
                                        <div className="flex-center" style={{ gap: '1rem' }}>
                                            <input
                                                type="checkbox" checked={selectedItems[key]}
                                                onChange={() => setSelectedItems(p => ({ ...p, [key]: !p[key] }))}
                                                style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--primary)' }}
                                            />
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    {editingItem === key ? (
                                                        <input
                                                            autoFocus
                                                            defaultValue={customNames[key] || item.label}
                                                            onBlur={(e) => handleRename(key, e.target.value)}
                                                            onKeyDown={(e) => e.key === 'Enter' && handleRename(key, e.target.value)}
                                                            style={{ border: '1px solid var(--primary)', borderRadius: '4px', padding: '2px 4px' }}
                                                        />
                                                    ) : (
                                                        <>
                                                            <div style={{ fontWeight: 700, fontSize: '1.1rem', textTransform: 'capitalize' }}>
                                                                {customNames[key] || item.label.replace(/_/g, ' ')}
                                                            </div>
                                                            <button
                                                                onClick={() => setEditingItem(key)}
                                                                style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                                                            >
                                                                <Edit2 size={14} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                                    {((portions[key] || 100) / 100 * item.calories).toFixed(0)} kcal
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex-center" style={{ gap: '0.5rem' }}>
                                            <input
                                                type="number" value={portions[key] || 0}
                                                onChange={(e) => setPortions(p => ({ ...p, [key]: parseInt(e.target.value) || 0 }))}
                                                style={{ width: '60px', padding: '0.4rem', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}
                                            />
                                            <span style={{ fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.9rem' }}>g</span>
                                        </div>
                                    </div>
                                );
                            })}

                            <button className="flex-center justify-center" style={{
                                padding: '1rem', border: '2px dashed #e2e8f0', borderRadius: 'var(--radius-md)',
                                background: 'none', cursor: 'pointer', color: 'var(--text-muted)', gap: '0.5rem',
                                fontWeight: 700, transition: 'all 0.2s'
                            }} onClick={() => setEditingItem('NEW_ITEM')}>
                                <PlusCircle size={20} /> Add Missing Item
                            </button>

                            {editingItem === 'NEW_ITEM' && (
                                <div className="glass-effect animate-fade-in" style={{ padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)' }}>
                                    <input
                                        autoFocus placeholder="Type food name (e.g. Idli)..."
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                const name = e.target.value;
                                                // Simplified add logic for demo
                                                setCustomNames(p => ({ ...p, [name]: name }));
                                                setSelectedItems(p => ({ ...p, [name]: true }));
                                                setPortions(p => ({ ...p, [name]: 150 }));
                                                setEditingItem(null);
                                            }
                                        }}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Nutrition & Insights */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div className="glass-effect" style={{
                        padding: '2.5rem', borderRadius: 'var(--radius-xl)',
                        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', color: 'white'
                    }}>
                        <div style={{ opacity: 0.7, fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem' }}>TOTAL CALORIES</div>
                        <div style={{ fontSize: '4.5rem', fontWeight: 800, lineHeight: 1, marginBottom: '1rem' }}>
                            {totals.calories.toFixed(0)}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontWeight: 600 }}>
                            <Sparkles size={18} />
                            <span>Optimal serving size detected</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <MacroCard label="Protein" value={totals.protein.toFixed(1)} unit="g" color="var(--pro-color)" icon={Beef} />
                        <MacroCard label="Fats" value={totals.fat.toFixed(1)} unit="g" color="var(--fat-color)" icon={Droplets} />
                    </div>

                    <div className="glass-effect" style={{ padding: '1.5rem', borderRadius: 'var(--radius-xl)', background: 'rgba(99, 102, 241, 0.03)', border: '1px dashed var(--primary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--primary)' }}>
                            <Search size={18} />
                            <span style={{ fontWeight: 800, fontSize: '0.9rem', textTransform: 'uppercase' }}>AI Portion Logic</span>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {items.map((item, i) => (
                                <div key={i} style={{ marginBottom: '0.5rem' }}>
                                    <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{item.name}</div>
                                    <div style={{ fontFamily: 'monospace', background: 'rgba(0,0,0,0.05)', padding: '4px 8px', borderRadius: '4px', marginTop: '4px' }}>
                                        Area: {item.box_area?.toLocaleString()} px² | Est: {item.portion_g}g
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* <div className="glass-effect" style={{ padding: '2rem', borderRadius: 'var(--radius-xl)', background: 'white' }}>
                        <div className="flex-center justify-between" style={{ marginBottom: '1rem' }}>
                            <div className="text-gradient" style={{ fontWeight: 800, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Zap size={20} /> AI Health Analysis
                            </div>
                        </div>
                        <p style={{ color: 'var(--text-main)', fontSize: '1rem', lineHeight: 1.6 }}>
                            {totals.protein > 20 
                                ? `This meal is excellent for muscle building with ${totals.protein.toFixed(1)}g of protein. ` 
                                : totals.calories > 500 
                                    ? "This is a high-energy meal. " 
                                    : "This looks like a light and balanced meal. "}
                            {totals.fat > 20 
                                ? "It's quite high in fats, so consider a lighter dinner later." 
                                : "The fat content is well-managed."}
                        </p>
                    </div> */}

                    <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem' }}>
                        <button className="btn-premium btn-premium-primary" style={{ flex: 1, justifyContent: 'center', padding: '1.25rem' }} onClick={onCancel}>
                            <PlusCircle size={20} /> Scan Another Meal
                        </button>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="rating-btn glass-effect"><ThumbsUp size={20} /></button>
                            <button className="rating-btn glass-effect"><ThumbsDown size={20} /></button>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .rating-btn {
                    width: 56px; height: 56px; border-radius: 50%; border: none;
                    display: flex; align-items: center; justify-content: center;
                    cursor: pointer; transition: all 0.2s; background: white;
                }
                .rating-btn:hover { transform: scale(1.1); color: var(--primary); }
            `}</style>
        </div>
    );
}
