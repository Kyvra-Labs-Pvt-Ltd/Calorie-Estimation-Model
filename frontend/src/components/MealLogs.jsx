import React from 'react';
import { Utensils, Zap, Beef, Wheat, Droplets } from 'lucide-react';

const MacroCard = ({ icon, value, label, bg, color }) => (
    <div className="flex-col items-center justify-center p-4" style={{ flex: 1, background: bg, borderRadius: 'var(--radius-md)', transition: 'transform 0.2s', cursor: 'default' }}>
        <div className="mb-2" style={{ color: color }}>{icon}</div>
        <span className="font-bold text-lg" style={{ color: 'var(--text-main)' }}>{value}g</span>
        <span className="text-sm font-medium">{label}</span>
    </div>
);

export default function MealLogs({ logsData }) {
    if (!logsData || !logsData.totals) {
        return (
            <div className="glass-panel animate-fade-in" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p className="text-muted text-center">Loading your daily summary...</p>
            </div>
        );
    }

    const { logs, totals, date } = logsData;

    const displayDate = new Date(date).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
    });

    return (
        <div className="glass-panel summary-panel animate-fade-in flex-col" style={{ height: '100%' }}>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 style={{ marginBottom: '4px' }}>📅 Today’s Summary</h2>
                    <p className="text-sm">{displayDate}</p>
                </div>
                <div className="badge flex items-center" style={{ fontSize: '1rem', padding: '0.5rem 1rem', background: '#fee2e2', color: '#e11d48', borderRadius: '24px', fontWeight: '600' }}>
                    <Zap size={18} className="mr-2" />
                    {totals.calories} kcal
                </div>
            </div>

            <div className="flex justify-between gap-4 mb-8">
                <MacroCard icon={<Beef size={22} />} value={totals.protein} label="Protein" bg="#e0f2fe" color="#0284c7" />
                <MacroCard icon={<Wheat size={22} />} value={totals.carbs} label="Carbs" bg="#d1fae5" color="#059669" />
                <MacroCard icon={<Droplets size={22} />} value={totals.fat} label="Fat" bg="#f3e8ff" color="#7e22ce" />
            </div>

            <h3 className="mb-4">Today's Meals</h3>

            <div className="flex-col gap-3" style={{ overflowY: 'auto', flexGrow: 1, paddingRight: '0.25rem' }}>
                {logs.length === 0 ? (
                    <div className="text-center p-8 mt-4" style={{ background: '#f8fafc', borderRadius: 'var(--radius-lg)' }}>
                        <Utensils size={36} color="var(--text-muted)" className="mx-auto mb-3" />
                        <p className="text-sm" style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>You haven't logged any meals today.<br />Upload an image to get started!</p>
                    </div>
                ) : (
                    logs.map((log) => {
                        const time = new Date(log.timestamp).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit'
                        });
                        return (
                            <div key={log.id} className="prediction-card meal-item" style={{ cursor: 'default', transform: 'none' }}>
                                <div className="flex-col w-full">
                                    {log.meals ? (
                                        log.meals.map((mealObj, mIdx) => (
                                            <div key={mIdx} className="mb-3">
                                                <strong style={{ fontSize: '1.05rem', marginBottom: '8px', display: 'block' }}>{mealObj.dish}</strong>
                                                <div className="flex-col gap-1 mb-2">
                                                    {mealObj.items.map((item, idx) => (
                                                        <div key={idx} className="flex justify-between text-sm" style={{ color: 'var(--text-muted)' }}>
                                                            <span>• {item.name}</span>
                                                            <span>{item.quantity}g</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <>
                                            <strong style={{ fontSize: '1.05rem', marginBottom: '8px' }}>{log.meal || log.food}</strong>
                                            
                                            {log.items && log.items.length > 0 ? (
                                                <div className="flex-col gap-1 mb-2">
                                                    {log.items.map((item, idx) => (
                                                        <div key={idx} className="flex justify-between text-sm" style={{ color: 'var(--text-muted)' }}>
                                                            <span>• {item.name}</span>
                                                            <span>{item.quantity}g</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-sm text-muted mb-2">{log.portion_g}g</span>
                                            )}
                                        </>
                                    )}

                                    <span className="text-xs text-muted" style={{opacity: 0.7}}>{time}</span>
                                </div>
                                <div className="font-bold whitespace-nowrap" style={{ color: '#0f172a', background: '#f1f5f9', padding: '0.4rem 0.8rem', borderRadius: '12px', alignSelf: 'flex-start', marginLeft: 'auto' }}>
                                    {log.total_calories || log.calories} kcal
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
