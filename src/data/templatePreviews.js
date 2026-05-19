export const templatePreviews = {
  1: {
    gradient: 'from-rose-600 to-rose-800',
    icon: '📰',
    label: 'Bullets'
  },
  2: {
    gradient: 'from-rose-500 to-red-700',
    icon: '📋',
    label: 'Statement'
  },
  3: {
    gradient: 'from-neutral-800 to-black',
    icon: '⚡',
    label: 'Headline'
  },
  4: {
    gradient: 'from-rose-600 via-rose-500 to-yellow-500',
    icon: '🔴',
    label: 'Breaking'
  },
  5: {
    gradient: 'from-red-900 to-red-700',
    icon: '💬',
    label: 'Quotes'
  }
};

export function getTemplatePreview(template) {
  const preview = templatePreviews[template.id];
  if (!preview) return null;
  
  return {
    gradient: preview.gradient,
    icon: preview.icon,
    label: preview.label,
    name: template.name
  };
}
