import React, { useState, useEffect } from 'react';
import { ShieldCheck, Home, Archive, LogIn, ArrowRight, Heart } from 'lucide-react';
import { type Newsletter } from './types';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

export default function ArchivePage() {
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);

  useEffect(() => {
    fetch('/api/newsletters')
      .then(res => res.json())
      .then(data => setNewsletters(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="min-h-screen bg-brand-dark text-white">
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
            <span>Home</span>
          </Link>
          <Link to="/archive" className="flex items-center gap-2 text-white">
            <Archive className="w-4 h-4" />
            <span>Archive</span>
          </Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="mb-16 space-y-4">
          <h1 className="text-4xl font-bold">Newsletter <span className="text-brand-yellow">Archive</span></h1>
          <p className="text-slate-400">Browse all our past insights and expert guidance.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {newsletters.map(nl => (
            <Link key={nl.id} to={`/newsletter/${nl.id}`} className="bg-brand-gray rounded-3xl border border-white/5 overflow-hidden hover:border-brand-yellow/20 transition-all group">
              <div className="p-8 space-y-4">
                <div className="flex items-center gap-2 text-brand-yellow text-[10px] font-bold uppercase tracking-widest">
                  <Heart className="w-3 h-3" />
                  {nl.category}
                </div>
                <h3 className="text-xl font-bold group-hover:text-brand-yellow transition-colors leading-tight">
                  {nl.title}
                </h3>
                <p className="text-slate-500 text-sm line-clamp-3">
                  {nl.content.replace(/[#*`]/g, '').substring(0, 150)}...
                </p>
                <div className="pt-4 flex justify-between items-center border-t border-white/5">
                  <span className="text-slate-600 text-xs font-medium">
                    {format(new Date(nl.created_at), 'MMM d, yyyy')}
                  </span>
                  <span className="text-brand-yellow text-xs font-bold flex items-center gap-1">
                    Read more <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
