import React, { useState } from 'react';
import axios from 'axios';
import { FaSearch, FaVolumeUp, FaExternalLinkAlt, FaBookOpen, FaShareAlt, FaCheck, FaQuoteLeft, FaInfoCircle } from 'react-icons/fa';

// --- Interfaces ---
interface Definition { definition: string; example?: string; synonyms?: string[]; }
interface Meaning { partOfSpeech: string; definitions: Definition[]; }
interface Phonetic { text?: string; audio?: string; }
interface WordData { word: string; phonetics: Phonetic[]; meanings: Meaning[]; sourceUrls?: string[]; }

const App: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [wordData, setWordData] = useState<WordData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!searchTerm.trim()) return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.get<WordData[]>(`https://api.dictionaryapi.dev/api/v2/entries/en/${searchTerm.toLowerCase().trim()}`);
      setWordData(response.data[0]);
    } catch (err) {
      setError("Term not found. Please verify spelling.");
      setWordData(null);
    } finally {
      setLoading(false);
    }
  };

  const playAudio = (audioUrl: string) => { if (audioUrl) new Audio(audioUrl).play(); };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const phonetic = wordData?.phonetics.find(p => p.audio && p.text) || wordData?.phonetics.find(p => p.audio) || wordData?.phonetics[0];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-700">
      
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg"><FaBookOpen className="text-white text-sm" /></div>
            <h1 className="font-bold text-lg tracking-tight">WordWise</h1>
          </div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Designed by Mandhoj Theeng</div>
        </div>
      </nav>

      <main className="flex-grow max-w-4xl mx-auto px-6 py-12 w-full">
        
        {/* Search Experience */}
        <section className="mb-16 text-center">
          <h2 className="text-sm font-bold text-blue-600 uppercase tracking-[0.3em] mb-6">Language Intelligence</h2>
          <form onSubmit={handleSearch} className="relative group max-w-2xl mx-auto">
            <div className="flex items-center bg-white border border-slate-200 p-2 rounded-2xl shadow-sm focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50 transition-all">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Ex: Epiphany, Resilience, Serendipity..."
                className="flex-grow bg-transparent pl-4 pr-2 py-3 text-lg outline-none placeholder:text-slate-300 font-light"
              />
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2">
                {loading ? 'Analyzing...' : <><FaSearch className="text-xs" /> Search</>}
              </button>
            </div>
          </form>
        </section>

        {error && <div className="bg-white border border-red-100 text-red-600 p-4 rounded-xl text-center mb-10 text-sm font-medium">{error}</div>}

        {/* Results Area */}
        {wordData && !loading && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Quick Anatomy Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-200 pb-8 mb-12 gap-6">
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <h3 className="text-5xl md:text-6xl font-bold text-slate-900 tracking-tighter">{wordData.word}</h3>
                  <button onClick={copyLink} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-400">
                    {copied ? <FaCheck className="text-green-500 text-sm" /> : <FaShareAlt className="text-sm" />}
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xl font-medium text-blue-600 font-mono tracking-wide">{phonetic?.text}</span>
                  {phonetic?.audio && (
                    <button onClick={() => playAudio(phonetic.audio!)} className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                      <FaVolumeUp className="text-sm" />
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-400 shadow-sm">
                  {wordData.meanings.length} Categories Found
                </div>
              </div>
            </div>

            {/* Meanings Stack */}
            <div className="space-y-16">
              {wordData.meanings.map((meaning, index) => (
                <section key={index} className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="md:col-span-1">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-600 border-l-2 border-blue-600 pl-4 py-1">
                      {meaning.partOfSpeech}
                    </h4>
                  </div>
                  
                  <div className="md:col-span-3 space-y-10">
                    {meaning.definitions.map((def, idx) => (
                      <div key={idx} className="group">
                        <p className="text-xl text-slate-700 leading-relaxed font-light mb-4 group-hover:text-slate-900 transition-colors">
                          {def.definition}
                        </p>
                        {def.example && (
                          <div className="flex gap-4 text-slate-500 italic bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                            <FaQuoteLeft className="text-blue-100 text-xs shrink-0 mt-1" />
                            <p className="text-[15px]">{def.example}</p>
                          </div>
                        )}
                        {def.synonyms && def.synonyms.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {def.synonyms.slice(0, 5).map((s, i) => (
                              <span key={i} className="px-2.5 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold rounded uppercase tracking-wider">{s}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}

        {!wordData && !loading && (
          <div className="text-center py-32 border-2 border-dashed border-slate-200 rounded-[2rem]">
            <FaInfoCircle className="mx-auto text-slate-200 text-3xl mb-4" />
            <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px]">Dictionary is ready for inquiry</p>
          </div>
        )}
      </main>

      {/* Professional Minimalist Footer */}
      <footer className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
          
          <div className="md:col-span-2">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-6 underline decoration-blue-100 underline-offset-8">Lead Developer</p>
            <h5 className="text-3xl font-bold text-slate-900 tracking-tighter mb-2">Mandhoj Theeng</h5>
            <p className="text-slate-500 font-medium max-w-sm leading-relaxed">
              Providing precision language tools through clean engineering and user-centric design principles.
            </p>
          </div>

          <div className="space-y-8">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Verification</p>
              <a href={wordData?.sourceUrls?.[0] || "#"} className="text-sm font-bold text-slate-800 hover:text-blue-600 transition-colors flex items-center gap-2">
                Lexical Source <FaExternalLinkAlt className="text-[10px]" />
              </a>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Availability</p>
              <p className="text-[11px] font-bold text-slate-500 tracking-widest uppercase">Global / English (US)</p>
            </div>
          </div>

          <div className="md:col-span-3 pt-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400">
            <p className="text-[10px] font-bold uppercase tracking-widest">&copy; {new Date().getFullYear()} WordWise Lexicon</p>
            <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest">
              <span className="hover:text-blue-600 cursor-pointer">Security</span>
              <span className="hover:text-blue-600 cursor-pointer">Privacy</span>
              <span className="hover:text-blue-600 cursor-pointer">Terms</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;