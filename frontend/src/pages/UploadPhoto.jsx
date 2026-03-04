import React, { useState } from 'react';
import { uploadPhoto } from '../services/api';
import { useNavigate } from 'react-router-dom';

const UploadPhoto = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedFile) {
            setError('Please select an image to upload');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('original_image', selectedFile);

            const result = await uploadPhoto(formData);

            if (result.matched_faces_count > 0) {
                setSuccess(`Face Detection Hub: Identified ${result.matched_faces_count} registered signitures. Routing for consent.`);
            } else {
                setSuccess('Clean Scan: No registered signatures found. Publishing directly to network.');
            }

            setTimeout(() => {
                navigate('/dashboard');
            }, 2500);
        } catch (err) {
            setError('Processing failed. Image integrity check or face scan error.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-[600px] mx-auto px-4 py-10 font-sans">
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-bold text-slate-800">Create Post</h1>
                <a href="/dashboard" className="text-slate-400 hover:text-slate-600 text-2xl">×</a>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                {error && (
                    <div className="p-4 bg-rose-50 border-b border-rose-100 text-rose-600 text-sm font-medium">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="p-4 bg-emerald-50 border-b border-emerald-100 text-emerald-600 text-sm font-medium">
                        {success}
                    </div>
                )}

                <div className="p-6">
                    {!selectedFile ? (
                        <div className="border-2 border-dashed border-slate-200 rounded-xl p-12 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="text-4xl mb-4 text-slate-300">🖼️</div>
                            <p className="font-bold text-slate-700 mb-1">Select photo to upload</p>
                            <p className="text-xs text-slate-400">JPG, PNG up to 10MB</p>
                        </div>
                    ) : (
                        <div className="relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                            <img src={preview} alt="Preview" className="w-full h-auto max-h-[400px] object-contain mx-auto" />
                            <button
                                onClick={() => { setSelectedFile(null); setPreview(null); }}
                                className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 backdrop-blur-sm transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    )}

                    <div className="mt-6">
                        <button
                            onClick={handleSubmit}
                            disabled={loading || !selectedFile}
                            className={`w-full py-3 px-4 rounded-lg font-bold text-sm text-white transition-all ${loading || !selectedFile
                                    ? 'bg-slate-300 cursor-not-allowed'
                                    : 'bg-primary-600 hover:bg-primary-700 shadow-md hover:shadow-lg'
                                }`}
                        >
                            {loading ? 'Processing...' : 'Post Photo'}
                        </button>
                    </div>

                    <p className="text-center text-[10px] text-slate-400 mt-4">
                        Faces will be automatically detected and blurred for privacy.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default UploadPhoto;
