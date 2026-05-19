import { CanvasWrapper, LogoOverlay, NewzroomFooter } from './Shared';
import { sanitizeText } from '../lib/sanitize';
import { supabase } from '../lib/supabase';

function EditableText({ tag: Tag = 'span', value, field, className, onChange }) {
  if (!onChange) return <Tag className={className}>{sanitizeText(value)}</Tag>;
  
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => onChange(field, sanitizeText(e.target.innerText))}
      className={`${className} outline-none focus:bg-rose-500/10 focus:ring-1 focus:ring-rose-500 rounded transition-all`}
      dangerouslySetInnerHTML={{ __html: value || ' ' }}
    />
  );
}

export default function HeadlineTemplate({ content, onChange }) {
  const { title, subtitle, date, image, fontFamily, logo, logoPosition, logoSize } = content;

  const handleImageUpload = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        try {
          await supabase.storage.createBucket('uploads', { public: true });
        } catch {
          // Bucket already exists
        }
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `images/${fileName}`;
        const { error } = await supabase.storage.from('uploads').upload(filePath, file, { cacheControl: '3600', upsert: true });
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('uploads').getPublicUrl(filePath);
        onChange('image', publicUrl);
      } catch {
        const reader = new FileReader();
        reader.onloadend = () => onChange('image', reader.result);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  return (
    <CanvasWrapper fontFamily={fontFamily}>
      <div className="absolute inset-0 cursor-pointer" onDoubleClick={handleImageUpload}>
        <img src={image} className="w-full h-full object-cover opacity-30 scale-110 blur-sm" alt="bg" />
        <div className="absolute inset-0 bg-gradient-to-t from-rose-900 via-neutral-900/80 to-black/90"></div>
      </div>

      <div className="relative z-10 h-full flex flex-col items-center justify-center p-20 text-center">
        <div className="bg-white text-rose-600 px-10 py-3 font-black text-2xl rounded-full mb-10 shadow-2xl">
          FLASH NEWS
        </div>
        <EditableText
          tag="h1"
          value={title}
          field="title"
          className="text-white text-7xl font-black leading-tight mb-8 drop-shadow-2xl"
          onChange={onChange}
        />
        <div className="w-48 h-2 bg-yellow-500 rounded-full mb-8"></div>
        <EditableText
          tag="p"
          value={subtitle}
          field="subtitle"
          className="text-white/90 text-4xl font-bold leading-relaxed max-w-4xl italic"
          onChange={onChange}
        />
      </div>

      <LogoOverlay logo={logo} logoPosition={logoPosition} logoSize={logoSize} />
      <NewzroomFooter date={date} />
    </CanvasWrapper>
  );
}
