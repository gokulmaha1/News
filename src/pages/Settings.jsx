import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { 
  User, Mail, Lock, Bell, Shield, ChevronLeft, 
  Settings as SettingsIcon, Camera, Loader2, Save, Trash2, Share2,
  CheckCircle2, X, Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { socialService } from '../services/SocialService';

const SocialLoginModal = ({ platform, isOpen, onClose, onConfirm }) => {
  const [step, setStep] = useState('login');
  const [error, setError] = useState(null);

  const handleLogin = async () => {
    setError(null);
    setStep('loading');
    try {
      const result = await socialService.login(platform.id);
      if (result.success) {
        setStep('success');
        setTimeout(() => {
          onConfirm(platform.id, result);
          onClose();
        }, 1500);
      }
    } catch (err) {
      console.error('Login failed:', err);
      setError(typeof err === 'string' ? err : 'Authentication failed. Please try again.');
      setStep('login');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-sm bg-[#18181B] rounded-[16px] overflow-hidden shadow-elevated border border-[#27272A]"
          >
            <div className={`h-1 w-full ${platform.color}`}></div>
            
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className={`w-10 h-10 rounded-lg ${platform.color} flex items-center justify-center text-white`}>
                   {platform.id === 'instagram' && <Camera className="w-5 h-5" />}
                   {platform.id === 'facebook' && <Share2 className="w-5 h-5" />}
                   {platform.id === 'twitter' && <Globe className="w-5 h-5" />}
                   {platform.id === 'youtube' && <Globe className="w-5 h-5" />}
                </div>
                <button onClick={onClose} className="p-1.5 hover:bg-[#27272A] rounded-lg transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {step === 'login' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <h3 className="text-base font-semibold mb-1">Login to {platform.name}</h3>
                  <p className="text-[#A1A1AA] text-sm mb-6">Newzroom needs permission to post content to your account.</p>
                  
                  {error && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm flex items-center gap-2">
                      <X className="w-3.5 h-3.5" /> {error}
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#A1A1AA]">Username or Email</label>
                      <input type="text" className="w-full bg-[#111113] border border-[#27272A] rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#22C55E] text-sm" placeholder="your_handle" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#A1A1AA]">Password</label>
                      <input type="password" placeholder="••••••••" className="w-full bg-[#111113] border border-[#27272A] rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#22C55E] text-sm" />
                    </div>
                    <button 
                      onClick={handleLogin}
                      className={`w-full py-2.5 ${platform.color} text-white rounded-lg font-medium text-sm hover:opacity-90 transition-all mt-2`}
                    >
                      Login and Authorize
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'loading' && (
                <div className="py-8 flex flex-col items-center justify-center text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-[#22C55E] mb-4" />
                  <h3 className="text-sm font-medium mb-1">Verifying Credentials</h3>
                  <p className="text-[#A1A1AA] text-xs">Securely connecting to {platform.name}...</p>
                </div>
              )}

              {step === 'success' && (
                <div className="py-8 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 bg-[#22C55E] rounded-full flex items-center justify-center text-black mb-4">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-medium mb-1">Connection Successful</h3>
                  <p className="text-[#A1A1AA] text-xs">Newzroom is now linked to your {platform.name} account.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default function Settings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [loginModal, setLoginModal] = useState({ isOpen: false, platform: null });
  const [profile, setProfile] = useState({
    full_name: '',
    avatar_url: '',
    default_font: "'Noto Sans Tamil', sans-serif"
  });

  const [connectedPlatforms, setConnectedPlatforms] = useState({
    instagram: false,
    facebook: false,
    twitter: false,
    youtube: false
  });

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (data) {
      setProfile(data);
      if (data.social_links) {
        setConnectedPlatforms(prev => ({
          ...prev,
          ...data.social_links
        }));
      }
    }
  };

  const handleUpdateProfile = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('profiles').update({
      ...profile,
      social_links: connectedPlatforms
    }).eq('id', user.id);
    if (!error && e) alert('Settings updated successfully!');
    setLoading(false);
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setProfile({ ...profile, avatar_url: reader.result });
    reader.readAsDataURL(file);
  };

  const handleConnectClick = (platform) => {
    setLoginModal({ isOpen: true, platform });
  };

  const handleConfirmConnect = async (platformId, result) => {
    const newConnections = { ...connectedPlatforms, [platformId]: true };
    setConnectedPlatforms(newConnections);
    
    await supabase.from('profiles').update({
      social_links: newConnections
    }).eq('id', user.id);
  };

  const PLATFORMS = [
    { id: 'instagram', name: 'Instagram', color: 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500' },
    { id: 'facebook', name: 'Facebook', color: 'bg-[#1877F2]' },
    { id: 'twitter', name: 'X (Twitter)', color: 'bg-black' },
    { id: 'youtube', name: 'YouTube', color: 'bg-red-600' }
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex font-sans">
      <SocialLoginModal 
        isOpen={loginModal.isOpen} 
        platform={loginModal.platform}
        onClose={() => setLoginModal({ isOpen: false, platform: null })}
        onConfirm={handleConfirmConnect}
      />

      <aside className="w-64 border-r border-[#27272A] bg-[#09090B] flex flex-col h-screen">
        <div className="h-16 border-b border-[#27272A] flex items-center px-4">
          <div className="flex items-center gap-2">
             <SettingsIcon className="w-4 h-4 text-[#22C55E]" />
             <span className="text-sm font-semibold">Settings</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <Link to="/dashboard" className="flex items-center gap-3 px-3 py-2 text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B] rounded-lg font-medium text-sm transition-all">
            <ChevronLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <div className="h-px bg-[#27272A] my-3"></div>
          
          <button 
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-all ${activeTab === 'profile' ? 'bg-[#18181B] text-[#FAFAFA] border-l-2 border-[#22C55E]' : 'text-[#A1A1AA] hover:bg-[#18181B]'}`}
          >
            <User className="w-4 h-4" /> Profile
          </button>
          
          <button 
            onClick={() => setActiveTab('social')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-all ${activeTab === 'social' ? 'bg-[#18181B] text-[#FAFAFA] border-l-2 border-[#22C55E]' : 'text-[#A1A1AA] hover:bg-[#18181B]'}`}
          >
            <Share2 className="w-4 h-4" /> Social Connections
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold mb-1 tracking-tight">Account Settings</h1>
          <p className="text-[#A1A1AA] text-sm">Manage your profile, social connections, and security.</p>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'profile' ? (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-3xl space-y-6"
            >
              <section className="bg-[#111113] border border-[#27272A] rounded-[16px] p-6">
                <h2 className="text-base font-semibold mb-6 flex items-center gap-2">
                  <User className="text-[#22C55E] w-4 h-4" /> Profile Information
                </h2>
                
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="flex items-center gap-6 mb-6">
                    <div className="relative group">
                      <div className="w-20 h-20 rounded-full bg-[#18181B] overflow-hidden border border-[#27272A]">
                        {profile.avatar_url ? (
                          <img src={profile.avatar_url} className="w-full h-full object-cover" alt="avatar" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl font-semibold text-[#A1A1AA]">
                            {profile.full_name?.charAt(0) || user?.email?.charAt(0)}
                          </div>
                        )}
                      </div>
                      <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-full">
                        <Camera className="w-5 h-5 text-white" />
                        <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                      </label>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium">{profile.full_name || 'Set your name'}</h3>
                      <p className="text-xs text-[#A1A1AA]">{user?.email}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#A1A1AA]">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] w-3.5 h-3.5" />
                        <input 
                          type="text" 
                          value={profile.full_name}
                          onChange={(e) => setProfile({...profile, full_name: e.target.value})}
                          className="w-full bg-[#18181B] border border-[#27272A] rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#22C55E] transition-all text-sm"
                          placeholder="Enter your name"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#A1A1AA]">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] w-3.5 h-3.5" />
                        <input 
                          type="email" 
                          disabled
                          value={user?.email}
                          className="w-full bg-[#18181B]/50 border border-[#27272A] rounded-lg pl-9 pr-3 py-2 text-[#A1A1AA] text-sm cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={loading}
                    className="bg-[#22C55E] hover:bg-[#16A34A] text-black font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-all text-sm"
                  >
                    {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Save Changes
                  </button>
                </form>
              </section>

              <section className="grid md:grid-cols-2 gap-4">
                 <div className="bg-[#111113] border border-[#27272A] rounded-[16px] p-6">
                    <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
                      <Lock className="text-[#3B82F6] w-4 h-4" /> Security
                    </h2>
                    <p className="text-[#A1A1AA] text-sm mb-4">Update your password to keep your account secure.</p>
                    <button className="w-full bg-[#18181B] hover:bg-[#27272A] text-[#FAFAFA] py-2 rounded-lg font-medium text-sm transition-all border border-[#27272A]">
                      Change Password
                    </button>
                 </div>

                 <div className="bg-[#111113] border border-red-500/20 rounded-[16px] p-6">
                    <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
                      <Shield className="text-red-500 w-4 h-4" /> Danger Zone
                    </h2>
                    <p className="text-[#A1A1AA] text-sm mb-4">Once you delete your account, there is no going back.</p>
                    <button className="w-full border border-red-500/30 text-red-500 hover:bg-red-500/10 py-2 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2">
                      <Trash2 className="w-3.5 h-3.5" /> Delete Account
                    </button>
                 </div>
              </section>
            </motion.div>
          ) : (
            <motion.div 
              key="social"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-3xl"
            >
              <section className="bg-[#111113] border border-[#27272A] rounded-[16px] p-6">
                <h2 className="text-base font-semibold mb-2 flex items-center gap-2">
                  <Share2 className="text-[#22C55E] w-4 h-4" /> Social Connections
                </h2>
                <p className="text-[#A1A1AA] text-sm mb-6">Connect your social accounts to post news cards directly from the editor.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PLATFORMS.map((platform) => (
                    <div key={platform.id} className="flex items-center justify-between p-4 bg-[#18181B] border border-[#27272A] rounded-lg transition-all hover:border-[#22C55E]/30">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 ${platform.color} rounded-lg flex items-center justify-center text-white`}>
                          {platform.id === 'instagram' && <Camera className="w-4 h-4" />}
                          {platform.id === 'facebook' && <Share2 className="w-4 h-4" />}
                          {platform.id === 'twitter' && <Globe className="w-4 h-4" />}
                          {platform.id === 'youtube' && <Globe className="w-4 h-4" />}
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">{platform.name}</h4>
                          <p className={`text-xs ${connectedPlatforms[platform.id] ? 'text-[#22C55E]' : 'text-[#A1A1AA]'}`}>
                            {connectedPlatforms[platform.id] ? 'Connected' : 'Not Connected'}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleConnectClick(platform)}
                        disabled={connectedPlatforms[platform.id] || loading}
                        className={`px-3 py-1.5 rounded-lg font-medium text-xs transition-all flex items-center gap-1.5 ${
                          connectedPlatforms[platform.id] 
                          ? 'bg-[#22C55E]/10 text-[#22C55E]' 
                          : 'bg-[#27272A] text-[#A1A1AA] hover:bg-[#22C55E] hover:text-black'
                        }`}
                      >
                        {connectedPlatforms[platform.id] ? <CheckCircle2 className="w-3 h-3" /> : null}
                        {connectedPlatforms[platform.id] ? 'Active' : (loading ? 'Connecting...' : 'Connect')}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
