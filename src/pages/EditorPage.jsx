import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { 
  Download, LayoutTemplate, Save, ChevronLeft, 
  FileImage, FileType, Loader2, CheckCircle2, AlertCircle,
  Sun, Moon, Minus, Plus, Share2, Video, Camera, X, Undo, Redo
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEditorStore } from '../store/useEditorStore';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { socialService } from '../services/SocialService';
import { templates } from '../data/templates';
import { TemplateRenderer } from '../components/TemplateRenderer';
import { EditorSidebar } from '../components/EditorSidebar';
import { debounce } from '../lib/utils';
import { compressImage } from '../lib/imageUtils';
import { supabase } from '../lib/supabase';

const MAX_UNDO_HISTORY = 50;

export default function EditorPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const cardId = searchParams.get('id');

  const {
    content, selectedTemplateId, allTemplates, zoom, sidebarOpen, profile,
    isSaving, saveStatus, saveError, isPublishing, showPublishModal,
    isLoading,
    setContent, setSelectedTemplateId, adjustZoom, resetZoom,
    toggleSidebar, setShowPublishModal, setIsPublishing,
    initialize, saveCard
  } = useEditorStore();

  const [showExportOptions, setShowExportOptions] = useState(false);
  const [exportQuality, setExportQuality] = useState('high');
  const [toast, setToast] = useState(null);
  const cardRef = useRef(null);

  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const skipHistory = useRef(false);

  const selectedTemplate = allTemplates.find(t => t.id === selectedTemplateId) || allTemplates[0];

  useEffect(() => {
    if (user) {
      initialize(user.id, cardId, templates);
    }
  }, [user, cardId]);

  useEffect(() => {
    if (skipHistory.current) return;
    if (isLoading) return;
    
    setHistory(prev => {
      const next = prev.slice(0, historyIndex + 1);
      next.push(JSON.parse(JSON.stringify(content)));
      if (next.length > MAX_UNDO_HISTORY) next.shift();
      setHistoryIndex(next.length - 1);
      return next;
    });
  }, [content]);

  const autosave = useCallback(
    debounce(async () => {
      if (!user || !cardId || isSaving) return;
      try {
        await saveCard(user.id, navigate);
        showToast('Auto-saved', 'success');
      } catch {
        showToast('Auto-save failed', 'error');
      }
    }, 30000),
    [user, cardId, isSaving, saveCard, navigate]
  );

  useEffect(() => {
    autosave();
  }, [content]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [history, historyIndex]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    if (!user) return;
    try {
      await saveCard(user.id, navigate);
      showToast('Saved successfully', 'success');
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      skipHistory.current = true;
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setContent(history[newIndex]);
      setTimeout(() => { skipHistory.current = false; }, 0);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      skipHistory.current = true;
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setContent(history[newIndex]);
      setTimeout(() => { skipHistory.current = false; }, 0);
    }
  };

  const handleDirectPost = async (platform) => {
    if (profile?.subscription_tier !== 'pro' && !profile?.is_admin) {
      showToast('Direct posting requires Premium', 'error');
      navigate('/subscription');
      return;
    }
    
    setIsPublishing(true);
    try {
      const canvas = await html2canvas(cardRef.current, { scale: 2, useCORS: true });
      const imageData = canvas.toDataURL('image/png');

      const result = await socialService.post(platform.toLowerCase(), {
        image: imageData,
        caption: content.title + '\n\n' + content.description
      });

      if (result.success) {
        showToast(`Posted to ${platform}!`, 'success');
        setShowPublishModal(false);
      }
    } catch (err) {
      showToast(err.message || `Failed to post to ${platform}`, 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  const exportAs = async (format) => {
    if (!cardRef.current) return;
    setShowExportOptions(false);
    
    const scaleMap = { low: 1, medium: 2, high: 3 };
    const scale = scaleMap[exportQuality] || 3;
    
    const canvas = await html2canvas(cardRef.current, {
      scale,
      useCORS: true,
      backgroundColor: null,
      logging: false,
    });
    
    if (format === 'pdf') {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [1080, 1080]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, 1080, 1080);
      pdf.save(`newscard-${Date.now()}.pdf`);
    } else {
      const image = canvas.toDataURL(`image/${format === 'jpg' ? 'jpeg' : 'png'}`);
      const link = document.createElement('a');
      link.href = image;
      link.download = `newscard-${Date.now()}.${format}`;
      link.click();
    }
    showToast(`Exported as ${format.toUpperCase()}`, 'success');
  };

  const handleImageUpload = async (field, file) => {
    try {
      const compressed = await compressImage(file, 1920, 1920, 0.85);
      
      try {
        await supabase.storage.createBucket('uploads', { public: true });
      } catch {
        // Bucket already exists
      }
      
      const fileExt = 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${field}s/${fileName}`;

      const { error } = await supabase.storage
        .from('uploads')
        .upload(filePath, compressed, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(filePath);

      setContent({ [field]: publicUrl });
      showToast('Image uploaded', 'success');
    } catch (err) {
      console.error('Upload failed:', err);
      const reader = new FileReader();
      reader.onloadend = () => setContent({ [field]: reader.result });
      reader.readAsDataURL(file);
      showToast('Using local image (upload failed)', 'warning');
    }
  };

  const handleDrop = (e, field) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageUpload(field, file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  if (isLoading && !content.title) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#09090B]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-[#22C55E]" />
          <p className="text-[#A1A1AA] text-sm">Loading editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#09090B] text-[#FAFAFA] overflow-hidden font-sans">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-[200] px-4 py-2.5 rounded-lg shadow-elevated flex items-center gap-2 font-medium text-sm ${
              toast.type === 'success' ? 'bg-[#22C55E] text-black' :
              toast.type === 'error' ? 'bg-red-500 text-white' :
              toast.type === 'warning' ? 'bg-amber-500 text-white' :
              'bg-[#18181B] text-[#FAFAFA] border border-[#27272A]'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {saveError && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-red-500 text-white px-4 py-2 text-sm font-medium flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> {saveError}
            </span>
            <button onClick={() => useEditorStore.getState().setSaveError(null)} className="text-white/80 hover:text-white">Dismiss</button>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="h-14 border-b border-[#27272A] flex items-center justify-between px-4 bg-[#09090B] z-40">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-1.5 hover:bg-[#18181B] rounded-lg transition-all group">
            <ChevronLeft className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#FAFAFA]" />
          </Link>
          <div className="h-5 w-px bg-[#27272A]"></div>
          <div className="flex flex-col">
            <input 
              type="text" 
              value={content.title}
              onChange={(e) => setContent({ title: e.target.value })}
              className="bg-transparent font-medium text-sm focus:outline-none focus:text-[#22C55E] transition-colors placeholder:text-[#A1A1AA]"
              placeholder="Untitled newzroom Card"
            />
            <span className="text-[10px] uppercase font-medium text-[#A1A1AA] tracking-wider flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${isSaving ? 'bg-amber-500 animate-pulse' : saveStatus === 'success' ? 'bg-[#22C55E]' : 'bg-[#22C55E] animate-pulse'}`}></span> 
              {isSaving ? 'Saving...' : saveStatus === 'success' ? 'Saved' : 'Cloud Sync Active'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#111113] p-0.5 rounded-lg border border-[#27272A]">
            <button 
              onClick={handleUndo} 
              disabled={historyIndex <= 0}
              className="p-1.5 rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              title="Undo (Ctrl+Z)"
            >
              <Undo className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={handleRedo} 
              disabled={historyIndex >= history.length - 1}
              className="p-1.5 rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center bg-[#111113] p-0.5 rounded-lg border border-[#27272A]">
            <button 
              onClick={toggleTheme}
              className="p-1.5 rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] transition-all"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <div className="w-px h-3 bg-[#27272A] mx-1"></div>
            <button 
              onClick={toggleSidebar}
              className={`p-1.5 rounded-md transition-all ${sidebarOpen ? 'text-[#22C55E] bg-[#18181B]' : 'text-[#A1A1AA] hover:text-[#FAFAFA]'}`}
              title={sidebarOpen ? "Hide Tools" : "Show Tools"}
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
            </button>
          </div>

          <button 
            onClick={handleSave} 
            disabled={isSaving} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#111113] text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B] rounded-lg font-medium text-sm transition-all disabled:opacity-50 border border-[#27272A]"
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#22C55E]" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saveStatus === 'success' ? 'Saved' : 'Save'}</span>
          </button>

          <button 
            onClick={() => setShowPublishModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#18181B] text-[#FAFAFA] rounded-lg font-medium text-sm hover:bg-[#27272A] transition-all border border-[#27272A]"
          >
            <Share2 className="w-3.5 h-3.5" /> Post
          </button>

          <div className="relative">
            <button 
              onClick={() => setShowExportOptions(!showExportOptions)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#22C55E] text-black rounded-lg font-medium text-sm hover:bg-[#16A34A] transition-all shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <AnimatePresence>
              {showExportOptions && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowExportOptions(false)}></div>
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-full mt-2 w-56 bg-[#18181B] border border-[#27272A] rounded-lg shadow-elevated p-2 z-50"
                  >
                    <div className="mb-2">
                      <label className="text-[10px] font-medium uppercase text-[#A1A1AA] tracking-wider block mb-1.5">Quality</label>
                      <div className="flex gap-1">
                        {[
                          { id: 'low', label: '1x' },
                          { id: 'medium', label: '2x' },
                          { id: 'high', label: '3x' }
                        ].map(q => (
                          <button
                            key={q.id}
                            onClick={() => setExportQuality(q.id)}
                            className={`flex-1 py-1 rounded text-xs font-medium transition-all ${
                              exportQuality === q.id 
                                ? 'bg-[#22C55E] text-black' 
                                : 'bg-[#111113] text-[#A1A1AA] hover:text-[#FAFAFA]'
                            }`}
                          >
                            {q.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {[
                      { id: 'png', label: 'PNG Image', icon: FileImage, desc: 'High quality' },
                      { id: 'jpg', label: 'JPG Image', icon: FileImage, desc: 'Optimized size' },
                      { id: 'pdf', label: 'PDF Document', icon: FileType, desc: 'Vector ready' }
                    ].map((item) => (
                      <button 
                        key={item.id}
                        onClick={() => exportAs(item.id)} 
                        className="w-full flex items-center gap-2.5 px-2 py-2 hover:bg-[#27272A] rounded-md transition-colors text-left"
                      >
                        <div className="w-7 h-7 rounded-md bg-[#111113] flex items-center justify-center text-[#A1A1AA]">
                          <item.icon className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="font-medium text-xs">{item.label}</p>
                          <p className="text-[10px] text-[#A1A1AA]">{item.desc}</p>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {showPublishModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPublishModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md bg-[#18181B] rounded-[16px] p-6 shadow-elevated border border-[#27272A]"
            >
              <h2 className="text-lg font-semibold mb-1">Direct Publishing</h2>
              <p className="text-[#A1A1AA] text-sm mb-6">Post your news card directly to your connected social channels.</p>

              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { id: 'instagram', name: 'Instagram', icon: Camera, color: 'text-purple-500 bg-purple-500/10' },
                  { id: 'facebook', name: 'Facebook', icon: CheckCircle2, color: 'text-blue-500 bg-blue-500/10' },
                  { id: 'x', name: 'X (Twitter)', icon: X, color: 'text-[#FAFAFA] bg-[#27272A]' },
                  { id: 'youtube', name: 'YouTube Post', icon: Video, color: 'text-red-500 bg-red-500/10' }
                ].map((platform) => (
                  <button
                    key={platform.id}
                    onClick={() => handleDirectPost(platform.name)}
                    disabled={isPublishing}
                    className="flex flex-col items-center gap-3 p-4 border border-[#27272A] rounded-lg hover:border-[#22C55E]/30 hover:bg-[#22C55E]/5 transition-all group"
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${platform.color} group-hover:scale-110 transition-transform`}>
                      <platform.icon className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-xs">{platform.name}</span>
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setShowPublishModal(false)}
                className="w-full py-2 text-[#A1A1AA] font-medium text-sm hover:text-[#FAFAFA] transition-colors"
              >
                Cancel
              </button>

              {isPublishing && (
                <div className="absolute inset-0 bg-[#18181B]/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-[16px]">
                  <Loader2 className="w-8 h-8 animate-spin text-[#22C55E] mb-3" />
                  <p className="font-medium text-sm">Publishing...</p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex overflow-hidden">
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="border-r border-[#27272A] bg-[#09090B] overflow-hidden flex flex-col z-20 relative"
            >
              <div className="w-[320px] h-full overflow-y-auto">
                <EditorSidebar 
                  content={content} 
                  onChange={(field, value) => setContent({ [field]: value })}
                  onImageUpload={handleImageUpload}
                  templates={allTemplates}
                  selectedTemplateId={selectedTemplateId}
                  onSelectTemplate={setSelectedTemplateId}
                  isPro={profile?.subscription_tier === 'pro' || profile?.is_admin}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        <main 
          className="flex-1 canvas-container relative flex items-center justify-center overflow-auto"
          onDrop={(e) => handleDrop(e, 'image')}
          onDragOver={handleDragOver}
        >
          <div 
            ref={cardRef} 
            style={{ 
              transform: `scale(${zoom})`, 
              transformOrigin: 'center',
              width: '1080px',
              height: '1080px'
            }}
            className="shadow-elevated rounded-[16px] overflow-hidden flex-shrink-0 transition-all duration-500 bg-white"
          >
            <TemplateRenderer 
              template={selectedTemplate} 
              content={content} 
              onChange={(field, value) => setContent({ [field]: value })}
            />
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#18181B]/90 backdrop-blur-xl px-2 py-1.5 rounded-lg shadow-elevated border border-[#27272A] z-30">
            <button onClick={() => adjustZoom(-0.1)} className="p-2 hover:bg-[#27272A] rounded-md transition-all text-[#A1A1AA] hover:text-[#FAFAFA]"><Minus className="w-4 h-4" /></button>
            <div className="w-px h-4 bg-[#27272A]"></div>
            <span className="px-4 text-xs font-medium text-[#A1A1AA] min-w-[60px] text-center">{Math.round(zoom * 100)}%</span>
            <div className="w-px h-4 bg-[#27272A]"></div>
            <button onClick={() => adjustZoom(0.1)} className="p-2 hover:bg-[#27272A] rounded-md transition-all text-[#A1A1AA] hover:text-[#FAFAFA]"><Plus className="w-4 h-4" /></button>
            <div className="w-px h-4 bg-[#27272A]"></div>
            <button onClick={resetZoom} className="p-2 hover:bg-[#27272A] rounded-md transition-all text-xs font-medium text-[#22C55E]">Reset</button>
          </div>
        </main>
      </div>
    </div>
  );
}
