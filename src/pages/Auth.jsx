import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import logo from '../assets/logo.png';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const { signIn, signUp, signInWithOAuth } = useAuth();
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (isLogin) {
        const { error } = await signIn({ email, password });
        if (error) throw error;
        navigate('/dashboard');
      } else {
        const { error } = await signUp({ email, password });
        if (error) throw error;
        setMessage('Check your email for verification link!');
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    try {
      const { error } = await signInWithOAuth(provider);
      if (error) throw error;
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-[#111113] border border-[#27272A] p-8 rounded-[16px]"
      >
        <div className="flex flex-col items-center mb-8">
          <img src={logo} alt="NEWZROOM STUDIO" className="h-8 w-auto object-contain mb-6" />
          <h1 className="text-xl font-semibold mb-1 tracking-tight">{isLogin ? 'Welcome back' : 'Create account'}</h1>
          <p className="text-[#A1A1AA] text-sm">{isLogin ? 'Enter your details to login' : 'Start your professional journey'}</p>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-6">
          <button 
            onClick={() => handleSocialLogin('google')}
            className="flex items-center justify-center py-2.5 bg-[#18181B] border border-[#27272A] rounded-lg hover:bg-[#27272A] transition-all group"
            title="Login with Google"
          >
            <svg className="w-4 h-4 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
          </button>
          <button 
            onClick={() => handleSocialLogin('facebook')}
            className="flex items-center justify-center py-2.5 bg-[#18181B] border border-[#27272A] rounded-lg hover:bg-[#27272A] transition-all group"
            title="Login with Facebook"
          >
            <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="#1877F2" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </button>
          <button 
            onClick={() => handleSocialLogin('twitter')}
            className="flex items-center justify-center py-2.5 bg-[#18181B] border border-[#27272A] rounded-lg hover:bg-[#27272A] transition-all group"
            title="Login with X"
          >
            <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </button>
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#27272A]"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-3 bg-[#111113] text-[#A1A1AA] font-medium">or continue with email</span>
          </div>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#A1A1AA] flex items-center gap-2">
              <Mail className="w-3.5 h-3.5" /> Email
            </label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-testid="email-input"
              className="w-full bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#22C55E] transition-all placeholder:text-[#A1A1AA] text-sm"
              placeholder="name@company.com"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[#A1A1AA] flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" /> Password
            </label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="password-input"
              className="w-full bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#22C55E] transition-all placeholder:text-[#A1A1AA] text-sm"
              placeholder="••••••••"
            />
          </div>

          {message && (
            <div className={`p-3 rounded-lg text-sm font-medium ${message.includes('Check') ? 'bg-[#22C55E]/10 text-[#22C55E]' : 'bg-red-500/10 text-red-500'}`}>
              {message}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            data-testid="login-btn"
            className="w-full bg-[#22C55E] hover:bg-[#16A34A] text-black font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98] text-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isLogin ? 'Login' : 'Sign up')}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors text-sm font-medium"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
