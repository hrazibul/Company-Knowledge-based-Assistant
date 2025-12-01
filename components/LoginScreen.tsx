
import React, { useState, useEffect, useRef } from 'react';
import { BotIcon, XIcon } from './icons';
import { auth, db } from '../services/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const LoginScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Forgot Password State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  // Ref to track if component is mounted to prevent state updates on unmounted component
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const getErrorMessage = (errorCode: string): string => {
      switch (errorCode) {
        case 'auth/invalid-credential':
            return isLogin 
                ? "Invalid email or password. Please try again." 
                : "Unable to create account. Please ensure Email/Password sign-in is enabled in your Firebase project settings.";
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return "Invalid email or password.";
        case 'auth/email-already-in-use':
            return "This email is already registered. Please Sign In instead.";
        case 'auth/weak-password':
            return "Password should be at least 6 characters.";
        case 'auth/invalid-email':
            return "Please enter a valid email address.";
        case 'auth/network-request-failed':
            return "Network error. Please check your internet connection.";
        case 'auth/too-many-requests':
            return "Too many failed attempts. Access to this account has been temporarily disabled. Please try again later.";
        case 'auth/missing-email':
            return "Please enter an email address.";
        default:
            return "An unexpected error occurred. Please try again.";
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        // Sign In Logic
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Sign Up Logic
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create user document in Firestore
        try {
            await setDoc(doc(db, "users", user.uid), {
              uid: user.uid,
              email: user.email,
              createdAt: serverTimestamp(),
            });
        } catch (firestoreError) {
            console.warn("Firestore profile creation failed (likely permission denied). Proceeding with Auth login only.", firestoreError);
        }
      }
    } catch (err: any) {
      console.error("Authentication error:", err);
      if (isMounted.current) {
          setError(getErrorMessage(err.code));
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    setResetMessage(null);

    if (!resetEmail) {
        setResetMessage({ type: 'error', text: "Please enter your email address." });
        setResetLoading(false);
        return;
    }

    try {
        await sendPasswordResetEmail(auth, resetEmail);
        if (isMounted.current) {
            setResetMessage({ type: 'success', text: "Password reset email sent! Check your inbox." });
        }
    } catch (err: any) {
        console.error("Reset password error:", err);
        if (isMounted.current) {
            setResetMessage({ type: 'error', text: getErrorMessage(err.code) });
        }
    } finally {
        if (isMounted.current) {
            setResetLoading(false);
        }
    }
  };

  const openResetModal = () => {
      setResetEmail(email); // Pre-fill with current email input if available
      setResetMessage(null);
      setShowResetModal(true);
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setEmail('');
    setPassword('');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0f172a] text-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-[#1e293b] rounded-2xl shadow-xl text-center animate-fade-in relative z-0 border border-slate-700">
        <div className="flex flex-col items-center justify-center mb-6">
            <BotIcon className="w-16 h-16 text-blue-500 mb-4" />
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300" style={{ textShadow: '0 0 20px rgba(59, 130, 246, 0.5)' }}>
                Company Knowledge-based Assistant
            </h2>
        </div>
        
        <div>
            <h1 className="text-3xl font-bold text-slate-200">
            {isLogin ? 'Sign In' : 'Sign Up'}
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
            {isLogin ? 'Welcome back! Please enter your details.' : 'Create an account to get started.'}
            </p>
        </div>

        {error && (
          <div className="p-3 bg-red-900/50 border border-red-800 text-red-200 rounded-lg text-sm text-left">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-left">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 text-base bg-[#334155] border border-slate-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-white placeholder-slate-400"
              placeholder="name@company.com"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
                <label htmlFor="password" className="block text-sm font-medium text-slate-300">Password</label>
                {isLogin && (
                    <button 
                        type="button" 
                        onClick={openResetModal}
                        className="text-xs font-medium text-blue-400 hover:text-blue-300 focus:outline-none"
                    >
                        Forgot Password?
                    </button>
                )}
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 text-base bg-[#334155] border border-slate-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-white placeholder-slate-400"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 bg-blue-600/90 text-white rounded-lg font-semibold hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-[#1e293b] disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-900/20"
          >
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
          </button>
        </form>

        <div className="text-sm text-slate-400">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={toggleMode} className="font-semibold text-blue-400 hover:text-blue-300 focus:outline-none hover:underline">
                {isLogin ? "Sign Up" : "Sign In"}
            </button>
        </div>

         <footer className="pt-6 border-t border-slate-700/50 mt-4">
            <p className="text-xs text-slate-500">
                &copy; 2025 | Company Knowledge-based Assistant. All rights reserved.
            </p>
            <p className="text-xs font-medium text-slate-500 mt-2 leading-relaxed">
                App is developed and designed by: Md. Razibul Hasan, AI Agent/Bot Building Expert.<br/> 
                Mobile: +8801716596929; Email: hrazibul@gmail.com
            </p>
        </footer>
      </div>

      {/* Forgot Password Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-md bg-[#1e293b] rounded-2xl shadow-2xl p-6 border border-slate-700">
                <button 
                    onClick={() => setShowResetModal(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                >
                    <XIcon className="w-5 h-5" />
                </button>
                
                <h2 className="text-2xl font-bold text-white mb-2">Reset Password</h2>
                <p className="text-slate-400 mb-6">
                    Enter your email address and we'll send you a link to reset your password.
                </p>

                {resetMessage && (
                    <div className={`p-3 mb-4 border rounded-lg text-sm text-left ${
                        resetMessage.type === 'success' 
                        ? 'bg-green-900/30 border-green-800 text-green-300' 
                        : 'bg-red-900/30 border-red-800 text-red-300'
                    }`}>
                        {resetMessage.text}
                    </div>
                )}

                <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                        <label htmlFor="resetEmail" className="block text-sm font-medium text-slate-300 mb-1">Email address</label>
                        <input
                            id="resetEmail"
                            type="email"
                            required
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                            className="w-full px-4 py-3 text-base bg-[#334155] border border-slate-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-white placeholder-slate-400"
                            placeholder="name@company.com"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={resetLoading}
                        className="w-full px-4 py-3 bg-blue-600/90 text-white rounded-lg font-semibold hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-[#1e293b] disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
                    >
                        {resetLoading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                     <button
                        type="button"
                        onClick={() => setShowResetModal(false)}
                        className="w-full px-4 py-2 text-slate-400 hover:bg-slate-700/50 rounded-lg font-medium transition-colors"
                    >
                        Cancel
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default LoginScreen;
