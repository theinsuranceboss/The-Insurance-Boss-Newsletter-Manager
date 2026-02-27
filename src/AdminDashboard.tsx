import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Mail, 
  Plus, 
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  ExternalLink,
  LogOut,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Target,
  FileText,
  Lightbulb,
  Link as LinkIcon,
  Code,
  Check,
  Heart
} from 'lucide-react';
import { CATEGORIES, type Subscriber, type Newsletter, type Analytics } from './types';
import { cn } from './lib/utils';
import { format } from 'date-fns';
import { GoogleGenAI } from "@google/genai";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'newsletters' | 'subscribers' | 'analytics'>('newsletters');
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Newsletter Form State
  const [formData, setFormData] = useState({
    title: '',
    category: 'life',
    insight: '',
    bossTip: '',
    ctaText: 'Direct readers to The Insurance Boss for a free policy review',
    ctaLink: 'https://theinsuranceboss.com/policy-review/',
    publishImmediately: true
  });

  useEffect(() => {
    fetchSubscribers();
    fetchNewsletters();
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/admin/analytics');
      const data = await res.json();
      setAnalytics(data);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    }
  };

  const fetchSubscribers = async () => {
    const res = await fetch('/api/admin/subscribers');
    const data = await res.json();
    setSubscribers(data);
  };

  const fetchNewsletters = async () => {
    const res = await fetch('/api/admin/newsletters');
    const data = await res.json();
    setNewsletters(data);
  };

  const handleCreateNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = `
## The Insight
${formData.insight}

## The Boss Tip
${formData.bossTip}

## Call to Action
[${formData.ctaText}](${formData.ctaLink})
    `.trim();

    const res = await fetch('/api/admin/newsletters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        title: formData.title, 
        content, 
        category: formData.category,
        scheduleDate: formData.publishImmediately ? new Date().toISOString() : null
      })
    });

    if (res.ok) {
      setIsCreating(false);
      setFormData({
        title: '',
        category: 'life',
        insight: '',
        bossTip: '',
        ctaText: 'Direct readers to The Insurance Boss for a free policy review',
        ctaLink: 'https://theinsuranceboss.com/policy-review/',
        publishImmediately: true
      });
      fetchNewsletters();
    }
  };

  const generateWithAI = async () => {
    if (!formData.title) {
      alert("Please enter a subject line first so the AI knows what to write about.");
      return;
    }
    
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Write a professional insurance newsletter about: "${formData.title}". 
        Category: ${formData.category}.
        Format the response as JSON with two fields: "insight" (approx 150 words) and "bossTip" (one actionable advice).
        Keep the tone professional yet empathetic.`,
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text || '{}');
      setFormData(prev => ({
        ...prev,
        insight: result.insight || '',
        bossTip: result.bossTip || ''
      }));
    } catch (error) {
      console.error("AI Generation failed:", error);
      alert("AI generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (isCreating) {
    return (
      <div className="min-h-screen bg-brand-dark text-white p-6 md:p-12">
        <div className="max-w-3xl mx-auto space-y-8">
          <button 
            onClick={() => setIsCreating(false)}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>

          <header className="space-y-2">
            <h1 className="text-4xl font-bold">Create Newsletter</h1>
            <p className="text-slate-500">Write your weekly insurance insight</p>
          </header>

          <form onSubmit={handleCreateNewsletter} className="space-y-6">
            {/* Newsletter Mode */}
            <div className="bg-brand-gray p-8 rounded-2xl border border-white/5 space-y-6">
              <div className="flex items-center gap-3 text-brand-yellow">
                <Target className="w-5 h-5" />
                <h3 className="font-bold">Newsletter Mode</h3>
              </div>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, category: 'life'})}
                  className={cn(
                    "flex-1 py-4 rounded-xl font-bold transition-all",
                    formData.category === 'life' ? "bg-brand-yellow text-brand-dark" : "bg-white/5 text-slate-400 hover:bg-white/10"
                  )}
                >
                  Life Insurance
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, category: 'business'})}
                  className={cn(
                    "flex-1 py-4 rounded-xl font-bold transition-all",
                    formData.category === 'business' ? "bg-brand-yellow text-brand-dark" : "bg-white/5 text-slate-400 hover:bg-white/10"
                  )}
                >
                  Commercial
                </button>
              </div>
              <p className="text-xs text-slate-500">
                Focus: {formData.category === 'life' ? 'Family protection, Final Expense, and peace of mind.' : 'Risk mitigation, business liability, and cost optimization.'}
              </p>
            </div>

            {/* Subject Line */}
            <div className="bg-brand-gray p-8 rounded-2xl border border-white/5 space-y-4">
              <div className="flex items-center gap-3 text-brand-yellow">
                <FileText className="w-5 h-5" />
                <h3 className="font-bold">Subject Line</h3>
              </div>
              <p className="text-xs text-slate-500">Curiosity-driven headline (e.g., "The truth about your family's safety net")</p>
              <input 
                required
                type="text"
                placeholder="Enter a curiosity-driven subject line..."
                className="w-full px-5 py-4 bg-brand-dark border border-white/10 rounded-xl focus:border-brand-yellow outline-none transition-all"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
            </div>

            {/* The Insight */}
            <div className="bg-brand-gray p-8 rounded-2xl border border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-brand-yellow">
                  <Lightbulb className="w-5 h-5" />
                  <h3 className="font-bold">The Insight</h3>
                </div>
                <button 
                  type="button"
                  onClick={generateWithAI}
                  disabled={isGenerating}
                  className="flex items-center gap-2 text-xs font-bold text-brand-yellow hover:text-yellow-400 transition-colors disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  {isGenerating ? 'Generating...' : 'Generate with AI'}
                </button>
              </div>
              <p className="text-xs text-slate-500">~150 words on why {formData.category} insurance is an act of love, not just a policy.</p>
              <textarea 
                required
                rows={8}
                placeholder="Write your expert insight here..."
                className="w-full px-5 py-4 bg-brand-dark border border-white/10 rounded-xl focus:border-brand-yellow outline-none transition-all resize-none"
                value={formData.insight}
                onChange={e => setFormData({...formData, insight: e.target.value})}
              />
              <p className="text-xs text-slate-500">{formData.insight.split(/\s+/).filter(Boolean).length} words (target: ~150)</p>
            </div>

            {/* The Boss Tip */}
            <div className="bg-brand-gray p-8 rounded-2xl border border-white/5 space-y-4">
              <div className="flex items-center gap-3 text-brand-yellow">
                <Target className="w-5 h-5" />
                <h3 className="font-bold">The Boss Tip</h3>
              </div>
              <p className="text-xs text-slate-500">One actionable advice on beneficiaries, coverage calculation, etc.</p>
              <textarea 
                required
                rows={3}
                placeholder="Enter your Boss Tip..."
                className="w-full px-5 py-4 bg-brand-dark border border-white/10 rounded-xl focus:border-brand-yellow outline-none transition-all resize-none"
                value={formData.bossTip}
                onChange={e => setFormData({...formData, bossTip: e.target.value})}
              />
            </div>

            {/* Call to Action */}
            <div className="bg-brand-gray p-8 rounded-2xl border border-white/5 space-y-4">
              <div className="flex items-center gap-3 text-brand-yellow">
                <LinkIcon className="w-5 h-5" />
                <h3 className="font-bold">Call to Action</h3>
              </div>
              <p className="text-xs text-slate-500">Direct readers to The Insurance Boss for a free policy review</p>
              <input 
                required
                type="text"
                placeholder="Write your call to action..."
                className="w-full px-5 py-4 bg-brand-dark border border-white/10 rounded-xl focus:border-brand-yellow outline-none transition-all mb-2"
                value={formData.ctaText}
                onChange={e => setFormData({...formData, ctaText: e.target.value})}
              />
              <input 
                required
                type="url"
                placeholder="https://theinsuranceboss.com/policy-review/"
                className="w-full px-5 py-4 bg-brand-dark border border-white/10 rounded-xl focus:border-brand-yellow outline-none transition-all"
                value={formData.ctaLink}
                onChange={e => setFormData({...formData, ctaLink: e.target.value})}
              />
            </div>

            {/* Generate HTML Widget */}
            <button 
              type="button"
              className="w-full bg-brand-gray p-6 rounded-2xl border border-white/5 flex items-center gap-3 text-brand-yellow font-bold hover:bg-white/5 transition-colors"
            >
              <Code className="w-5 h-5" />
              Generate HTML Widget
            </button>

            {/* Publish immediately */}
            <div className="flex items-center justify-between pt-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={cn(
                  "w-6 h-6 rounded border-2 flex items-center justify-center transition-all",
                  formData.publishImmediately ? "bg-brand-yellow border-brand-yellow" : "border-white/20 group-hover:border-white/40"
                )}>
                  {formData.publishImmediately && <Check className="w-4 h-4 text-brand-dark" />}
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={formData.publishImmediately}
                    onChange={e => setFormData({...formData, publishImmediately: e.target.checked})}
                  />
                </div>
                <span className="font-bold">Publish immediately</span>
              </label>
              <button 
                type="submit"
                className="px-10 py-4 bg-brand-yellow text-brand-dark rounded-xl font-bold hover:bg-yellow-400 transition-all shadow-xl flex items-center gap-2"
              >
                <Mail className="w-5 h-5" />
                Save Newsletter
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark text-white">
      {/* Top Navigation */}
      <nav className="p-6 flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto gap-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-brand-yellow rounded-lg">
              <ShieldCheck className="w-5 h-5 text-brand-dark" />
            </div>
            <span className="font-bold text-xl tracking-tight">Admin Dashboard</span>
          </div>
          
          <div className="flex bg-brand-gray p-1 rounded-xl border border-white/5">
            <button 
              onClick={() => setActiveTab('newsletters')}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all",
                activeTab === 'newsletters' ? "bg-brand-yellow text-brand-dark" : "text-slate-400 hover:text-white"
              )}
            >
              <Mail className="w-4 h-4" />
              Newsletters
            </button>
            <button 
              onClick={() => setActiveTab('subscribers')}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all",
                activeTab === 'subscribers' ? "bg-brand-yellow text-brand-dark" : "text-slate-400 hover:text-white"
              )}
            >
              <Users className="w-4 h-4" />
              Subscribers
            </button>
            <button 
              onClick={() => setActiveTab('analytics')}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all",
                activeTab === 'analytics' ? "bg-brand-yellow text-brand-dark" : "text-slate-400 hover:text-white"
              )}
            >
              <Target className="w-4 h-4" />
              Analytics
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <a 
            href="/" 
            target="_blank" 
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-bold"
          >
            <ExternalLink className="w-4 h-4" />
            View Site
          </a>
          <button 
            onClick={() => {
              localStorage.removeItem('admin-token');
              window.location.href = '/login';
            }}
            className="flex items-center gap-2 bg-brand-gray border border-white/10 px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-white/5 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {activeTab === 'newsletters' ? (
          <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold mb-2">Newsletters</h1>
                <p className="text-slate-500">Manage your weekly insurance insights</p>
              </div>
              <button 
                onClick={() => setIsCreating(true)}
                className="flex items-center gap-2 bg-brand-yellow text-brand-dark px-8 py-4 rounded-xl font-bold hover:bg-yellow-400 transition-all shadow-xl"
              >
                <Plus className="w-5 h-5" />
                New Newsletter
              </button>
            </header>

            <div className="bg-brand-gray rounded-3xl border border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-500 text-xs font-bold uppercase tracking-widest">
                      <th className="px-8 py-6">Subject Line</th>
                      <th className="px-8 py-6">Mode</th>
                      <th className="px-8 py-6">Status</th>
                      <th className="px-8 py-6">Date</th>
                      <th className="px-8 py-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {newsletters.map(nl => (
                      <tr key={nl.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="px-8 py-6 font-bold text-slate-200">{nl.title}</td>
                        <td className="px-8 py-6">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/10 text-rose-500 text-[10px] font-bold uppercase tracking-widest border border-rose-500/20">
                            <Heart className="w-3 h-3" />
                            {nl.category}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="inline-flex items-center gap-1.5 text-emerald-500 text-xs font-bold">
                            <Eye className="w-4 h-4" />
                            Published
                          </span>
                        </td>
                        <td className="px-8 py-6 text-slate-500 text-sm">
                          {format(new Date(nl.created_at), 'MMM d, yyyy')}
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center justify-end gap-3">
                            <button className="p-2 text-slate-500 hover:text-white transition-colors">
                              <Code className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-slate-500 hover:text-white transition-colors">
                              <EyeOff className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-slate-500 hover:text-white transition-colors">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-slate-500 hover:text-rose-500 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {newsletters.length === 0 && (
                  <div className="p-20 text-center text-slate-500 italic">
                    No newsletters found. Create your first one!
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeTab === 'subscribers' ? (
          <div className="space-y-8">
            <header>
              <h1 className="text-4xl font-bold mb-2">Subscribers</h1>
              <p className="text-slate-500">Manage your newsletter audience</p>
            </header>

            <div className="bg-brand-gray rounded-3xl border border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-500 text-xs font-bold uppercase tracking-widest">
                      <th className="px-8 py-6">Email Address</th>
                      <th className="px-8 py-6">Signup Date</th>
                      <th className="px-8 py-6">Categories</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {subscribers.map((sub, i) => (
                      <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-8 py-6 font-bold text-slate-200">{sub.email}</td>
                        <td className="px-8 py-6 text-slate-500 text-sm">
                          {format(new Date(sub.signup_date), 'MMM d, yyyy')}
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-wrap gap-2">
                            {sub.categories.split(',').map(cat => (
                              <span key={cat} className="px-2 py-0.5 bg-white/5 text-slate-400 rounded text-[10px] font-bold uppercase tracking-widest border border-white/5">
                                {cat}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <header>
              <h1 className="text-4xl font-bold mb-2">Analytics</h1>
              <p className="text-slate-500">Performance and growth metrics</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-brand-gray p-8 rounded-3xl border border-white/5 space-y-2">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Total Subscribers</p>
                <p className="text-4xl font-bold text-brand-yellow">{analytics?.totalSubscribers || 0}</p>
              </div>
              <div className="bg-brand-gray p-8 rounded-3xl border border-white/5 space-y-2">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Recent Signups (30d)</p>
                <p className="text-4xl font-bold text-brand-yellow">{analytics?.recentSignups || 0}</p>
              </div>
              <div className="bg-brand-gray p-8 rounded-3xl border border-white/5 space-y-2">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Active Newsletters</p>
                <p className="text-4xl font-bold text-brand-yellow">{newsletters.length}</p>
              </div>
            </div>

            <div className="bg-brand-gray rounded-3xl border border-white/5 p-8">
              <h3 className="text-xl font-bold mb-6">Subscriber Distribution</h3>
              <div className="space-y-4">
                {analytics?.categoryStats.map(stat => (
                  <div key={stat.category} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize font-medium">{stat.category} Insurance</span>
                      <span className="text-slate-400">{stat.count} subscribers</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-brand-yellow transition-all duration-1000" 
                        style={{ width: `${(stat.count / (analytics.totalSubscribers || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
