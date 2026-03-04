import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        email: '',
        username: '',
        name: '',
        password: '',
    });
    const [profileImage, setProfileImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfileImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!profileImage) {
            setError('Registration requires a clear profile photo for face recognition');
            return;
        }
        setError('');
        setLoading(true);

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            data.append('profile_image', profileImage);

            await register(data);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.profile_image?.[0] || 'Registration failed. Please check your details.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-stretch bg-white">
            {/* Left side: Information */}
            <div className="hidden lg:flex w-1/2 bg-linear-to-bl from-indigo-900 via-primary-800 to-indigo-900 justify-center items-center p-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute -top-20 -right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-primary-500 rounded-full blur-3xl"></div>
                </div>

                <div className="relative z-10 text-white max-w-md">
                    <div className="mb-8 text-6xl">🔒</div>
                    <h1 className="text-5xl font-bold mb-6 tracking-tight">Your Identity, Encrypted.</h1>
                    <p className="text-xl text-primary-100 leading-relaxed font-light mb-10">
                        When you register, we create a secure biometric mathematical model of your face.
                        We never store your raw facial features—only the encrypted consent signature.
                    </p>

                    <ul className="space-y-4">
                        {[
                            "Military-grade biometric encryption",
                            "Instant face-match notification",
                            "Global privacy control toggle",
                            "Consent-based feed sharing"
                        ].map((text, i) => (
                            <li key={i} className="flex items-center space-x-3 text-sm font-semibold text-primary-200">
                                <span className="w-5 h-5 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center text-[10px]">✓</span>
                                <span>{text}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Right side: Register Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 lg:px-24 py-12 lg:py-0 overflow-y-auto">
                <div className="max-w-md w-full mx-auto">
                    <div className="lg:hidden mb-12 flex items-center justify-center">
                        <span className="text-3xl font-bold bg-linear-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">FaceConsent</span>
                    </div>

                    <div className="mb-8 animate-fade-in-up">
                        <h2 className="text-4xl font-bold text-slate-900 mb-2">Join the Privacy Rev</h2>
                        <p className="text-slate-500 font-medium tracking-tight">Protect yourself and your circle today.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-rose-50 border-l-4 border-rose-500 text-rose-700 text-sm font-medium rounded-r-xl">
                            {error}
                        </div>
                    )}

                    <form className="space-y-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }} onSubmit={handleSubmit}>
                        {/* Profile Upload */}
                        <div className="flex flex-col items-center mb-4">
                            <div className="relative group cursor-pointer">
                                <div className="w-28 h-28 rounded-full border-4 border-white shadow-xl shadow-slate-200/50 flex items-center justify-center overflow-hidden bg-slate-50 group-hover:ring-4 ring-primary-500/20 transition-all duration-300">
                                    {preview ? (
                                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-center">
                                            <div className="text-3xl mb-1">📸</div>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase">Selfie</div>
                                        </div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    required
                                />
                                <div className="absolute -bottom-1 -right-1 bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-xs shadow-lg font-bold border-2 border-white">+</div>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-3 uppercase tracking-tighter font-black">Biometric Scan Reference</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 px-1">Full Name</label>
                                <input
                                    name="name"
                                    type="text"
                                    required
                                    className="input-field"
                                    placeholder="John Doe"
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 px-1">Username</label>
                                <input
                                    name="username"
                                    type="text"
                                    required
                                    className="input-field"
                                    placeholder="johndoe"
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 px-1">Email Address</label>
                            <input
                                name="email"
                                type="email"
                                required
                                className="input-field"
                                placeholder="john@example.com"
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 px-1">Password</label>
                            <input
                                name="password"
                                type="password"
                                required
                                className="input-field"
                                placeholder="••••••••"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="flex items-start space-x-2 px-1 pt-2">
                            <input type="checkbox" required className="mt-1 w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500" />
                            <span className="text-[10px] font-semibold text-slate-500 leading-tight">By registering, you agree to our Privacy Policy and consent to biometric data processing for identity matching.</span>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary py-4 text-lg mt-4"
                        >
                            {loading ? 'Generating Biometrics...' : 'Create Privacy ID'}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm font-bold text-slate-500">
                        Already registered?{' '}
                        <Link to="/login" className="text-primary-600 hover:text-primary-700 underline underline-offset-4 decoration-primary-200">
                            Sign in here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
