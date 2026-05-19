import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Users, Shield, ShieldAlert, UserCheck, UserX, 
  ChevronLeft, Loader2, Search, Mail, 
  CreditCard, CheckCircle2, AlertCircle, Plus, LayoutTemplate, Trash2, Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('users');
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    if (user) checkAdmin();
  }, [user]);

  const checkAdmin = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single();
    
    if (data?.is_admin) {
      setIsAdmin(true);
      fetchUsers();
    } else {
      navigate('/dashboard');
    }
  };

  const fetchTemplates = async () => {
    const { data } = await supabase
      .from('dynamic_templates')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setTemplates(data);
  };

  useEffect(() => {
    if (activeTab === 'templates') fetchTemplates();
  }, [activeTab]);

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('updated_at', { ascending: false });
    
    if (data) setUsers(data);
    setLoading(false);
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    const { error } = await supabase
      .from('profiles')
      .update({ account_status: newStatus })
      .eq('id', userId);
    
    if (!error) fetchUsers();
  };

  const toggleAdminStatus = async (userId, currentAdminStatus) => {
    if (userId === user.id) {
       alert("You cannot modify your own admin status.");
       return;
    }
    const { error } = await supabase
      .from('profiles')
      .update({ is_admin: !currentAdminStatus })
      .eq('id', userId);
    
    if (!error) fetchUsers();
  };

  const toggleSubscription = async (userId, currentTier) => {
    const newTier = currentTier === 'pro' ? 'free' : 'pro';
    const { error } = await supabase
      .from('profiles')
      .update({ subscription_tier: newTier })
      .eq('id', userId);
    
    if (!error) fetchUsers();
  };

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.brand_name?.toLowerCase().includes(search.toLowerCase())
  );

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex font-sans">
      <aside className="w-64 border-r border-[#27272A] bg-[#09090B] flex flex-col h-screen">
        <div className="h-16 border-b border-[#27272A] flex items-center px-4">
          <div className="flex items-center gap-2">
             <Shield className="w-4 h-4 text-[#22C55E]" />
             <span className="text-sm font-semibold">Admin Panel</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <Link to="/dashboard" className="flex items-center gap-3 px-3 py-2 text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B] rounded-lg font-medium text-sm transition-all">
            <ChevronLeft className="w-4 h-4" /> Back to App
          </Link>
          <div className="h-px bg-[#27272A] my-3"></div>
          <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-all ${activeTab === 'users' ? 'bg-[#18181B] text-[#FAFAFA] border-l-2 border-[#22C55E]' : 'text-[#A1A1AA] hover:bg-[#18181B]'}`}>
            <Users className="w-4 h-4" /> Manage Users
          </button>
          <button onClick={() => setActiveTab('templates')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-all ${activeTab === 'templates' ? 'bg-[#18181B] text-[#FAFAFA] border-l-2 border-[#22C55E]' : 'text-[#A1A1AA] hover:bg-[#18181B]'}`}>
            <LayoutTemplate className="w-4 h-4" /> Manage Templates
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'users' && (
          <>
            <header className="flex justify-between items-end mb-8">
              <div>
                <h1 className="text-2xl font-semibold mb-1 tracking-tight">User Management</h1>
                <p className="text-[#A1A1AA] text-sm">Manage all accounts, subscriptions, and access levels.</p>
              </div>
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A1A1AA]" />
                <input 
                  type="text" 
                  placeholder="Search by name or brand..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[#111113] border border-[#27272A] rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#22C55E] transition-all text-sm placeholder:text-[#A1A1AA]"
                />
              </div>
            </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-[#22C55E] mb-4" />
            <p className="text-[#A1A1AA] text-sm">Loading user data...</p>
          </div>
        ) : (
          <div className="bg-[#111113] border border-[#27272A] rounded-[16px] overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-[#18181B] border-b border-[#27272A]">
                <tr>
                  <th className="px-6 py-3 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">User / Brand</th>
                  <th className="px-6 py-3 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">Subscription</th>
                  <th className="px-6 py-3 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#18181B]/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#18181B] flex items-center justify-center border border-[#27272A] overflow-hidden">
                          {u.brand_logo ? <img src={u.brand_logo} className="w-full h-full object-contain" /> : <Users className="w-5 h-5 text-[#A1A1AA]" />}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{u.full_name || 'New User'}</p>
                          <p className="text-xs text-[#A1A1AA]">{u.brand_name || 'No Brand Set'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => toggleSubscription(u.id, u.subscription_tier)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                          u.subscription_tier === 'pro' 
                          ? 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20' 
                          : 'bg-[#18181B] text-[#A1A1AA] border border-[#27272A]'
                        }`}
                      >
                        <CreditCard className="w-3 h-3" />
                        {u.subscription_tier}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-1.5 text-sm ${u.account_status === 'active' ? 'text-[#22C55E]' : 'text-red-500'}`}>
                        {u.account_status === 'active' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        <span className="capitalize">{u.account_status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => toggleUserStatus(u.id, u.account_status)}
                          title={u.account_status === 'active' ? 'Suspend User' : 'Activate User'}
                          className={`p-2 rounded-lg transition-all ${
                            u.account_status === 'active' 
                            ? 'bg-[#18181B] text-[#A1A1AA] hover:text-red-500 hover:bg-red-500/10' 
                            : 'bg-[#22C55E] text-black hover:bg-[#16A34A]'
                          }`}
                        >
                          {u.account_status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        
                        <button 
                          onClick={() => toggleAdminStatus(u.id, u.is_admin)}
                          className={`p-2 rounded-lg transition-all ${
                            u.is_admin 
                            ? 'bg-[#22C55E] text-black' 
                            : 'bg-[#18181B] text-[#A1A1AA] hover:text-[#22C55E] hover:bg-[#22C55E]/10'
                          }`}
                          title={u.is_admin ? 'Revoke Admin' : 'Make Admin'}
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </>
        )}

        {activeTab === 'templates' && (
          <div>
            <header className="flex justify-between items-end mb-8">
               <div>
                  <h1 className="text-2xl font-semibold mb-1 tracking-tight">Saved Templates</h1>
                  <p className="text-[#A1A1AA] text-sm">Manage all dynamic templates available to users.</p>
               </div>
               <Link to="/builder" className="bg-[#22C55E] hover:bg-[#16A34A] text-black px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all text-sm">
                  <Plus className="w-4 h-4" /> Create New
               </Link>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
               {templates.map(t => (
                  <div key={t.id} className="bg-[#111113] border border-[#27272A] p-4 rounded-[16px] flex flex-col gap-4 hover:border-[#22C55E]/30 transition-all">
                     <div className="aspect-square bg-[#18181B] rounded-lg flex items-center justify-center text-[#A1A1AA] overflow-hidden relative">
                        <LayoutTemplate className="w-10 h-10 opacity-20 absolute" />
                        <div className="font-medium text-xs tracking-wider uppercase z-10">No Thumbnail</div>
                     </div>
                     <div className="flex-1 mt-2">
                        <h3 className="font-medium text-sm">{t.name}</h3>
                        <p className="text-xs text-[#A1A1AA] mt-1">Created {new Date(t.created_at).toLocaleDateString()}</p>
                     </div>
                     <div className="flex gap-2">
                        <Link to={`/builder?id=${t.id}`} className="flex-1 flex items-center justify-center gap-1.5 bg-[#18181B] hover:bg-[#22C55E]/10 hover:text-[#22C55E] p-2 rounded-lg font-medium transition-all text-xs">
                           <Edit2 className="w-3.5 h-3.5" /> Edit Layout
                        </Link>
                        <button onClick={async () => {
                           if(window.confirm('Are you sure you want to delete this template?')) {
                              await supabase.from('dynamic_templates').delete().eq('id', t.id);
                              fetchTemplates();
                           }
                        }} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-black rounded-lg transition-all">
                           <Trash2 className="w-3.5 h-3.5" />
                        </button>
                     </div>
                  </div>
               ))}
               {templates.length === 0 && (
                  <div className="col-span-3 text-center py-24 text-[#A1A1AA] font-medium flex flex-col items-center">
                     <LayoutTemplate className="w-12 h-12 mb-4 opacity-20" />
                     No templates have been saved to the database yet.
                  </div>
               )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
