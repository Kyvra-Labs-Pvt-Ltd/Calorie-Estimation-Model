import React, { useState, useEffect } from 'react';
import { CalendarDays, Beef, Wheat, Droplets, Zap, Utensils, Search, Clock, ChevronRight } from 'lucide-react';

const MacroCircle = ({ label, value, color, percent }) => (
    <div className="flex-center flex-col" style={{ gap: '0.5rem' }}>
        <div style={{ 
            width: '60px', height: '60px', borderRadius: '50%', 
            border: `4px solid ${color}20`, position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <svg style={{ position: 'absolute', width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <circle 
                    cx="30" cy="30" r="26" fill="none" stroke={color} 
                    strokeWidth="4" strokeDasharray="163.36" 
                    strokeDashoffset={163.36 * (1 - (percent || 0))}
                    strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
            </svg>
            <span style={{ fontSize: '0.9rem', fontWeight: 800 }}>{value}g</span>
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{label}</span>
    </div>
);

export default function HistoryViewer() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/logs/recent?limit=50')
            .then(res => res.json())
            .then(data => {
                const grouped = {};
                (data.logs || []).forEach(log => {
                    const date = log.timestamp.split('T')[0];
                    if (!grouped[date]) {
                        grouped[date] = { date, totalCalories: 0, protein: 0, fat: 0, meals: [] };
                    }
                    grouped[date].totalCalories += log.total_calories || 0;
                    grouped[date].protein += log.total_protein || 0;
                    grouped[date].fat += log.total_fats || 0;
                    
                    const time = new Date(log.timestamp);
                    const hour = time.getHours();
                    let tag = "Snack";
                    if (hour >= 5 && hour < 11) tag = "Breakfast";
                    else if (hour >= 11 && hour < 16) tag = "Lunch";
                    else if (hour >= 16 && hour < 22) tag = "Dinner";

                    grouped[date].meals.push({
                        name: log.items?.map(i => i.label).join(", ") || "Unknown",
                        calories: log.total_calories || 0,
                        time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        tag: tag
                    });
                });
                setHistory(Object.values(grouped).sort((a, b) => b.date.localeCompare(a.date)));
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="flex-center" style={{ height: '400px', flexDirection: 'column', gap: '1rem' }}>
            <Zap className="animate-spin" color="var(--primary)" size={40} />
            <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Retrieving your nutrition logs...</span>
        </div>
    );

    return (
        <div className="animate-fade-in container-premium" style={{ maxWidth: '900px' }}>
            <div style={{ marginBottom: '3rem', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                <div>
                    <h2 style={{ fontSize: '3rem', lineHeight: 1.1, marginBottom: '0.5rem' }}>Your <br /><span className="text-gradient">Nutrition Journey</span></h2>
                    <p style={{ color: 'var(--text-muted)' }}>Automatically tracking every meal you scan.</p>
                </div>
                <div className="glass-effect" style={{ padding: '1.5rem 2rem', borderRadius: 'var(--radius-lg)', textAlign: 'right' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>TOTAL ENTRIES</div>
                    <div style={{ fontSize: '2rem', fontWeight: 800 }}>{history.length} Days</div>
                </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
                {history.map((day, idx) => (
                    <div key={idx} className="glass-effect" style={{ padding: '2.5rem', borderRadius: 'var(--radius-xl)', overflow: 'hidden', position: 'relative' }}>
                        {/* Day Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                            <div className="flex-center" style={{ gap: '1rem' }}>
                                <div style={{ background: 'var(--primary)', color: 'white', padding: '0.75rem', borderRadius: '16px', boxShadow: '0 8px 16px var(--primary-glow)' }}>
                                    <CalendarDays size={24} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>{day.meals.length} meals recorded</span>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1, marginBottom: '4px' }}>{day.totalCalories.toFixed(0)}</div>
                                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>DAILY KCAL</div>
                            </div>
                        </div>

                        {/* Macro Summary Circles */}
                        <div style={{ display: 'flex', gap: '2rem', marginBottom: '3rem', padding: '2rem', background: 'rgba(0,0,0,0.02)', borderRadius: 'var(--radius-lg)' }}>
                            <MacroCircle label="Protein" value={day.protein.toFixed(0)} color="var(--pro-color)" percent={Math.min(1, day.protein / 150)} />
                            <MacroCircle label="Fats" value={day.fat.toFixed(0)} color="var(--fat-color)" percent={Math.min(1, day.fat / 80)} />
                            <MacroCircle label="Carbs" value="?" color="var(--carb-color)" percent={0.4} />
                        </div>

                        {/* Meal List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {day.meals.map((meal, mIdx) => (
                                <div key={mIdx} className="meal-card-premium">
                                    <div style={{ 
                                        width: '4px', height: '40px', background: 'var(--primary)', 
                                        borderRadius: '99px', marginRight: '1rem' 
                                    }}></div>
                                    <div style={{ flex: 1 }}>
                                        <div className="flex-center justify-between" style={{ marginBottom: '4px' }}>
                                            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{meal.name}</div>
                                            <div style={{ fontWeight: 800, color: 'var(--primary)' }}>{meal.calories.toFixed(0)} kcal</div>
                                        </div>
                                        <div className="flex-center justify-between">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'white', background: 'var(--secondary)', padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>
                                                    {meal.tag}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                                    <Clock size={14} /> {meal.time}
                                                </div>
                                            </div>
                                            <ChevronRight size={18} color="#e2e8f0" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            
            {history.length === 0 && (
                <div className="glass-effect text-center" style={{ padding: '5rem', borderRadius: 'var(--radius-xl)' }}>
                    <div style={{ background: '#f8fafc', width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 2rem' }} className="flex-center">
                        <Search size={32} color="var(--text-muted)" />
                    </div>
                    <h3 style={{ marginBottom: '1rem' }}>No history found</h3>
                    <p style={{ color: 'var(--text-muted)', maxWidth: '300px', margin: '0 auto' }}>Scan your first meal to start your automated nutrition journal!</p>
                </div>
            )}

            <style>{`
                .meal-card-premium {
                    display: flex; align-items: center; padding: 1.5rem; 
                    background: white; border-radius: var(--radius-md);
                    border: 1px solid #f1f5f9; transition: all 0.3s ease;
                    cursor: pointer;
                }
                .meal-card-premium:hover {
                    transform: translateX(8px);
                    border-color: var(--primary);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.03);
                }
            `}</style>
        </div>
    );
}
