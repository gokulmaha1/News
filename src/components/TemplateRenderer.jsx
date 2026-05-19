import BulletsTemplate from '../templates/BulletsTemplate';
import StatementTemplate from '../templates/StatementTemplate';
import HeadlineTemplate from '../templates/HeadlineTemplate';
import BreakingTemplate from '../templates/BreakingTemplate';
import QuotesTemplate from '../templates/QuotesTemplate';
import { CanvasWrapper, LogoOverlay, NewzroomFooter } from '../templates/Shared';
import { sanitizeText } from '../lib/sanitize';
import { supabase } from '../lib/supabase';

function ImageUploader({ src, field, onChange }) {
  const handleDoubleClick = () => {
    if (!onChange) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (event) => {
      const file = event.target.files[0];
      if (!file) return;
      try {
        try { await supabase.storage.createBucket('uploads', { public: true }); } catch {
          // Bucket already exists
        }
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${field}s/${fileName}`;
        const { error } = await supabase.storage.from('uploads').upload(filePath, file, { cacheControl: '3600', upsert: true });
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('uploads').getPublicUrl(filePath);
        onChange(field, publicUrl);
      } catch {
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

function DynamicEditableText({ layer, resolveContent, onChange, bullets }) {
  const value = resolveContent(layer);
  
  if (!onChange || !layer.isDynamic) {
    return <span className="w-full h-full">{sanitizeText(value)}</span>;
  }

  return (
    <span
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => {
        const newValue = sanitizeText(e.target.innerText);
        if (layer.bindingKey === 'headline') onChange('title', newValue);
        else if (layer.bindingKey === 'subheading') onChange('subtitle', newValue);
        else if (layer.bindingKey === 'description') onChange('description', newValue);
        else if (layer.bindingKey?.startsWith('bullet_')) {
          const idx = parseInt(layer.bindingKey.split('_')[1]) - 1;
          const newBullets = [...(bullets || [])];
          newBullets[idx] = newValue;
          onChange('bullets', newBullets);
        } else {
          onChange(layer.bindingKey, newValue);
        }
      }}
      className="outline-none focus:bg-rose-500/10 focus:ring-1 focus:ring-rose-500 rounded transition-all w-full h-full"
      dangerouslySetInnerHTML={{ __html: value || ' ' }}
    />
  );
}

function DynamicTemplate({ template, content, onChange }) {
  const { layers = [], canvasColor = '#ffffff' } = template.config || {};
  
  const resolveContent = (layer) => {
    if (!layer.isDynamic) return layer.content;
    if (layer.bindingKey === 'headline') return content.title;
    if (layer.bindingKey === 'subheading') return content.subtitle;
    if (layer.bindingKey === 'description') return content.description;
    if (layer.bindingKey?.startsWith('bullet_')) {
      const idx = parseInt(layer.bindingKey.split('_')[1]) - 1;
      return content.bullets?.[idx] || '';
    }
    return content[layer.bindingKey] || layer.content;
  };

  return (
    <CanvasWrapper bg={canvasColor} fontFamily={content.fontFamily}>
      <div 
        className="absolute top-0 left-0 origin-top-left" 
        style={{ 
          width: '800px', 
          height: '800px', 
          transform: 'scale(1.35)' 
        }}
      >
        {layers.map((layer) => {
          const baseStyle = {
            position: 'absolute',
            left: `${layer.x}px`,
            top: `${layer.y}px`,
            width: `${layer.width}px`,
            height: `${layer.height}px`,
            opacity: layer.style?.opacity ?? 1,
            zIndex: layer.style?.zIndex ?? 0,
          };
          
          if (layer.type === 'shape') {
            return (
              <div 
                key={layer.id} 
                style={{ 
                  ...baseStyle, 
                  backgroundColor: layer.style?.backgroundColor,
                  borderRadius: `${layer.style?.borderRadius || 0}px`
                }} 
              />
            );
          }
          if (layer.type === 'text') {
            return (
              <div 
                key={layer.id} 
                style={{ 
                  ...baseStyle, 
                  color: layer.style?.color,
                  fontSize: `${layer.style?.fontSize}px`,
                  fontFamily: layer.style?.fontFamily,
                  fontWeight: layer.style?.fontWeight,
                  fontStyle: layer.style?.fontStyle,
                  textAlign: layer.style?.textAlign,
                  lineHeight: layer.style?.lineHeight || 1.2,
                  letterSpacing: layer.style?.letterSpacing,
                  whiteSpace: 'pre-wrap',
                  display: 'flex',
                  alignItems: 'flex-start'
                }}
              >
                <DynamicEditableText layer={layer} resolveContent={resolveContent} onChange={onChange} bullets={content.bullets} />
              </div>
            );
          }
          if (layer.type === 'image') {
            const imgSrc = layer.isDynamic ? (layer.bindingKey === 'image2' ? content.image2 : content.image) : layer.content;
            const bindingField = layer.isDynamic ? (layer.bindingKey === 'image2' ? 'image2' : 'image') : null;
            return (
              <div 
                key={layer.id} 
                style={{ ...baseStyle, overflow: 'hidden', borderRadius: `${layer.style?.borderRadius || 0}px` }}
                className="cursor-pointer"
                onDoubleClick={() => bindingField && ImageUploader({ src: imgSrc, field: bindingField, onChange })}
              >
                <img src={imgSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            );
          }
          return null;
        })}
      </div>
      <LogoOverlay logo={content.logo} logoPosition={content.logoPosition} logoSize={content.logoSize} />
      <NewzroomFooter date={content.date} />
    </CanvasWrapper>
  );
}

const TEMPLATE_MAP = {
  newstamil_bullets: BulletsTemplate,
  newstamil_statement: StatementTemplate,
  newstamil_headline: HeadlineTemplate,
  newstamil_breaking: BreakingTemplate,
  newstamil_quotes: QuotesTemplate,
  dynamic: DynamicTemplate,
};

export function TemplateRenderer({ template, content, onChange }) {
  if (!template || !content) return <div>Template or Content missing</div>;

  const TemplateComponent = TEMPLATE_MAP[template.type];
  
  if (!TemplateComponent) {
    return <div>Template type "{template.type}" not found</div>;
  }

  return <TemplateComponent content={content} onChange={onChange} />;
}
