import React, { useState, useEffect } from 'react';
import { getAlerts, approvePhoto, rejectPhoto } from '../services/api';

const Alerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [processing, setProcessing] = useState({});

    useEffect(() => {
        fetchAlerts();
    }, []);

    const fetchAlerts = async () => {
        try {
            const data = await getAlerts();
            setAlerts(data);
        } catch (err) {
            setError('Communication error with the server');
        } finally {
            setLoading(false);
        }
    };

    const handleDecision = async (photoId, type) => {
        setProcessing({ ...processing, [photoId]: true });
        try {
            if (type === 'approve') await approvePhoto(photoId);
            else await rejectPhoto(photoId);

            // Update local state by removing the alert
            setAlerts(prev => prev.filter(alert => alert.photo.id !== photoId));
        } catch (err) {
            alert(`Failed to record your decision. Please try again.`);
        } finally {
            setProcessing({ ...processing, [photoId]: false });
        }
    };

    const getImageUrl = (photo) => {
        const url = photo.processed_image || photo.original_image;
        return url.startsWith('http') ? url : `http://localhost:8000${url}`;
    };

    if (loading) return (
        <div className="flex justify-center py-40">
            <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-3xl mx-auto px-4 py-6 font-sans">
            <div className="flex justify-between items-center mb-6 border-b border-slate-200 pb-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
                </div>
                {alerts.length > 0 && (
                    <span className="bg-rose-100 text-rose-600 text-xs font-bold px-2 py-1 rounded-full">
                        {alerts.length} new
                    </span>
                )}
            </div>

            {alerts.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-slate-100 shadow-sm">
                    <div className="text-4xl mb-4">🔔</div>
                    <h3 className="text-lg font-bold text-slate-800">No new notifications</h3>
                    <p className="text-slate-500 text-sm">When matching faces are detected, they will appear here.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {alerts.map((alert) => (
                        <div key={alert.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-start sm:items-center transition-all hover:shadow-md">
                            {/* Thumbnail */}
                            <div className="relative w-16 h-16 shrink-0 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                                <img
                                    src={getImageUrl(alert.photo)}
                                    alt="Detection"
                                    className="w-full h-full object-cover blur-sm hover:blur-none transition-all duration-300"
                                />
                            </div>

                            {/* Content */}
                            <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-1">
                                    <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Tag Request</span>
                                </div>
                                <p className="text-sm text-slate-800 font-medium leading-relaxed">
                                    <span className="font-bold">@{alert.photo?.uploaded_by?.username || 'User'}</span> tagged you in a photo.
                                    <span className="block text-slate-500 text-xs font-normal mt-0.5">"{alert.message}"</span>
                                </p>
                                <p className="text-[10px] text-slate-400 mt-1">{new Date(alert.created_at).toLocaleDateString()}</p>
                            </div>

                            {/* Actions */}
                            <div className="flex space-x-2 w-full sm:w-auto mt-2 sm:mt-0">
                                <button
                                    onClick={() => handleDecision(alert.photo.id, 'approve')}
                                    disabled={processing[alert.photo.id]}
                                    className="flex-1 sm:flex-none px-4 py-2 bg-primary-600 text-white text-xs font-bold rounded-lg hover:bg-primary-700 transition-colors shadow-sm disabled:opacity-50"
                                >
                                    {processing[alert.photo.id] ? '...' : 'Confirm'}
                                </button>
                                <button
                                    onClick={() => handleDecision(alert.photo.id, 'reject')}
                                    disabled={processing[alert.photo.id]}
                                    className="flex-1 sm:flex-none px-4 py-2 bg-white text-slate-700 border border-slate-200 text-xs font-bold rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                                >
                                    {processing[alert.photo.id] ? '...' : 'Remove'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Alerts;
