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

function ImageUploader({ src, field, onChange }) {
  const handleDoubleClick = () => {
    if (!onChange) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        try { await supabase.storage.createBucket('uploads', { public: true }); } catch (e) {}
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${field}s/${fileName}`;
        const { error } = await supabase.storage.from('uploads').upload(filePath, file, { cacheControl: '3600', upsert: true });
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('uploads').getPublicUrl(filePath);
        onChange(field, publicUrl);
      } catch (err) {
        const reader = new FileReader();
        reader.onloadend = () => onChange(field, reader.result);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  return (
    <div className="cursor-pointer" onDoubleClick={handleDoubleClick}>
      <img src={src} className="w-full h-full object-cover" alt={field} />
    </div>
  );
}

export default function QuotesTemplate({ content, onChange }) {
  const { title, subtitle, description, date, image, fontFamily, logo, logoPosition, logoSize } = content;

  return (
    <CanvasWrapper bg="#ffffff" fontFamily={fontFamily}>
      <div className="absolute top-0 left-0 w-full h-[120px] bg-white flex items-center justify-center z-30 px-12 border-b border-neutral-100 shadow-sm">
        <EditableText
          tag="h1"
          value={title}
          field="title"
          className="text-neutral-900 text-5xl font-black leading-tight drop-shadow-sm text-center"
          onChange={onChange}
        />
      </div>

      <div className="mt-[120px] mb-[70px] h-[890px] flex flex-col p-10 space-y-6">
        <div className="w-full bg-[#991b1b] rounded-[2.5rem] p-10 shadow-2xl border-4 border-white relative flex flex-col justify-center min-h-[300px]">
          <EditableText
            tag="h2"
            value={subtitle}
            field="subtitle"
            className="text-white text-3xl font-black leading-relaxed text-center"
            onChange={onChange}
          />
          <div className="w-24 h-1.5 bg-yellow-500 rounded-full mx-auto my-6"></div>
          <EditableText
            tag="p"
            value={description}
            field="description"
            className="text-yellow-400 text-xl font-bold leading-relaxed text-center"
            onChange={onChange}
          />
        </div>

        <div className="w-full flex-1 rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white relative">
          <ImageUploader src={image} field="image" onChange={onChange} />
        </div>
      </div>

      <LogoOverlay logo={logo} logoPosition={logoPosition} logoSize={logoSize} />
      <NewzroomFooter date={date} />
    </CanvasWrapper>
  );
}
