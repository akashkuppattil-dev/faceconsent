import React, { useState, useEffect } from 'react';
import { getFeed } from '../services/api';

const Feed = () => {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await getFeed();
                setPhotos(data);
            } catch (err) {
                setError('Unable to fetch the latest feed');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getImageUrl = (photo) => {
        const url = photo.processed_image || photo.original_image;
        return url.startsWith('http') ? url : `http://localhost:8000${url}`;
    };

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-[70vh]">
            <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10 animate-fade-in-up">
            <div className="mb-16">
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-4">Community Feed <span className="text-primary-600">.</span></h1>
                <p className="text-slate-500 text-xl max-w-2xl font-medium leading-relaxed">
                    Every face you see here has been vetted by our privacy engine.
                    Unapproved identities remain protected.
                </p>
            </div>

            {error && (
                <div className="bg-rose-50 text-rose-700 p-6 rounded-2xl text-center mb-12 border border-rose-100 font-bold">
                    {error}
                </div>
            )}

            {photos.length === 0 ? (
                <div className="card text-center py-32 bg-slate-50/50 border-dashed border-2">
                    <div className="text-6xl mb-6">🏜️</div>
                    <p className="text-2xl text-slate-400 font-black uppercase tracking-widest">Nothing to show yet</p>
                </div>
            ) : (
                <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
                    {photos.map((photo) => (
                        <div key={photo.id} className="break-inside-avoid card p-0 overflow-hidden group hover:shadow-2xl transition-all duration-500 flex flex-col">
                            <div className="relative overflow-hidden bg-slate-100">
                                <img
                                    src={getImageUrl(photo)}
                                    alt="Post"
                                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                                />

                                {/* Status Badge */}
                                <div className={`absolute top-6 left-6 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] shadow-2xl backdrop-blur-md ${photo.status === 'approved' ? 'bg-green-500/90 text-white' : 'bg-amber-500/90 text-white'
                                    }`}>
                                    {photo.status === 'approved' ? 'Verified Post' : 'Privacy Locked'}
                                </div>

                                {/* Match Count Overlay */}
                                {photo.matched_faces_count > 0 && (
                                    <div className="absolute top-6 right-6 bg-slate-900/40 backdrop-blur-md px-3 py-2 rounded-xl border border-white/20">
                                        <span className="text-white text-[10px] font-black tracking-widest uppercase flex items-center">
                                            <span className="mr-2 text-sm italic">ID</span> {photo.matched_faces_count} Matched
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="p-8">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center">
                                        <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white font-black mr-4 shadow-lg shadow-primary-500/20 overflow-hidden">
                                            {photo.uploaded_by?.profile_image ? (
                                                <img src={getImageUrl({ original_image: photo.uploaded_by.profile_image })} className="w-full h-full object-cover" />
                                            ) : photo.uploaded_by?.name?.[0]}
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-black text-slate-800 tracking-tight leading-none mb-1">{photo.uploaded_by?.name}</h3>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                                                {new Date(photo.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="text-slate-200">
                                        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path></svg>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-6 border-t border-slate-50 group-hover:border-slate-100 transition-colors">
                                    <div className="flex space-x-6">
                                        <div className="flex items-center text-slate-400">
                                            <span className="text-lg mr-2">🎯</span>
                                            <span className="text-[10px] font-black uppercase tracking-widest">{photo.total_faces_detected} Detections</span>
                                        </div>
                                        {photo.status === 'pending' && (
                                            <div className="flex items-center text-amber-500">
                                                <span className="text-lg mr-2">⏳</span>
                                                <span className="text-[10px] font-black uppercase tracking-widest">Locked</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Feed;
