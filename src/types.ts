export const CATEGORIES = [
  { id: 'life', label: 'Life Insurance', color: 'bg-blue-100 text-blue-700' },
  { id: 'auto', label: 'Auto Insurance', color: 'bg-emerald-100 text-emerald-700' },
  { id: 'health', label: 'Health Insurance', color: 'bg-rose-100 text-rose-700' },
  { id: 'home', label: 'Home Insurance', color: 'bg-amber-100 text-amber-700' },
  { id: 'business', label: 'Business Insurance', color: 'bg-purple-100 text-purple-700' },
];

export type Subscriber = {
  email: string;
  signup_date: string;
  categories: string;
};

export type Newsletter = {
  id: number;
  title: string;
  content: string;
  category: string;
  sent_date: string | null;
  created_at: string;
};

export type Analytics = {
  totalSubscribers: number;
  categoryStats: { category: string; count: number }[];
  recentSignups: number;
};
