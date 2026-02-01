import React, { useEffect, useState } from 'react';
import { SavedRecord, AnalysisResult } from '../types';
import { StorageService } from '../services/storage';
import { Play, Pause, Trash2, Calendar, Clock, ChevronDown, ChevronUp, Mic, Download } from 'lucide-react';
import { ResultCard } from './ResultCard';

interface HistoryViewProps {
  username: string;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ username }) => {
  const [records, setRecords] = useState<SavedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    loadRecords();
  }, [username]);

  const loadRecords = async () => {
    try {
      const data = await StorageService.getUserRecords(username);
      setRecords(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this recording?')) {
      await StorageService.deleteRecord(id);
      loadRecords();
    }
  };

  const handlePlay = (record: SavedRecord) => {
    if (playingId === record.id) {
      audioRef.current?.pause();
      setPlayingId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const url = URL.createObjectURL(record.blob);
      audioRef.current = new Audio(url);
      audioRef.current.onended = () => setPlayingId(null);
      audioRef.current.play();
      setPlayingId(record.id!);
    }
  };

  const downloadAudio = (record: SavedRecord) => {
      const url = URL.createObjectURL(record.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = record.fileName;
      a.click();
  };

  if (loading) return <div className="text-center py-12 text-gray-500">Loading library...</div>;

  if (records.length === 0) {
    return (
      <div className="text-center py-20 border border-dashed border-gray-800 rounded-2xl bg-gray-900/30">
        <Mic className="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl font-medium text-white mb-2">No Recordings Yet</h3>
        <p className="text-gray-400">Analyze audio files to automatically save them here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white mb-6">Saved Analysis Library</h2>
      {records.map((record) => (
        <div key={record.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden transition-all hover:border-gray-700">
          <div className="p-4 flex items-center gap-4">
            
            <button
              onClick={() => handlePlay(record)}
              className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-primary-400 hover:bg-primary-900/30 hover:text-primary-300 transition-colors shrink-0"
            >
              {playingId === record.id ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
            </button>

            <div className="flex-1 min-w-0">
              <h3 className="text-white font-medium truncate">{record.fileName}</h3>
              <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {Math.round(record.duration)}s
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {new Date(record.timestamp).toLocaleDateString()}
                </span>
                <span className="bg-gray-800 px-2 py-0.5 rounded text-gray-300 border border-gray-700">
                  {record.language}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
               <div className={`px-3 py-1 rounded-full text-xs font-bold border ${record.result.isHuman ? 'bg-emerald-900/30 text-emerald-400 border-emerald-900' : 'bg-red-900/30 text-red-400 border-red-900'}`}>
                  {record.result.isHuman ? 'HUMAN' : 'AI'}
               </div>
            </div>

            <div className="flex items-center gap-1 border-l border-gray-800 pl-4 ml-2">
               <button 
                onClick={() => downloadAudio(record)}
                className="p-2 text-gray-400 hover:text-white transition-colors"
                title="Download Audio"
               >
                 <Download className="w-4 h-4" />
               </button>
              <button 
                onClick={() => handleDelete(record.id!)}
                className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                title="Delete Record"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setExpandedId(expandedId === record.id ? null : record.id!)}
                className="p-2 text-gray-400 hover:text-primary-400 transition-colors"
              >
                {expandedId === record.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {expandedId === record.id && (
            <div className="border-t border-gray-800 p-6 bg-gray-950/30">
              <ResultCard result={record.result} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
