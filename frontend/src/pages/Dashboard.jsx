import React, { useState, useEffect } from 'react';
import { getDashboard, getMyPhotos, deletePhoto } from '../services/api';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [dashboardData, photosData] = await Promise.all([
                    getDashboard(),
                    getMyPhotos()
                ]);
                setStats(dashboardData);
                setPhotos(photosData);
            } catch (err) {
                setError('Failed to load dashboard statistics');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const handleDelete = async (photoId) => {
        if (!window.confirm('Are you sure you want to delete this photo? This action cannot be undone.')) return;
        try {
            await deletePhoto(photoId);
            setPhotos(photos.filter(p => p.id !== photoId));
            setStats(prev => ({
                ...prev,
                total_posts: prev.total_posts - 1
            }));
        } catch (err) {
            alert('Failed to delete photo');
        }
    };

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-[70vh]">
            <div className="w-16 h-16 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">Loading Interface...</p>
        </div>
    );

    const getProfileImage = (url) => {
        if (!url) return 'https://via.placeholder.com/150';
        return url.startsWith('http') ? url : `http://localhost:8000${url}`;
    };

    return (
        <div className="max-w-[1600px] mx-auto px-4 py-6 font-sans">
            {/* Compact Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Overview</h1>
                    <p className="text-slate-500 text-xs mt-1">System Status: <span className="text-emerald-600 font-bold">Online</span></p>
                </div>
                <div className="flex space-x-2">
                    <ActionButton icon="📤" label="Upload" path="/upload" primary compact />
                    <ActionButton icon="⚙️" label="Settings" path="#" compact />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Left Sidebar: Profile & Stats */}
                <div className="lg:col-span-1 space-y-4">
                    {/* Social Style Profile Card */}
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                        <div className="h-24 bg-linear-to-r from-slate-800 to-slate-900"></div>
                        <div className="px-5 pb-5 relative">
                            <div className="flex justify-between items-end -mt-10 mb-3">
                                <img
                                    src={getProfileImage(stats?.profile_image)}
                                    alt="Profile"
                                    className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md bg-white"
                                />
                                <div className="mb-1">
                                    <StatusBadge status="approved" label="Verified" />
                                </div>
                            </div>
                            <h2 className="text-lg font-bold text-slate-900 leading-tight">{stats?.name}</h2>
                            <p className="text-slate-500 text-sm mb-4">{stats?.email}</p>

                            <div className="grid grid-cols-2 gap-2 text-center py-3 bg-slate-50 rounded-lg border border-slate-100">
                                <div>
                                    <p className="text-lg font-bold text-slate-900">{stats?.total_posts}</p>
                                    <p className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Posts</p>
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-slate-900">{stats?.total_alerts}</p>
                                    <p className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Detections</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Privacy Status - Compact */}
                    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="font-bold text-sm text-slate-800">Privacy Shield</h3>
                            <span className="text-xs font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Active</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div className="w-full h-full bg-emerald-500"></div>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2">Face ID v4.2.1 • Encrypted</p>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Metrics Row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <MetricCard label="Total Media" value={stats?.total_posts} />
                        <MetricCard label="Pending" value={stats?.pending_approvals} alert={stats?.pending_approvals > 0} />
                        <MetricCard label="Alerts" value={stats?.total_alerts} />
                        <MetricCard label="Unread" value={stats?.unread_alerts} highlight={stats?.unread_alerts > 0} />
                    </div>

                    {/* Pending Alerts Banner */}
                    {stats?.unread_alerts > 0 && (
                        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex justify-between items-center animate-pulse">
                            <div className="flex items-center space-x-3">
                                <span className="text-rose-600 text-xl">⚠️</span>
                                <div>
                                    <p className="text-sm font-bold text-rose-800">Action Required</p>
                                    <p className="text-xs text-rose-600">You have {stats?.unread_alerts} unread privacy alerts.</p>
                                </div>
                            </div>
                            <a href="/alerts" className="px-4 py-1.5 bg-rose-600 text-white text-xs font-bold rounded-lg hover:bg-rose-700 transition">Riew</a>
                        </div>
                    )}

                    {/* Photo Gallery - Dense Grid */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800">Recent Uploads</h3>
                            <button className="text-xs font-bold text-primary-600 hover:text-primary-700">View All</button>
                        </div>

                        {photos.length === 0 ? (
                            <div className="p-10 text-center">
                                <p className="text-slate-400 text-sm">No photos uploaded yet.</p>
                                <a href="/upload" className="text-primary-600 font-bold hover:underline mt-2 inline-block text-sm">Upload Now</a>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-0.5 bg-slate-200">
                                {photos.map(photo => (
                                    <div key={photo.id} className="group relative aspect-square bg-slate-100 cursor-pointer overflow-hidden">
                                        <img
                                            src={getProfileImage(photo.processed_image || photo.original_image)}
                                            alt={`Asset ${photo.id}`}
                                            className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                                        />
                                        {/* Status Tag */}
                                        <div className="absolute top-2 right-2 pointer-events-none">
                                            {photo.status === 'pending' && <span className="bg-amber-500 text-white text-[9px] px-1.5 py-0.5 rounded-sm font-bold uppercase shadow-sm">Blurred</span>}
                                        </div>

                                        {/* Hover Layout */}
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button
                                                onClick={() => handleDelete(photo.id)}
                                                className="p-2 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-rose-500 transition-colors"
                                                title="Delete"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ label, value, alert, highlight }) => (
    <div className={`p-4 rounded-xl border flex flex-col justify-between h-24 transition-all ${alert ? 'bg-amber-50 border-amber-200 ring-2 ring-amber-200 animate-pulse' :
            highlight ? 'bg-primary-50 border-primary-100 ring-1 ring-primary-100' : 'bg-white border-slate-200 hover:border-slate-300'
        }`}>
        <span className={`text-[10px] font-bold uppercase tracking-wider ${alert ? 'text-amber-700' : 'text-slate-400'}`}>{label}</span>
        <div className={`text-3xl font-bold tracking-tight ${alert ? 'text-amber-800' : 'text-slate-800'}`}>{value || 0}</div>
    </div>
);

const ActionButton = ({ icon, label, path, primary, badge, compact }) => (
    <a href={path} className={`relative flex items-center space-x-2 px-4 py-2 rounded-lg font-bold text-xs transition-all whitespace-nowrap ${primary
            ? 'bg-slate-800 text-white hover:bg-slate-900 shadow-sm'
            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
        }`}>
        {badge > 0 && (
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full border border-white shadow-sm font-bold">
                {badge}
            </span>
        )}
        <span className="text-base">{icon}</span>
        {!compact && <span>{label}</span>}
        {compact && <span className="hidden sm:inline">{label}</span>}
    </a>
);

const StatusBadge = ({ status, label }) => {
    const styles = {
        approved: 'bg-blue-100 text-blue-600',
        pending: 'bg-amber-100 text-amber-700',
        rejected: 'bg-rose-100 text-rose-700',
    };

    return (
        <span className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${styles[status] || styles.pending}`}>
            {status === 'approved' && <span>✓</span>}
            <span>{label || status}</span>
        </span>
    );
};

export default Dashboard;
