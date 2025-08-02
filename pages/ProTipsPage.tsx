
import React, { useState, useCallback, useEffect } from 'react';
import { getSocialMediaTips, generateContentIdeas } from './services/geminiService';
import { ProTip, ContentIdea, SocialPlatform } from '../contexts/types';
import { SocialPlatformIcon } from '../components/icons/IconMap';
import { ProTipsIcon, MagicIcon } from '../components/icons/GenericIcons';
import { SOCIAL_PLATFORMS } from '../constants';

const DifficultyBadge: React.FC<{ difficulty: ProTip['difficulty'] }> = ({ difficulty }) => {
    const colors = {
        'Pemula': 'bg-green-500/20 text-green-300',
        'Menengah': 'bg-yellow-500/20 text-yellow-300',
        'Ahli': 'bg-red-500/20 text-red-300'
    };
    return <span className={`px-2 py-1 text-xs font-bold rounded-full ${colors[difficulty]}`}>{difficulty}</span>;
}

const TipCard: React.FC<{ tip: ProTip }> = ({ tip }) => (
    <div className="bg-dark-card border border-dark-surface rounded-xl p-6 flex flex-col h-full transform hover:-translate-y-1 transition-transform duration-300 shadow-lg">
        <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-dark-surface rounded-lg">
                    <SocialPlatformIcon platform={tip.platform as any} className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-white">Tips {tip.platform}</h3>
            </div>
            <DifficultyBadge difficulty={tip.difficulty} />
        </div>
        <p className="text-gray-300 font-semibold mb-4 flex-grow">{tip.tip}</p>
        
        <div className="space-y-3 border-t border-dark-surface pt-4">
            {tip.steps.map((step, index) => (
                <div key={index} className="text-sm">
                    <p className="font-bold text-gray-200">{index + 1}. {step.title}</p>
                    <p className="text-gray-400 pl-4">{step.description}</p>
                </div>
            ))}
        </div>
    </div>
);

const ContentIdeaCard: React.FC<{ idea: ContentIdea }> = ({ idea }) => (
    <div className="bg-dark-surface border border-dark-surface/50 rounded-xl p-5 transform hover:border-brand-primary/50 transition-all duration-300 shadow-lg flex flex-col h-full">
      <h4 className="text-lg font-bold text-white mb-2">{idea.title}</h4>
      <p className="text-gray-400 text-sm mb-4 flex-grow">{idea.description}</p>
      {idea.hashtags && idea.hashtags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {idea.hashtags.map((tag, i) => (
            <span key={i} className="px-2 py-1 text-xs font-medium text-brand-secondary bg-brand-primary/20 rounded-full">{tag}</span>
          ))}
        </div>
      )}
    </div>
);

const SkeletonCard: React.FC = () => (
    <div className="bg-dark-card border border-dark-surface rounded-xl p-6 animate-pulse">
        <div className="flex justify-between items-center mb-4">
           <div className="h-8 bg-dark-surface rounded w-1/2"></div>
           <div className="h-6 bg-dark-surface rounded-full w-1/4"></div>
        </div>
        <div className="h-5 bg-dark-surface rounded w-full mb-4"></div>
        <div className="h-4 bg-dark-surface rounded w-5/6 mb-2"></div>
        <div className="h-4 bg-dark-surface rounded w-full"></div>
    </div>
);

