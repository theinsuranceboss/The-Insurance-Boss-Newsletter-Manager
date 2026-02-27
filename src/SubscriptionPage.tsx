import React, { useState, useEffect } from 'react';
import { ShieldCheck, Mail, CheckCircle2, ArrowRight, Shield, Heart, TrendingUp, Home, Archive, LogIn, Calendar } from 'lucide-react';
import { type Newsletter } from './types';
import { cn } from './lib/utils';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

export default function SubscriptionPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [latestNewsletters, setLatestNewsletters] = useState<Newsletter[]>([]);

  useEffect(() => {
    fetch('/api/newsletters/latest')
      .then(res => res.json())
      .then(data => setLatestNewsletters(data))
      .catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, categories: ['life', 'auto', 'health', 'home', 'business'] })
      });
      
      if (res.ok) {
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark text-white selection:bg-brand-yellow/30">
      {/* Navigation */}
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-brand-yellow rounded-lg">
            <ShieldCheck className="w-5 h-5 text-brand-dark" />
          </div>
          <span className="font-bold text-xl tracking-tight">The Insurance Boss</span>
        </div>
        <div className="flex items-center gap-4 md:gap-8 text-sm font-medium">
          <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          <Link to="/archive" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <Archive className="w-4 h-4" />
            <span className="hidden sm:inline">Archive</span>
          </Link>
          <Link to="/admin" className="flex items-center gap-2 bg-brand-yellow text-brand-dark px-4 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-all">
            <LogIn className="w-4 h-4" />
            <span>Admin</span>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs font-medium text-slate-400"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-brand-yellow" />
          Weekly Insurance Insights
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]"
        >
          Your Weekly Edge in <br />
          <span className="text-brand-yellow">Insurance</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed"
        >
          Expert insights on life insurance and commercial coverage. Join thousands who trust The Insurance Boss for professional, empathetic guidance.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="max-w-lg mx-auto p-2 bg-brand-gray rounded-2xl border border-white/10 shadow-2xl"
        >
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
            <input 
              required
              type="email" 
              placeholder="Enter your email adress"
              className="flex-1 px-6 py-4 bg-transparent border-none outline-none text-white placeholder:text-slate-600 font-medium"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            {status === 'success' ? (
              <div className="px-8 py-4 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Subscribed
              </div>
            ) : (
              <button 
                disabled={status === 'loading'}
                className="px-8 py-4 bg-brand-yellow text-brand-dark rounded-xl font-bold hover:bg-yellow-400 transition-all disabled:opacity-50"
              >
                {status === 'loading' ? 'Joining...' : 'Subscribe'}
              </button>
            )}
          </form>
        </motion.div>
      </section>

      {/* Why Subscribe Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-white/5">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold">Why Subscribe to <span className="text-brand-yellow">The Insurance Boss Newsletter?</span></h2>
          <p className="text-slate-400 max-w-2xl mx-auto">Every week, we deliver actionable insurance strategies, industry insights, and boss-level tips to help you protect your family and grow your business smarter.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-brand-gray p-10 rounded-3xl border border-white/5 text-center space-y-6 hover:border-brand-yellow/20 transition-all group">
            <div className="w-16 h-16 bg-brand-yellow/10 rounded-2xl flex items-center justify-center mx-auto text-brand-yellow group-hover:scale-110 transition-transform">
              <Heart className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold">Life Insurance</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Family protection, Final Expense planning, and peace of mind for your loved ones.</p>
          </div>

          <div className="bg-brand-gray p-10 rounded-3xl border border-white/5 text-center space-y-6 hover:border-brand-yellow/20 transition-all group">
            <div className="w-16 h-16 bg-brand-yellow/10 rounded-2xl flex items-center justify-center mx-auto text-brand-yellow group-hover:scale-110 transition-transform">
              <Shield className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold">Commercial Coverage</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Risk mitigation, business liability, and cost optimization for smart entrepreneurs.</p>
          </div>

          <div className="bg-brand-gray p-10 rounded-3xl border border-white/5 text-center space-y-6 hover:border-brand-yellow/20 transition-all group">
            <div className="w-16 h-16 bg-brand-yellow/10 rounded-2xl flex items-center justify-center mx-auto text-brand-yellow group-hover:scale-110 transition-transform">
              <TrendingUp className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold">Boss Tips</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Actionable advice you can use immediately to make smarter insurance decisions.</p>
          </div>
        </div>
      </section>

      {/* Latest Newsletters Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-white/5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Featured <span className="text-brand-yellow">Insights</span></h2>
            <p className="text-slate-500 max-w-md">Our most recent expert analysis and industry updates, delivered straight to your inbox.</p>
          </div>
          <Link to="/archive" className="text-brand-yellow font-bold text-sm hover:underline flex items-center gap-2 bg-brand-yellow/5 px-4 py-2 rounded-full border border-brand-yellow/10">
            Browse Full Archive <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {latestNewsletters.map((nl, idx) => (
            <motion.div
              key={nl.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
            >
              <Link to={`/newsletter/${nl.id}`} className="block group h-full">
                <div className="bg-brand-gray rounded-[2rem] border border-white/5 overflow-hidden hover:border-brand-yellow/30 transition-all duration-500 h-full flex flex-col">
                  <div className="p-10 flex-1 space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-brand-yellow text-[10px] font-bold uppercase tracking-[0.2em]">
                        <Heart className="w-3.5 h-3.5" />
                        {nl.category} Insurance
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-bold group-hover:text-brand-yellow transition-colors leading-tight">
                      {nl.title}
                    </h3>
                    
                    <p className="text-slate-500 text-sm leading-relaxed line-clamp-3">
                      {nl.content.replace(/[#*`]/g, '').substring(0, 180)}...
                    </p>
                  </div>
                  
                  <div className="px-10 py-8 flex justify-between items-center group-hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(new Date(nl.created_at), 'MMM d, yyyy')}
                    </div>
                    <span className="text-brand-yellow text-sm font-bold flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                      Read more <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
          {latestNewsletters.length === 0 && (
            <div className="col-span-3 py-32 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
              <Mail className="w-12 h-12 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-500 font-medium italic">Our experts are crafting the next insight. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 mt-12 text-center space-y-6">
        <div className="flex items-center justify-center gap-2 opacity-30 grayscale">
          <ShieldCheck className="w-5 h-5" />
          <span className="font-bold text-lg tracking-tight">The Insurance Boss</span>
        </div>
        <p className="text-xs text-slate-600">© 2026 The Insurance Boss. All rights reserved.</p>
      </footer>
    </div>
  );
}
