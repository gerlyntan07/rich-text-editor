export interface EmoticonEntry {
  emoji: string;
  label: string;
  keywords: string[];
  category: 'smileys' | 'gestures' | 'objects' | 'symbols';
}

export const EMOTICON_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'smileys', label: 'Smileys' },
  { id: 'gestures', label: 'Gestures' },
  { id: 'objects', label: 'Objects' },
  { id: 'symbols', label: 'Symbols' },
] as const;

export type EmoticonCategoryFilter = (typeof EMOTICON_CATEGORIES)[number]['id'];

export const EMOTICONS: EmoticonEntry[] = [
  // Smileys
  { emoji: '😀', label: 'Grinning', keywords: ['happy', 'smile', 'grin'], category: 'smileys' },
  { emoji: '😊', label: 'Smiling', keywords: ['warm', 'happy', 'blush'], category: 'smileys' },
  { emoji: '😂', label: 'Joy', keywords: ['laugh', 'funny', 'tears'], category: 'smileys' },
  { emoji: '🤩', label: 'Star-struck', keywords: ['excited', 'wow', 'love'], category: 'smileys' },
  { emoji: '😍', label: 'Heart eyes', keywords: ['love', 'adore'], category: 'smileys' },
  { emoji: '😎', label: 'Cool', keywords: ['sunglasses', 'confident'], category: 'smileys' },
  { emoji: '🥳', label: 'Party face', keywords: ['celebrate', 'birthday', 'event'], category: 'smileys' },
  { emoji: '🤔', label: 'Thinking', keywords: ['hmm', 'question', 'idea'], category: 'smileys' },
  { emoji: '🙌', label: 'Hooray', keywords: ['yay', 'praise', 'celebrate'], category: 'smileys' },
  { emoji: '🤗', label: 'Hugging', keywords: ['welcome', 'warm', 'care'], category: 'smileys' },
  { emoji: '😉', label: 'Wink', keywords: ['playful', 'hint'], category: 'smileys' },
  { emoji: '😮', label: 'Surprised', keywords: ['wow', 'news', 'announce'], category: 'smileys' },

  // Gestures
  { emoji: '👍', label: 'Thumbs up', keywords: ['approve', 'ok', 'yes', 'good'], category: 'gestures' },
  { emoji: '🙏', label: 'Thank you', keywords: ['thanks', 'please', 'grateful'], category: 'gestures' },
  { emoji: '👏', label: 'Clap', keywords: ['congrats', 'applause', 'bravo'], category: 'gestures' },
  { emoji: '👋', label: 'Wave', keywords: ['hello', 'hi', 'bye', 'welcome'], category: 'gestures' },
  { emoji: '🤝', label: 'Handshake', keywords: ['deal', 'partner', 'agree'], category: 'gestures' },
  { emoji: '💪', label: 'Strong', keywords: ['power', 'team', 'energy'], category: 'gestures' },
  { emoji: '👉', label: 'Point right', keywords: ['next', 'see', 'link'], category: 'gestures' },
  { emoji: '👌', label: 'OK hand', keywords: ['perfect', 'nice'], category: 'gestures' },

  // Objects & Celebration
  { emoji: '🎉', label: 'Party popper', keywords: ['celebrate', 'launch', 'opening', 'tada'], category: 'objects' },
  { emoji: '🔥', label: 'Fire', keywords: ['hot', 'trending', 'promo', 'sale'], category: 'objects' },
  { emoji: '💡', label: 'Light bulb', keywords: ['idea', 'tip', 'note'], category: 'objects' },
  { emoji: '📢', label: 'Megaphone', keywords: ['announcement', 'news', 'update'], category: 'objects' },
  { emoji: '📌', label: 'Pushpin', keywords: ['pin', 'important', 'reminder'], category: 'objects' },
  { emoji: '📅', label: 'Calendar', keywords: ['date', 'schedule', 'event'], category: 'objects' },
  { emoji: '🚀', label: 'Rocket', keywords: ['launch', 'ship', 'fast', 'growth'], category: 'objects' },
  { emoji: '🎁', label: 'Gift', keywords: ['reward', 'bonus', 'free', 'promo'], category: 'objects' },
  { emoji: '📧', label: 'Email', keywords: ['mail', 'message', 'newsletter'], category: 'objects' },
  { emoji: '📍', label: 'Location', keywords: ['branch', 'map', 'address', 'store'], category: 'objects' },

  // Symbols
  { emoji: '✅', label: 'Check mark', keywords: ['done', 'yes', 'complete', 'verify'], category: 'symbols' },
  { emoji: '⭐', label: 'Star', keywords: ['featured', 'favorite', 'rating'], category: 'symbols' },
  { emoji: '❤️', label: 'Heart', keywords: ['love', 'like', 'favorite'], category: 'symbols' },
  { emoji: '✨', label: 'Sparkles', keywords: ['new', 'shine', 'special'], category: 'symbols' },
  { emoji: '⚠️', label: 'Warning', keywords: ['alert', 'caution', 'notice'], category: 'symbols' },
  { emoji: '❗', label: 'Exclamation', keywords: ['important', 'urgent'], category: 'symbols' },
  { emoji: 'ℹ️', label: 'Info', keywords: ['details', 'help', 'note'], category: 'symbols' },
  { emoji: '🏷️', label: 'Tag', keywords: ['price', 'label', 'discount'], category: 'symbols' },
  { emoji: '💯', label: 'Hundred', keywords: ['perfect', 'score'], category: 'symbols' },
  { emoji: '🎯', label: 'Target', keywords: ['goal', 'focus', 'plan'], category: 'symbols' },
];