const AIStudioPage: React.FC = () => {
    const [tips, setTips] = useState<ProTip[]>([]);
    const [tipsLoading, setTipsLoading] = useState(false);
    const [tipsError, setTipsError] = useState<string | null>(null);
    
    const [contentIdeas, setContentIdeas] = useState<ContentIdea[]>([]);
    const [ideasLoading, setIdeasLoading] = useState(false);
    const [ideasError, setIdeasError] = useState<string | null>(null);
    const [topic, setTopic] = useState('');
    const [platform, setPlatform] = useState<SocialPlatform>(SocialPlatform.Instagram);
    const [contentType, setContentType] = useState('Reels');

    const fetchStrategies = useCallback(async () => {
        setTipsLoading(true);
        setTipsError(null);
        try {
            const fetchedTips = await getSocialMediaTips();
            setTips(fetchedTips);
        } catch (err) {
            setTipsError('Gagal mengambil strategi. Silakan coba lagi nanti.');
        } finally {
            setTipsLoading(false);
        }
    }, []);
    
    const fetchIdeas = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!topic.trim()) {
            setIdeasError("Harap masukkan topik untuk memulai.");
            return;
        }
        setIdeasLoading(true);
        setIdeasError(null);
        setContentIdeas([]);
        try {
            const fetchedIdeas = await generateContentIdeas(platform, topic, contentType);
            setContentIdeas(fetchedIdeas);
        } catch (err) {
            setIdeasError('Gagal menghasilkan ide. Silakan coba lagi.');
        } finally {
            setIdeasLoading(false);
        }
    };

    useEffect(() => {
        fetchStrategies();
    }, [fetchStrategies]);

    return (
        <div className="space-y-12">
            <div className="text-center">
                <div className="inline-block p-4 bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full mb-4">
                    <ProTipsIcon className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-4xl font-extrabold text-white">Pusat AI Raxnet</h1>
                <p className="text-gray-400 mt-2 max-w-3xl mx-auto">Tingkatkan pertumbuhan media sosial Anda ke level berikutnya dengan alat dan strategi canggih yang didukung AI.</p>
            </div>
            
            {/* AI Content Idea Generator */}
            <div className="bg-dark-card p-8 rounded-2xl shadow-lg border border-dark-surface">
                <div className="flex items-center gap-4 mb-6">
                    <MagicIcon className="w-8 h-8 text-brand-primary" />
                    <div>
                        <h2 className="text-2xl font-bold text-white">Generator Ide Konten</h2>
                        <p className="text-gray-400">Kehabisan ide? Biarkan AI kami yang bekerja untuk Anda.</p>
                    </div>
                </div>

                <form onSubmit={fetchIdeas} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-6">
                    <div className="md:col-span-1">
                        <label htmlFor="topic" className="block text-sm font-medium text-gray-300 mb-2">Topik / Niche</label>
                        <input type="text" id="topic" value={topic} onChange={e => setTopic(e.target.value)} placeholder="cth: Resep masakan sehat" className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary" />
                    </div>
                    <div className="md:col-span-1 grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="platform" className="block text-sm font-medium text-gray-300 mb-2">Platform</label>
                            <select id="platform" value={platform} onChange={e => setPlatform(e.target.value as SocialPlatform)} className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary">
                                {SOCIAL_PLATFORMS.map((p: SocialPlatform) => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                         <div>
                            <label htmlFor="contentType" className="block text-sm font-medium text-gray-300 mb-2">Jenis Konten</label>
                            <input type="text" id="contentType" value={contentType} onChange={e => setContentType(e.target.value)} placeholder="cth: Reels, Video, Post" className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary" />
                        </div>
                    </div>
                    <div className="md:col-span-1">
                        <button type="submit" disabled={ideasLoading} className="w-full py-3 px-4 font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-wait">
                            {ideasLoading ? 'Memproses...' : 'Hasilkan Ide'}
                        </button>
                    </div>
                </form>

                {ideasError && <div className="text-center p-3 bg-red-500/20 text-red-300 rounded-md animate-fade-in">{ideasError}</div>}
                
                {ideasLoading && (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                )}
                
                {!ideasLoading && contentIdeas.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                        {contentIdeas.map((idea, index) => <ContentIdeaCard key={index} idea={idea} />)}
                    </div>
                )}
            </div>

            {/* AI Growth Strategies */}
            <div>
                 <div className="flex justify-between items-center mb-6">
                     <div>
                        <h2 className="text-2xl font-bold text-white">Strategi Pertumbuhan dari AI</h2>
                        <p className="text-gray-400">Strategi teruji untuk mempercepat pertumbuhan akun Anda.</p>
                     </div>
                    <button onClick={fetchStrategies} disabled={tipsLoading} className="px-6 py-2 font-semibold text-white bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-opacity disabled:opacity-50">
                        {tipsLoading ? 'Memuat...' : 'Segarkan Strategi'}
                    </button>
                </div>
                {tipsError && <div className="text-center p-4 bg-red-500/20 text-red-300 rounded-md">{tipsError}</div>}
                
                {tipsLoading && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                )}

                {!tipsLoading && !tipsError && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                        {tips.map((tip, index) => <TipCard key={index} tip={tip} />)}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AIStudioPage;