import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import { Layout, Plus, CreditCard, Settings, Shield, LogOut, Sun, Moon, Layers, Upload, Wand2, Palette } from 'lucide-react';
import logo from '../assets/logo.png';

export function Sidebar() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (data) setProfile(data);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-64 border-r border-[#27272A] bg-[#09090B] flex flex-col h-full">
      <div className="h-16 border-b border-[#27272A] flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <img src={logo} alt="NEWZROOM STUDIO" className="h-6 w-auto object-contain" />
        </div>
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B] transition-all"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        <Link to="/dashboard" className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/dashboard') ? 'bg-[#18181B] text-[#FAFAFA] border-l-2 border-[#22C55E]' : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B]'}`}>
          <Layout className="w-4 h-4" /> My Projects
        </Link>
        <Link to="/explore" className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/explore') ? 'bg-[#18181B] text-[#FAFAFA] border-l-2 border-[#22C55E]' : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B]'}`}>
          <Plus className="w-4 h-4 rotate-45" /> Explore
        </Link>
        <Link to="/builder" className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/builder') ? 'bg-[#18181B] text-[#FAFAFA] border-l-2 border-[#22C55E]' : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B]'}`}>
          <Layers className="w-4 h-4" /> Templates
        </Link>
        <Link to="/subscription" className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/subscription') ? 'bg-[#18181B] text-[#FAFAFA] border-l-2 border-[#22C55E]' : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B]'}`}>
          <CreditCard className="w-4 h-4" /> Subscription
        </Link>
        <Link to="/settings" className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/settings') ? 'bg-[#18181B] text-[#FAFAFA] border-l-2 border-[#22C55E]' : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B]'}`}>
          <Settings className="w-4 h-4" /> Settings
        </Link>
        {profile?.is_admin && (
          <Link to="/admin" className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all mt-2 ${isActive('/admin') ? 'bg-[#18181B] text-[#22C55E] border-l-2 border-[#22C55E]' : 'text-[#22C55E] hover:bg-[#18181B]'}`}>
            <Shield className="w-4 h-4" /> Admin Panel
          </Link>
        )}
      </nav>

      <div className="px-3 py-4 border-t border-[#27272A]">
        <div className="p-4 rounded-[16px] border border-[#27272A] bg-[#111113] mb-4">
          <h4 className="text-sm font-semibold mb-1">Go Premium</h4>
          <p className="text-xs text-[#A1A1AA] mb-3">Get unlimited news cards and post directly to social media.</p>
          <button onClick={() => navigate('/subscription')} className="w-full py-2 text-xs font-medium bg-[#22C55E] text-black rounded-lg hover:bg-[#16A34A] transition-all">
            Upgrade Now
          </button>
        </div>
        <button 
          onClick={() => signOut()}
          className="flex items-center gap-3 px-3 py-2 text-sm text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors w-full"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
