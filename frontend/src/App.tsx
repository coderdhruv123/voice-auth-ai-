import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { AudioRecorder } from './components/AudioRecorder';
import { FileUploader } from './components/FileUploader';
import { LanguageSelector } from './components/LanguageSelector';
import { ResultCard } from './components/ResultCard';
import { HistoryView } from './components/HistoryView';
import { AudioState, AnalysisResult, Language, SavedRecord } from './types';
import { analyzeAudioBackend } from './services/backend';
import { StorageService } from './services/storage';
import { Play, Pause, Trash2, ArrowRight, Loader2, RefreshCcw, Save } from 'lucide-react';

const DEFAULT_USER = 'guest_user';

const App: React.FC = () => {
  const [view, setView] = useState<'analyze' | 'history'>('analyze');
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(Language.ENGLISH);
  const [audioState, setAudioState] = useState<AudioState | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [inputMethod, setInputMethod] = useState<'upload' | 'record'>('upload');
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleAudioSet = (audio: AudioState) => {
    setAudioState(audio);
    setResult(null);
    setHasSaved(false);
  };

  const handleClear = () => {
    audioRef.current?.pause();
    setAudioState(null);
    setResult(null);
    setIsPlaying(false);
    setHasSaved(false);
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    isPlaying ? audioRef.current.pause() : audioRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const saveToLibrary = async (analysisResult: AnalysisResult) => {
    if (!audioState?.blob) return;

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
  };

  const handleAnalysis = async () => {
    if (!audioState?.blob) return;

    setIsAnalyzing(true);

    try {
      const data = await analyzeAudioBackend(audioState.blob);

      const formattedResult: AnalysisResult = {
        isHuman: data?.classification === "Human",
        confidence: typeof data?.confidence === 'number' ? data.confidence : 0,
        reasoning: data?.reasoning ?? "Model based classification result",
        artifacts: Array.isArray(data?.artifacts) ? data.artifacts : [],
        technicalDetails: data?.technicalDetails ?? {}
      };




      setResult(formattedResult);
      await saveToLibrary(formattedResult);
    } catch (err) {
      console.error(err);
      alert('Backend analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (!audioState?.url) return;

    audioRef.current = new Audio(audioState.url);
    audioRef.current.onended = () => setIsPlaying(false);

    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, [audioState?.url]);

  return (
    <div className="min-h-screen bg-black text-gray-100">
      <Header currentView={view} onViewChange={setView} />

      <main className="max-w-6xl mx-auto px-6 py-12">
        {view === 'history' ? (
          <HistoryView username={DEFAULT_USER} />
        ) : (
          <>
            <div className="text-center mb-10">
              <h2 className="text-4xl font-bold text-white">
                Verify Voice Authenticity
              </h2>
            </div>

            <LanguageSelector
              selected={selectedLanguage}
              onSelect={setSelectedLanguage}
              disabled={isAnalyzing}
            />

            {!audioState ? (
              inputMethod === 'upload' ? (
                <FileUploader onAudioSelected={handleAudioSet} disabled={isAnalyzing} />
              ) : (
                <AudioRecorder onAudioCaptured={handleAudioSet} disabled={isAnalyzing} />
              )
            ) : (
              <>
                <button onClick={togglePlay}>
                  {isPlaying ? <Pause /> : <Play />}
                </button>

                {!result && (
                  <button onClick={handleAnalysis}>
                    {isAnalyzing ? <Loader2 className="animate-spin" /> : 'Analyze'}
                  </button>
                )}

                {result && <ResultCard result={result} />}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default App;
