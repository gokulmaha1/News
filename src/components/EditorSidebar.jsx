import { useState } from 'react';
import { Type, Image as ImageIcon, LayoutTemplate, Settings2, Star, Lock, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { generateNewsContent } from '../services/gemini';
import { supabase } from '../lib/supabase';
import { getTemplatePreview } from '../data/templatePreviews';

export function EditorSidebar({ content, onChange, onImageUpload, templates, selectedTemplateId, onSelectTemplate, isPro, onDrop, onDragOver }) {
  const [isUploading, setIsUploading] = useState({});

  const handleImageUpload = async (file, field) => {
    setIsUploading(prev => ({ ...prev, [field]: true }));
    try {
      if (onImageUpload) {
        await onImageUpload(field, file);
      } else {
        try {
          await supabase.storage.createBucket('uploads', { public: true });
        } catch {
          // Bucket already exists
        }

        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${field}s/${fileName}`;

        const { error } = await supabase.storage
          .from('uploads')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true
          });

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('uploads')
          .getPublicUrl(filePath);

        onChange(field, publicUrl);
      }
    } catch {
      console.error('Storage upload failed, falling back to local base64');
      const reader = new FileReader();
      reader.onloadend = () => onChange(field, reader.result);
      reader.readAsDataURL(file);
    } finally {
      setIsUploading(prev => ({ ...prev, [field]: false }));
    }
  };
  // Common theme colors
  const colors = [
    '#e11d48', // Rose
    '#dc2626', // Red
    '#ea580c', // Orange
    '#16a34a', // Green
    '#2563eb', // Blue
    '#7c3aed', // Violet
    '#db2777', // Pink
    '#171717', // Neutral
  ];

  const images = [
    '/samples/HH30rSibIAAbK_y.jpg',
    '/samples/HH33bZIbsAAuI6_.jpg',
    '/samples/HH34ldKbkAAjRoD.jpg',
    '/samples/HH36SleaAAAAcRT.jpg',
    '/samples/HH3_IvUbgAAWvMM.jpg',
    '/samples/HH4EhU7a4AAiaVY.jpg',
    '/samples/HH4Gog2bgAAg7da.jpg',
    '/samples/HH4He1ya4AAjSVQ.jpg',
  ];

  const tamilFonts = [
    { name: 'Noto Sans Tamil', value: "'Noto Sans Tamil', sans-serif" },
    { name: 'Mukta Malar', value: "'Mukta Malar', sans-serif" },
    { name: 'Baloo Thambi 2', value: "'Baloo Thambi 2', cursive" },
    { name: 'Catamaran', value: "'Catamaran', sans-serif" },
    { name: 'Hind Madurai', value: "'Hind Madurai', sans-serif" },
    { name: 'Arima Madurai', value: "'Arima Madurai', cursive" },
    { name: 'Kavivanar', value: "'Kavivanar', cursive" },
    { name: 'Tiro Tamil', value: "'Tiro Tamil', serif" }
  ];

  const [activeTab, setActiveTab] = useState('templates');
  const [aiInput, setAiInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleAiGenerate = async () => {
    if (!aiInput.trim()) return;
    
    setIsAiLoading(true);
    try {
      const generatedContent = await generateNewsContent(aiInput);
      
      // Update individual fields
      if (generatedContent.title) onChange('title', generatedContent.title);
      if (generatedContent.subtitle) onChange('subtitle', generatedContent.subtitle);
      if (generatedContent.description) onChange('description', generatedContent.description);
      if (generatedContent.bullets) onChange('bullets', generatedContent.bullets);
      if (generatedContent.source) onChange('source', generatedContent.source);
      
      setAiInput('');
      setActiveTab('content');
    } catch (error) {
      alert(error.message || "Failed to generate content. Please check your API key.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const tabs = [
    { id: 'templates', label: 'Template', step: 1, icon: LayoutTemplate },
    { id: 'content', label: 'Content', step: 2, icon: Type },
    { id: 'design', label: 'Design', step: 3, icon: Settings2 },
  ];

  return (
    <div className="h-full flex flex-col bg-white dark:bg-neutral-950 transition-colors">
      {/* Step Indicator Header */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center justify-between mb-8">
          {tabs.map((tab, idx) => (
            <div key={tab.id} className="flex items-center flex-1 last:flex-none">
              <button
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-2 group relative transition-all ${
                  activeTab === tab.id ? 'opacity-100' : 'opacity-40 hover:opacity-70'
                }`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black transition-all ${
                  activeTab === tab.id ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30 rotate-3' : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-500'
                }`}>
                  {tab.step}
                </div>
                <span className="text-[10px] font-black uppercase tracking-tighter">{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div layoutId="activeDot" className="absolute -bottom-2 w-1 h-1 bg-rose-600 rounded-full" />
                )}
              </button>
              {idx < tabs.length - 1 && (
                <div className="flex-1 h-[2px] mx-4 bg-neutral-100 dark:bg-neutral-900 overflow-hidden">
                  <motion.div 
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: activeTab === tabs[idx+1].id || activeTab === tabs[idx+2]?.id ? 1 : 0 }}
                    className="h-full bg-rose-600 origin-left"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'templates' && (
            <motion.div
              key="templates"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="mb-6">
                <h3 className="text-lg font-black text-neutral-900 dark:text-white leading-tight">Choose a Template</h3>
                <p className="text-xs text-neutral-400 font-bold uppercase tracking-widest mt-1">Step 1 of 3</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {templates.map((template) => {
                  const isTemplatePro = template.id > 2 || typeof template.id === 'string';
                  const disabled = isTemplatePro && !isPro;
                  const preview = getTemplatePreview(template);
                  
                  return (
                    <div key={template.id} className="flex flex-col gap-1.5 group">
                      <button
                        onClick={() => !disabled && onSelectTemplate(template.id)}
                        className={`aspect-square w-full rounded-[2rem] border-2 overflow-hidden transition-all relative flex flex-col ${
                          selectedTemplateId === template.id
                            ? 'border-rose-500 bg-rose-500/5 shadow-xl shadow-rose-500/10 scale-[0.98]'
                            : 'border-neutral-100 dark:border-neutral-900 hover:border-neutral-200 dark:hover:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/30'
                        } ${disabled ? 'opacity-60 grayscale' : ''}`}
                      >
                        {template.preview_url ? (
                          <img src={template.preview_url} className="w-full h-full object-cover" alt={template.name} />
                        ) : preview ? (
                          <div className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br ${preview.gradient} p-4`}>
                            <span className="text-5xl mb-2">{preview.icon}</span>
                            <span className="text-[10px] font-black uppercase tracking-wider text-white/90 text-center leading-tight">
                              {preview.label}
                            </span>
                          </div>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-neutral-100 dark:bg-neutral-900/50">
                            <span className="text-4xl font-black text-neutral-300 dark:text-neutral-700 mb-1">{template.id}</span>
                            <span className="text-[9px] font-black uppercase tracking-wider text-neutral-400 text-center leading-tight truncate w-full px-1">
                              {template.name.replace('newzroom ', '')}
                            </span>
                          </div>
                        )}

                        {/* Status overlays */}
                        {isTemplatePro && (
                          <div className="absolute top-3 right-3 p-1.5 rounded-xl bg-black/60 backdrop-blur-sm text-white z-10">
                            {isPro ? <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" /> : <Lock className="w-3 h-3 text-neutral-300" />}
                          </div>
                        )}
                        
                        {selectedTemplateId === template.id && (
                          <div className="absolute inset-0 bg-rose-600/10 backdrop-blur-[1px] flex items-center justify-center z-10">
                            <div className="w-10 h-10 rounded-full bg-rose-600 flex items-center justify-center shadow-lg shadow-rose-600/30">
                              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-3.5 h-3.5 rounded-full bg-white" />
                            </div>
                          </div>
                        )}
                      </button>
                      
                      {isPro && (
                        <div className="flex justify-center px-1">
                          <Link 
                            to={typeof template.id === 'string' || template.id > 4 ? `/builder?id=${template.id}` : `/builder`} 
                            className="text-[9px] font-black uppercase tracking-wider text-neutral-400 hover:text-rose-500 transition-colors"
                          >
                            Customize
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <button 
                onClick={() => setActiveTab('content')}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white py-5 rounded-[2rem] font-black text-sm transition-all shadow-xl shadow-rose-600/20 active:scale-95 flex items-center justify-center gap-2"
              >
                CONTINUE TO CONTENT
              </button>
            </motion.div>
          )}

          {activeTab === 'content' && (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="mb-6">
                <h3 className="text-lg font-black text-neutral-900 dark:text-white leading-tight">Add Your Content</h3>
                <p className="text-xs text-neutral-400 font-bold uppercase tracking-widest mt-1">Step 2 of 3</p>
              </div>

              {/* AI Magic Section */}
              <div className="p-6 rounded-[2rem] bg-gradient-to-br from-rose-500 via-purple-600 to-indigo-600 text-white shadow-2xl relative overflow-hidden group">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">AI Assistant</span>
                  </div>
                  <h4 className="font-black text-lg leading-tight mb-2">Magic Content Fill</h4>
                  <p className="text-[10px] font-bold text-white/70 mb-4 uppercase tracking-widest">Generate cards from any news text</p>
                  
                  <textarea 
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Paste news article or URL here..."
                    className="w-full bg-white/10 border border-white/20 rounded-2xl p-4 text-xs font-bold placeholder:text-white/40 focus:outline-none focus:bg-white/20 transition-all resize-none mb-4"
                    rows={3}
                  />
                  
                  <button 
                    onClick={handleAiGenerate}
                    disabled={isAiLoading || !aiInput.trim()}
                    className={`w-full bg-white text-rose-600 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-[1.02] transition-transform shadow-xl flex items-center justify-center gap-2 ${isAiLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isAiLoading ? (
                      <>
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Sparkles className="w-4 h-4" /></motion.div>
                        Analysing...
                      </>
                    ) : (
                      'Generate with AI'
                    )}
                  </button>
                </div>
                <Sparkles className="absolute -right-6 -top-6 w-32 h-32 text-white/5 rotate-12 group-hover:rotate-0 transition-transform duration-1000" />
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-2">Headlines</label>
                  <div className="space-y-3">
                    <div className="relative">
                      <input 
                        type="text" 
                        value={content.title}
                        onChange={(e) => onChange('title', e.target.value)}
                        placeholder="Enter Main Title"
                        className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-[1.5rem] px-5 py-4 text-sm font-black focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all text-neutral-900 dark:text-neutral-100"
                      />
                      <Sparkles className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-300 pointer-events-none" />
                    </div>
                    <textarea 
                      value={content.subtitle}
                      onChange={(e) => onChange('subtitle', e.target.value)}
                      rows={2}
                      placeholder="Enter Subheading"
                      className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-[1.5rem] px-5 py-4 text-sm font-bold focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all text-neutral-900 dark:text-neutral-100 resize-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-2">Description</label>
                  <textarea 
                    value={content.description}
                    onChange={(e) => onChange('description', e.target.value)}
                    rows={4}
                    placeholder="Enter news summary..."
                    className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-[1.5rem] px-5 py-4 text-sm font-bold focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all text-neutral-900 dark:text-neutral-100 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-2">Date</label>
                    <input 
                      type="text" 
                      value={content.date}
                      onChange={(e) => onChange('date', e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-[1.5rem] px-5 py-4 text-sm font-bold focus:outline-none focus:border-rose-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-2">Source</label>
                    <input 
                      type="text" 
                      value={content.source}
                      onChange={(e) => onChange('source', e.target.value)}
                      placeholder="e.g. PTI, Reuters"
                      className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-[1.5rem] px-5 py-4 text-sm font-bold focus:outline-none focus:border-rose-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-2">Bullet Points</label>
                  <div className="space-y-4">
                    {content.bullets?.map((bullet, idx) => (
                      <div key={idx} className="relative group">
                        <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-8 bg-rose-500 rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity" />
                        <textarea 
                          value={bullet}
                          onChange={(e) => {
                            const newBullets = [...content.bullets];
                            newBullets[idx] = e.target.value;
                            onChange('bullets', newBullets);
                          }}
                          placeholder={`Point ${idx + 1}`}
                          rows={2}
                          className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl px-5 py-3 text-sm font-bold focus:outline-none focus:border-rose-500 focus:bg-white dark:focus:bg-neutral-800 transition-all resize-none shadow-sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setActiveTab('design')}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white py-5 rounded-[2rem] font-black text-sm transition-all shadow-xl shadow-rose-600/20 active:scale-95 flex items-center justify-center gap-2"
              >
                CONTINUE TO DESIGN
              </button>
            </motion.div>
          )}

          {activeTab === 'design' && (
            <motion.div
              key="design"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-10"
            >
              <div className="mb-6">
                <h3 className="text-lg font-black text-neutral-900 dark:text-white leading-tight">Refine Your Design</h3>
                <p className="text-xs text-neutral-400 font-bold uppercase tracking-widest mt-1">Step 3 of 3</p>
              </div>

              {/* Media Section */}
              <div className="space-y-6">
                  <div className="space-y-3">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-2">Main Image</label>
                  <div 
                    className="grid grid-cols-4 gap-2"
                    onDrop={(e) => onDrop?.(e, 'image')}
                    onDragOver={onDragOver}
                  >
                    <div className="relative group aspect-square rounded-2xl overflow-hidden border-2 border-dashed border-neutral-300 dark:border-neutral-700 hover:border-rose-500 transition-all flex items-center justify-center cursor-pointer bg-neutral-50 dark:bg-neutral-900">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) handleImageUpload(file, 'image');
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                      />
                      {isUploading['image'] ? (
                        <div className="flex flex-col items-center gap-1.5 text-rose-500">
                          <span className="w-5 h-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></span>
                          <span className="text-[8px] font-black uppercase tracking-widest text-center leading-none">Uploading</span>
                        </div>
                      ) : content.image && !images.includes(content.image) ? (
                        <div className="absolute inset-0 border-4 border-rose-600 rounded-2xl overflow-hidden scale-95">
                          <img src={content.image} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-neutral-400 group-hover:text-rose-500">
                          <ImageIcon className="w-6 h-6" />
                          <span className="text-[8px] font-black uppercase tracking-widest text-center leading-tight">Upload</span>
                        </div>
                      )}
                    </div>
                    {images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => onChange('image', img)}
                        className={`aspect-square rounded-2xl overflow-hidden border-4 transition-all ${
                          content.image === img ? 'border-rose-600 scale-95 shadow-xl shadow-rose-600/20' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={img} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-2">Secondary Image</label>
                  <div 
                    className="grid grid-cols-4 gap-2"
                    onDrop={(e) => onDrop?.(e, 'image2')}
                    onDragOver={onDragOver}
                  >
                    <div className="relative group aspect-square rounded-2xl overflow-hidden border-2 border-dashed border-neutral-300 dark:border-neutral-700 hover:border-rose-500 transition-all flex items-center justify-center cursor-pointer bg-neutral-50 dark:bg-neutral-900">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) handleImageUpload(file, 'image2');
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                      />
                      {isUploading['image2'] ? (
                        <div className="flex flex-col items-center gap-1.5 text-rose-500">
                          <span className="w-5 h-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></span>
                          <span className="text-[8px] font-black uppercase tracking-widest text-center leading-none">Uploading</span>
                        </div>
                      ) : content.image2 && !images.includes(content.image2) ? (
                        <div className="absolute inset-0 border-4 border-rose-600 rounded-2xl overflow-hidden scale-95">
                          <img src={content.image2} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-neutral-400 group-hover:text-rose-500">
                          <ImageIcon className="w-6 h-6" />
                          <span className="text-[8px] font-black uppercase tracking-widest text-center leading-tight">Upload</span>
                        </div>
                      )}
                    </div>
                    {images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => onChange('image2', img)}
                        className={`aspect-square rounded-2xl overflow-hidden border-4 transition-all ${
                          content.image2 === img ? 'border-rose-600 scale-95 shadow-xl shadow-rose-600/20' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={img} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Branding Section */}
              <div className="space-y-6 p-6 rounded-[2rem] bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-100 dark:border-neutral-800">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em]">Brand Identity</label>
                    {!isPro && <Lock className="w-3 h-3 text-neutral-400" />}
                  </div>
                  
                  <div className={`space-y-6 ${!isPro ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                    <div className="relative group">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) handleImageUpload(file, 'logo');
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                      />
                      <div className="flex items-center gap-4 p-6 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-3xl hover:border-rose-500 transition-all bg-white dark:bg-neutral-900/20">
                        {isUploading['logo'] ? (
                          <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex flex-col items-center justify-center text-rose-500">
                            <span className="w-5 h-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></span>
                          </div>
                        ) : content.logo ? (
                          <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center p-2 border border-neutral-200/50 dark:border-neutral-700/50">
                            <img src={content.logo} className="max-w-full max-h-full object-contain" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-400 group-hover:text-rose-500 transition-all">
                            <ImageIcon className="w-6 h-6" />
                          </div>
                        )}
                        <div>
                          <p className="font-black text-sm text-neutral-900 dark:text-white uppercase tracking-wider">{isUploading['logo'] ? 'Uploading logo...' : 'Upload Brand Logo'}</p>
                          <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest mt-0.5">PNG or SVG preferred</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((pos) => (
                        <button
                          key={pos}
                          onClick={() => onChange('logoPosition', pos)}
                          className={`py-3 rounded-2xl text-[10px] font-black uppercase transition-all ${
                            content.logoPosition === pos 
                              ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/20' 
                              : 'bg-white dark:bg-neutral-800 text-neutral-400 border border-neutral-100 dark:border-neutral-700'
                          }`}
                        >
                          {pos.replace('-', ' ')}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black text-neutral-400 uppercase tracking-wider">
                        <span>Logo Size</span>
                        <span className="text-rose-500 font-black">{content.logoSize || 80}px</span>
                      </div>
                      <input
                        type="range"
                        min="40"
                        max="200"
                        value={content.logoSize || 80}
                        onChange={(e) => onChange('logoSize', parseInt(e.target.value))}
                        className="w-full h-1 bg-neutral-200 dark:bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-rose-600"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Style Section */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-2">Typography</label>
                  <select
                    value={content.fontFamily}
                    onChange={(e) => onChange('fontFamily', e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl px-5 py-4 text-sm font-black focus:outline-none focus:border-rose-500 appearance-none cursor-pointer"
                  >
                    {tamilFonts.map((font) => (
                      <option key={font.name} value={font.value} style={{ fontFamily: font.value }}>
                        {font.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-2">Theme Color</label>
                  <div className="flex flex-wrap gap-3 p-1">
                    {colors.map((color, i) => (
                      <button
                        key={i}
                        onClick={() => onChange('themeColor', color)}
                        className={`w-10 h-10 rounded-2xl border-4 transition-all transform ${
                          content.themeColor === color ? 'border-white dark:border-neutral-700 scale-110 rotate-12 shadow-2xl shadow-black/20' : 'border-transparent scale-90 hover:scale-100'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-8 rounded-[2.5rem] bg-neutral-900 dark:bg-neutral-800 text-white shadow-2xl relative overflow-hidden group">
                <p className="font-black text-lg leading-tight mb-2">Ready to publish?</p>
                <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-4">Export high-quality cards from the header menu.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
