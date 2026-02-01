import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { AudioRecorder } from './components/AudioRecorder';
import { FileUploader } from './components/FileUploader';
import { LanguageSelector } from './components/LanguageSelector';
import { ResultCard } from './components/ResultCard';
import { HistoryView } from './components/HistoryView';
import { AudioState, AnalysisResult, Language, SavedRecord } from './types';
import { analyzeAudio } from './services/gemini';
import { StorageService } from './services/storage';
import { Play, Pause, Trash2, ArrowRight, Loader2, RefreshCcw, Save } from 'lucide-react';

const DEFAULT_USER = 'guest_user';

const App: React.FC = () => {
  // App State
  const [view, setView] = useState<'analyze' | 'history'>('analyze');

  // Analyzer State
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(Language.ENGLISH);
  const [audioState, setAudioState] = useState<AudioState | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [inputMethod, setInputMethod] = useState<'upload' | 'record'>('upload');
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const handleAudioSet = (audio: AudioState) => {
    setAudioState(audio);
    setResult(null); 
    setHasSaved(false);
  };

  const handleClear = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setAudioState(null);
    setResult(null);
    setIsPlaying(false);
    setHasSaved(false);
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const saveToLibrary = async (analysisResult: AnalysisResult) => {
    if (!audioState?.blob) return;
    
    try {
      const record: Omit<SavedRecord, 'id'> = {
        username: DEFAULT_USER,
        timestamp: Date.now(),
        fileName: audioState.fileName || 'Recording',
        duration: audioState.duration,
        language: selectedLanguage,
        blob: audioState.blob,
        result: analysisResult
      };
      await StorageService.saveRecord(record);
      setHasSaved(true);
    } catch (err) {
      console.error("Failed to auto-save", err);
    }
  };

  const handleAnalysis = async () => {
    if (!audioState?.blob) return;

    setIsAnalyzing(true);
    try {
      const data = await analyzeAudio(audioState.blob, selectedLanguage);
      setResult(data);
      // Auto save on success
      await saveToLibrary(data);
    } catch (error) {
      console.error(error);
      alert("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Setup audio element events
  useEffect(() => {
    if (audioState?.url) {
      audioRef.current = new Audio(audioState.url);
      audioRef.current.onended = () => setIsPlaying(false);
      return () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
      }
    }
  }, [audioState?.url]);

  return (
    <div className="min-h-screen bg-black text-gray-100 font-sans selection:bg-primary-900 selection:text-white">
      <Header currentView={view} onViewChange={setView} />

      <main className="max-w-6xl mx-auto px-6 py-12">
        
        {view === 'history' ? (
          <HistoryView username={DEFAULT_USER} />
        ) : (
          <>
            {/* Intro Text */}
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-500 mb-4">
                Verify Voice Authenticity
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                Detect AI-generated synthetic voices. Analyzed recordings are automatically saved to your library.
              </p>
            </div>

            {/* Input Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              
              {/* Left Column: Configuration */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                   <h3 className="text-lg font-semibold text-white mb-4">Input Settings</h3>
                   
                   <div className="space-y-6">
                     <LanguageSelector 
                       selected={selectedLanguage} 
                       onSelect={setSelectedLanguage} 
                       disabled={isAnalyzing}
                     />

                     <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Input Method</label>
                        <div className="flex bg-gray-950 p-1 rounded-lg border border-gray-800">
                          <button 
                            onClick={() => setInputMethod('upload')}
                            disabled={isAnalyzing}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${inputMethod === 'upload' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
                          >
                            Upload File
                          </button>
                          <button 
                            onClick={() => setInputMethod('record')}
                            disabled={isAnalyzing}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${inputMethod === 'record' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
                          >
                            Record Mic
                          </button>
                        </div>
                     </div>
                   </div>
                </div>
              </div>

              {/* Right Column: Audio Input & Preview */}
              <div className="lg:col-span-2">
                {!audioState ? (
                  <div className="h-full bg-gray-900/30 rounded-2xl border border-gray-800 p-1">
                     {inputMethod === 'upload' ? (
                       <FileUploader onAudioSelected={handleAudioSet} disabled={isAnalyzing} />
                     ) : (
                       <AudioRecorder onAudioCaptured={handleAudioSet} disabled={isAnalyzing} />
                     )}
                  </div>
                ) : (
                  <div className="bg-gray-900 rounded-2xl border border-gray-800 p-8 flex flex-col items-center gap-6 animate-in zoom-in-95 duration-300">
                     <div className="w-16 h-16 rounded-full bg-primary-900/30 flex items-center justify-center relative">
                        <div className="absolute inset-0 rounded-full border border-primary-500/30 animate-[spin_4s_linear_infinite]" />
                        <div className="w-2 h-2 rounded-full bg-primary-500 absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_10px_#0ea5e9]" />
                        {isPlaying ? (
                          <div className="flex gap-1 items-end h-6">
                             <div className="w-1 bg-primary-400 animate-[pulse_0.5s_ease-in-out_infinite] h-4" />
                             <div className="w-1 bg-primary-400 animate-[pulse_0.7s_ease-in-out_infinite_0.1s] h-6" />
                             <div className="w-1 bg-primary-400 animate-[pulse_0.6s_ease-in-out_infinite_0.2s] h-3" />
                          </div>
                        ) : (
                           <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center">
                              <span className="text-white font-bold text-xs">WAV</span>
                           </div>
                        )}
                     </div>

                     <div className="text-center">
                        <h3 className="text-xl font-semibold text-white mb-1 truncate max-w-xs">{audioState.fileName}</h3>
                        <p className="text-sm text-gray-500 font-mono">
                          {Math.floor(audioState.duration)}s • {selectedLanguage}
                        </p>
                     </div>

                     <div className="flex items-center gap-4">
                        <button 
                          onClick={togglePlay}
                          className="p-4 rounded-full bg-white text-black hover:bg-gray-200 transition-colors shadow-lg shadow-white/10"
                        >
                           {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
                        </button>
                        <button 
                          onClick={handleClear}
                          disabled={isAnalyzing}
                          className="p-4 rounded-full bg-gray-800 text-gray-400 hover:bg-red-900/30 hover:text-red-400 transition-colors"
                        >
                           <Trash2 className="w-6 h-6" />
                        </button>
                     </div>

                     {!result && !isAnalyzing && (
                        <button 
                          onClick={handleAnalysis}
                          className="w-full mt-4 py-4 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-bold tracking-wide transition-all shadow-lg shadow-primary-900/40 flex items-center justify-center gap-2 group"
                        >
                           Analyze Audio
                           <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>
                     )}

                     {isAnalyzing && (
                        <div className="w-full mt-4 py-4 bg-gray-800 rounded-xl flex items-center justify-center gap-3">
                           <Loader2 className="w-5 h-5 animate-spin text-primary-400" />
                           <span className="text-gray-300 font-medium animate-pulse">Processing spectrograms...</span>
                        </div>
                     )}
                  </div>
                )}
              </div>
            </div>

            {/* Results Section */}
            {result && (
               <div className="mt-8 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center justify-between mb-6">
                     <div className="flex items-center gap-3">
                        <h3 className="text-xl font-semibold text-white">Analysis Report</h3>
                        {hasSaved && (
                          <span className="text-xs px-2 py-1 bg-emerald-900/30 text-emerald-400 rounded-full border border-emerald-900 flex items-center gap-1">
                            <Save className="w-3 h-3" /> Saved to Library
                          </span>
                        )}
                     </div>
                     <button 
                       onClick={() => {
                         setResult(null);
                         setAudioState(null);
                         setHasSaved(false);
                       }}
                       className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
                     >
                        <RefreshCcw className="w-4 h-4" />
                        New Analysis
                     </button>
                  </div>
                  <ResultCard result={result} />
               </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default App;
