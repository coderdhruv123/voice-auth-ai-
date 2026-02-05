import { analyzeAudioFile } from "../services/api";
import React, { useRef, useState } from 'react';
import { UploadCloud, FileAudio, X } from 'lucide-react';
import { AudioState } from '../types';
import { SUPPORTED_FORMATS, MAX_AUDIO_SIZE_MB } from '../constants';

interface FileUploaderProps {
  onAudioSelected: (audio: AudioState) => void;
  disabled?: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onAudioSelected, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setError(null);

    // Validate type
    if (!SUPPORTED_FORMATS.includes(file.type) && !file.type.startsWith('audio/')) {
      setError('Invalid file format. Please upload MP3, WAV, or M4A.');
      return;
    }

    // Validate size
    if (file.size > MAX_AUDIO_SIZE_MB * 1024 * 1024) {
      setError(`File too large. Maximum size is ${MAX_AUDIO_SIZE_MB}MB.`);
      return;
    }

    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    
    audio.onloadedmetadata = () => {
      onAudioSelected({
        blob: file,
        url,
        fileName: file.name,
        duration: audio.duration
      });
    };
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full">
      <div 
        className={`
          relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl transition-all duration-300 cursor-pointer
          ${dragActive ? 'border-primary-500 bg-primary-900/10' : 'border-gray-700 bg-gray-900/50 hover:border-gray-500 hover:bg-gray-800/50'}
          ${disabled ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="audio/*"
          onChange={handleChange}
        />
        
        <div className="flex flex-col items-center gap-4 text-center p-6">
          <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center">
            <UploadCloud className="w-8 h-8 text-primary-400" />
          </div>
          <div>
            <p className="text-lg font-medium text-white">Click or drag audio file here</p>
            <p className="text-sm text-gray-500 mt-1">MP3, WAV, M4A up to {MAX_AUDIO_SIZE_MB}MB</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-900/20 border border-red-900/50 rounded-lg flex items-center gap-2 text-red-400 text-sm">
          <X className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
};
