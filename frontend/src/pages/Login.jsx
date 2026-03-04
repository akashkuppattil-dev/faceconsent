import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-stretch bg-white">
            {/* Left side: Hero/Info */}
            <div className="hidden lg:flex w-1/2 bg-linear-to-br from-primary-600 to-indigo-900 justify-center items-center p-12 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white rounded-full"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white rounded-full"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-white rounded-full"></div>
                </div>

                <div className="relative z-10 text-white max-w-md text-center">
                    <div className="mb-8 text-6xl">🛡️</div>
                    <h1 className="text-5xl font-bold mb-6 tracking-tight">Your Face, Your Choice.</h1>
                    <p className="text-xl text-primary-100 leading-relaxed font-light">
                        FaceConsent uses advanced AI to protect your privacy. Only you decide who sees your face in photos.
                    </p>
                    <div className="mt-12 flex items-center justify-center space-x-6">
                        <div className="flex -space-x-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-white/20 backdrop-blur-sm overflow-hidden flex items-center justify-center text-[10px] font-bold">
                                    {i === 4 ? '+50k' : '👤'}
                                </div>
                            ))}
                        </div>
                        <p className="text-sm font-medium text-primary-200">Joined by 50,000+ users</p>
                    </div>
                </div>
            </div>

            {/* Right side: Login Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 lg:px-24">
                <div className="max-w-md w-full mx-auto">
                    <div className="lg:hidden mb-12 flex items-center justify-center">
                        <span className="text-3xl font-bold bg-linear-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">FaceConsent</span>
                    </div>

                    <div className="mb-10 animate-fade-in-up">
                        <h2 className="text-4xl font-bold text-slate-900 mb-2 tracking-tight">System Access</h2>
                        <p className="text-slate-500 font-mono text-sm">Authenticate to access the privacy grid.</p>
                    </div>

                    {error && (
                        <div className="mb-8 p-4 bg-rose-50 border-l-4 border-rose-500 text-rose-700 text-sm font-medium rounded-r-xl">
                            {error}
                        </div>
                    )}

                    <form className="space-y-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }} onSubmit={handleSubmit}>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 px-1">Email Address</label>
                            <input
                                type="email"
                                required
                                className="input-field"
                                placeholder="john@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 px-1">Password</label>
                            <input
                                type="password"
                                required
                                className="input-field"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>



                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary py-4 text-lg shadow-xl shadow-primary-500/10"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center">
                                    <span className="animate-spin mr-2 h-5 w-5 border-2 border-white/20 border-t-white rounded-full"></span>
                                    Authenticating...
                                    Authenticating...
                                </div>
                            ) : 'Initialize Session'}
                        </button>
                    </form>

                    <p className="mt-12 text-center text-sm font-bold text-slate-500">
                        New to FaceConsent?{' '}
                        <Link to="/register" className="text-primary-600 hover:text-primary-700 underline underline-offset-4 decoration-primary-200">
                            Create an account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
