import React, { useState, useEffect } from 'react';
import { ShieldCheck, Home, Archive, ArrowLeft, Heart, BookOpen, Lightbulb, ArrowRight, CheckCircle2 } from 'lucide-react';
import { type Newsletter } from './types';
import { Link, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import { motion } from 'motion/react';

export default function NewsletterDetailPage() {
  const { id } = useParams();
  const [newsletter, setNewsletter] = useState<Newsletter | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    fetch(`/api/newsletters/${id}`)
      .then(res => res.json())
      .then(data => {
        setNewsletter(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubStatus('loading');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, categories: ['life', 'auto', 'health', 'home', 'business'] })
      });
      if (res.ok) setSubStatus('success');
      else setSubStatus('error');
    } catch (err) {
      setSubStatus('error');
    }
  };

  if (loading) return <div className="min-h-screen bg-brand-dark flex items-center justify-center text-slate-500 font-medium">Loading expert insights...</div>;
  if (!newsletter) return <div className="min-h-screen bg-brand-dark flex items-center justify-center text-slate-500">Newsletter not found</div>;

  // Simple parser for the sections
  const sections = newsletter.content.split('## ');
  const insightSection = sections.find(s => s.startsWith('The Insight'))?.replace('The Insight', '').trim();
  const bossTipSection = sections.find(s => s.startsWith('The Boss Tip'))?.replace('The Boss Tip', '').trim();
  const ctaSection = sections.find(s => s.startsWith('Call to Action'))?.replace('Call to Action', '').trim();

  return (
    <div className="min-h-screen bg-brand-dark text-white selection:bg-brand-yellow/30">
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto border-b border-white/5">
        <Link to="/" className="flex items-center gap-2">
          <div className="p-1.5 bg-brand-yellow rounded-lg">
            <ShieldCheck className="w-5 h-5 text-brand-dark" />
          </div>
          <span className="font-bold text-xl tracking-tight">The Insurance Boss</span>
        </Link>
        <div className="flex items-center gap-8 text-sm font-medium">
          <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          <Link to="/archive" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <Archive className="w-4 h-4" />
            <span className="hidden sm:inline">Archive</span>
          </Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Link to="/archive" className="inline-flex items-center gap-2 text-slate-500 hover:text-white mb-12 transition-colors text-xs font-bold uppercase tracking-[0.2em]">
            <ArrowLeft className="w-4 h-4" />
            Back to Archive
          </Link>
        </motion.div>

        <article className="space-y-12">
          <header className="space-y-6">
            <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em]">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-rose-500/30 bg-rose-500/5 text-rose-500">
                <Heart className="w-3.5 h-3.5" />
                {newsletter.category}
              </div>
              <div className="flex items-center gap-2 text-slate-500">
                <Archive className="w-3.5 h-3.5" />
                {format(new Date(newsletter.created_at), 'MMMM d, yyyy')}
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-[1.1] tracking-tight">{newsletter.title}</h1>
          </header>

          {/* The Insight */}
          {insightSection && (
            <section className="space-y-6">
              <div className="flex items-center gap-3 text-brand-yellow">
                <BookOpen className="w-5 h-5" />
                <h2 className="text-xl font-bold">The Insight</h2>
              </div>
              <div className="relative pl-8 py-2">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-yellow rounded-full shadow-[0_0_15px_rgba(250,204,21,0.3)]" />
                <div className="prose prose-invert prose-p:text-slate-300 prose-p:leading-relaxed prose-p:text-lg max-w-none">
                  <ReactMarkdown>{insightSection}</ReactMarkdown>
                </div>
              </div>
            </section>
          )}

          {/* The Boss Tip */}
          {bossTipSection && (
            <section className="space-y-6">
              <div className="flex items-center gap-3 text-brand-yellow">
                <Lightbulb className="w-5 h-5" />
                <h2 className="text-xl font-bold">The Boss Tip</h2>
              </div>
              <div className="bg-brand-gray p-8 rounded-3xl border border-white/5 shadow-xl">
                <div className="prose prose-invert prose-p:text-slate-300 prose-li:text-slate-300 max-w-none">
                  <ReactMarkdown>{bossTipSection}</ReactMarkdown>
                </div>
              </div>
            </section>
          )}

          {/* Call to Action Box */}
          {ctaSection && (
            <section className="p-10 rounded-[2.5rem] border-2 border-brand-yellow/20 bg-brand-yellow/5 space-y-8 text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-yellow/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 space-y-6">
                <div className="prose prose-invert prose-p:text-lg prose-p:font-medium prose-p:text-slate-200 max-w-none">
                  <ReactMarkdown>{ctaSection.split('\n\n[')[0]}</ReactMarkdown>
                </div>
                {ctaSection.includes('[') && (
                  <a 
                    href={ctaSection.match(/\[(.*?)\]\((.*?)\)/)?.[2] || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 px-10 py-5 bg-brand-yellow text-brand-dark rounded-2xl font-bold hover:bg-yellow-400 transition-all shadow-2xl hover:scale-105 active:scale-95"
                  >
                    {ctaSection.match(/\[(.*?)\]\((.*?)\)/)?.[1] || 'Get Started'}
                    <ArrowRight className="w-5 h-5" />
                  </a>
                )}
              </div>
            </section>
          )}
        </article>

        {/* Subscription Section */}
        <section className="mt-32 pt-20 border-t border-white/5 text-center space-y-10">
          <div className="space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold">Want more insights like this?</h2>
            <p className="text-slate-500 text-lg">Subscribe to get weekly insurance wisdom delivered to your inbox.</p>
          </div>

          <div className="max-w-lg mx-auto p-2 bg-brand-gray rounded-2xl border border-white/10 shadow-2xl">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <input 
                required
                type="email" 
                placeholder="Enter your email adress"
                className="flex-1 px-6 py-4 bg-transparent border-none outline-none text-white placeholder:text-slate-600 font-medium"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              {subStatus === 'success' ? (
                <div className="px-8 py-4 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Subscribed
                </div>
              ) : (
                <button 
                  disabled={subStatus === 'loading'}
                  className="px-8 py-4 bg-brand-yellow text-brand-dark rounded-xl font-bold hover:bg-yellow-400 transition-all disabled:opacity-50"
                >
                  {subStatus === 'loading' ? 'Joining...' : 'Subscribe'}
                </button>
              )}
            </form>
          </div>
          {subStatus === 'error' && <p className="text-rose-500 text-sm font-medium">Something went wrong. Please try again.</p>}
        </section>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 mt-20 text-center">
        <p className="text-xs text-slate-600">© 2026 The Insurance Boss. All rights reserved.</p>
      </footer>
    </div>
  );
}
