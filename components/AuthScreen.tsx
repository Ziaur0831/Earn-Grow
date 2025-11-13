import React, { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useAppData } from '../hooks/useAppData';
import { LogoIcon, TelegramIcon } from './Icons';

type FormValues = {
  name?: string;
  email: string;
  password?: string;
  referralCode?: string;
};

const AuthScreen: React.FC = () => {
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>();
  const { login, signup } = useAppData();

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setAuthError(null);
    const response = isSigningUp
      ? await signup(data.name!, data.email, data.password, data.referralCode)
      : await login(data.email, data.password);

    if (!response.success) {
      setAuthError(response.message || 'An error occurred.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#111119] text-gray-300 selection:bg-purple-500 selection:text-white p-4 sm:p-6">
      <header className="w-full max-w-7xl mx-auto">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <LogoIcon className="h-10 w-10 text-purple-500" />
            <div>
              <h1 className="text-2xl font-bold text-white">Earn & Grow</h1>
            </div>
          </div>
          <button className="h-10 w-10 flex items-center justify-center rounded-md text-gray-300 hover:bg-white/10">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </button>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center">
        <div className="w-full max-w-md text-center">
            <h2 className="text-4xl sm:text-5xl font-bold text-white">
                {isSigningUp ? 'Create Your Account' : 'Welcome Back'}
            </h2>
            <p className="text-gray-400 mt-3">
                {isSigningUp ? 'Join thousands earning daily. It’s simple, secure, and rewarding.' : 'Sign in to your account to continue earning.'}
            </p>

            <div className="bg-[#1a1a23]/80 border border-white/10 rounded-2xl p-8 mt-8 shadow-2xl shadow-purple-500/5">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
                    {isSigningUp && (
                    <>
                      <div>
                          <label htmlFor="name" className="text-sm font-medium text-gray-400">Name</label>
                          <input {...register('name', { required: 'Name is required' })} id="name" type="text" className="mt-2 block w-full bg-[#111119] border border-white/10 rounded-lg shadow-sm py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                          {errors.name && <span className="text-red-400 text-sm mt-1">{errors.name.message}</span>}
                      </div>
                    </>
                    )}
                    <div>
                        <label htmlFor="email" className="text-sm font-medium text-gray-400">Username or Email</label>
                        <input {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' } })} id="email" type="email" className="mt-2 block w-full bg-[#111119] border border-white/10 rounded-lg shadow-sm py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                        {errors.email && <span className="text-red-400 text-sm mt-1">{errors.email.message}</span>}
                    </div>
                    <div>
                        <label htmlFor="password" className="text-sm font-medium text-gray-400">Password</label>
                        <input {...register('password', { required: 'Password is required' })} id="password" type="password" className="mt-2 block w-full bg-[#111119] border border-white/10 rounded-lg shadow-sm py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                        {errors.password && <span className="text-red-400 text-sm mt-1">{errors.password.message}</span>}
                    </div>
                    
                    {isSigningUp && (
                     <div>
                        <label htmlFor="referralCode" className="text-sm font-medium text-gray-400">Referral Code (Optional)</label>
                        <input {...register('referralCode')} id="referralCode" type="text" className="mt-2 block w-full bg-[#111119] border border-white/10 rounded-lg shadow-sm py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                    </div>
                    )}


                    {authError && <p className="text-red-400 text-sm text-center">{authError}</p>}
                    
                    <div className="pt-4">
                        <button type="submit" disabled={isSubmitting} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-70 disabled:scale-100 flex items-center justify-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isSigningUp ? 'hidden' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                            </svg>
                            <span>{isSubmitting ? 'Processing...' : (isSigningUp ? 'Create Account' : 'Login')}</span>
                        </button>
                    </div>

                    {!isSigningUp && (
                        <div className="text-center">
                            <a href="#" className="text-sm font-medium text-purple-400 hover:underline">Forgot Password?</a>
                        </div>
                    )}
                </form>
                <div className="mt-6 text-center">
                    <button onClick={() => { setIsSigningUp(!isSigningUp); setAuthError(null); }} className="text-sm font-medium text-gray-400">
                    {isSigningUp ? 'Already have an account? ' : "Don't have an account? "}
                    <span className="text-purple-400 hover:underline">
                        {isSigningUp ? 'Login here' : 'Register here'}
                    </span>
                    </button>
                </div>
            </div>
        </div>
      </main>

      <footer className="w-full max-w-7xl mx-auto pt-10 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/10">
            <div className="md:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-3">
                    <LogoIcon className="h-10 w-10 text-purple-500" />
                    <div>
                        <h1 className="text-2xl font-bold text-white">Earn & Grow</h1>
                    </div>
                </div>
                <p className="mt-4 text-sm text-gray-400">
                    Earn money by viewing ads, referring friends, and advertising your business. Join thousands of users who are already earning daily!
                </p>
                <div className="flex gap-2 mt-4">
                    <span className="text-xs font-semibold bg-green-500/10 text-green-400 px-3 py-1 rounded-full">100% Secure</span>
                    <span className="text-xs font-semibold bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full">Instant Payments</span>
                </div>
            </div>

            <div>
                <h3 className="font-semibold text-white tracking-wide">Quick Links</h3>
                <ul className="mt-4 space-y-2 text-sm">
                    <li><a href="/faq" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">FAQ</a></li>
                    <li><a href="/terms" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">Terms</a></li>
                    <li><a href="/news" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">News</a></li>
                    <li><a href="/contact" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">Contact</a></li>
                </ul>
            </div>

            <div>
                <h3 className="font-semibold text-white tracking-wide">User Area</h3>
                <ul className="mt-4 space-y-2 text-sm">
                    <li><button onClick={() => setIsSigningUp(false)} className="text-gray-400 hover:text-white">Login</button></li>
                    <li><button onClick={() => setIsSigningUp(true)} className="text-gray-400 hover:text-white">Register</button></li>
                </ul>
            </div>
            
            <div>
                <h3 className="font-semibold text-white tracking-wide">Connect With Us</h3>
                <p className="mt-4 text-sm text-gray-400">Follow us on Telegram to stay updated with the latest news and updates.</p>
                <a href="#" className="mt-4 inline-block bg-blue-500/20 text-blue-300 p-3 rounded-full hover:bg-blue-500/30">
                    <TelegramIcon className="h-5 w-5" />
                </a>
            </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-between items-center text-sm text-gray-500 pt-6">
            <p>© 2025 Earn & Grow. All rights reserved.</p>
            <div className="flex gap-4 mt-4 sm:mt-0">
                <a href="/privacy" target="_blank" rel="noopener noreferrer" className="hover:text-white">Privacy Policy</a>
                <a href="/terms" target="_blank" rel="noopener noreferrer" className="hover:text-white">Terms of Service</a>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default AuthScreen;