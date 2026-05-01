import React, { useRef, useEffect } from 'react';
import { UploadedImage, GenerationMode } from '../types';
import { ImagePlus, X, Film, MoreHorizontal, LayoutTemplate, Sparkles, ChevronDown, ImageIcon, Power, Infinity as InfinityIcon, Layers } from 'lucide-react';
import { fileToBase64 } from '../services/geminiService';

interface PromptBarProps {
  prompt: string;
  setPrompt: (s: string) => void;
  uploadedImages: UploadedImage[];
  setUploadedImages: React.Dispatch<React.SetStateAction<UploadedImage[]>>;
  onGenerate: () => void;
  isGenerating: boolean;
  cost: number;
  isBatchMode: boolean;
  setIsBatchMode: (b: boolean) => void;
  mode: GenerationMode;
  setMode: (m: GenerationMode) => void;
}

const PromptBar: React.FC<PromptBarProps> = ({ 
  prompt, 
  setPrompt, 
  uploadedImages, 
  setUploadedImages, 
  onGenerate, 
  isGenerating,
  cost,
  isBatchMode,
  setIsBatchMode,
  mode,
  setMode
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Automatically adjust height of textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [prompt]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newImages: UploadedImage[] = [];
      for (let i = 0; i < e.target.files.length; i++) {
        const file = e.target.files[i];
        if (file.type.startsWith('image/')) {
          try {
            const base64 = await fileToBase64(file);
            newImages.push({
              id: Date.now().toString() + Math.random().toString(),
              file,
              previewUrl: URL.createObjectURL(file),
              base64,
              mimeType: file.type,
              enabled: true
            });
          } catch (err) {
            console.error("Failed to process file", err);
          }
        }
      }
      setUploadedImages(prev => [...prev, ...newImages]);
    }
  };

  const removeImage = (id: string) => {
    setUploadedImages(prev => prev.filter(img => img.id !== id));
  };

  const toggleImage = (id: string) => {
    setUploadedImages(prev => prev.map(img => 
      img.id === id ? { ...img, enabled: !img.enabled } : img
    ));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (prompt.trim()) onGenerate();
    }
  };

  return (
    <div className="w-full mx-auto mb-6">
      
      {/* Input Container */}
      <div className={`bg-[#101622] rounded-2xl shadow-2xl mb-4 border relative flex flex-col md:flex-row min-h-[120px] transition-colors ${isBatchMode ? 'border-purple-500/50' : 'border-[#1f2937]'}`}>
        
        {/* Batch Mode Indicator Label */}
        {isBatchMode && (
            <div className="absolute -top-3 left-6 bg-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-lg z-20">
                BATCH MODE ACTIVE
            </div>
        )}

        {/* Main Input Area (Text + Images) */}
        <div className="flex-1 flex flex-col p-3">
            
            {/* Top: Text Input & Icon */}
            <div className="flex items-start gap-3 w-full">
                {/* Icon Placeholder or Upload Button */}
                <div className="pt-1">
                   <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-10 h-10 rounded-xl border border-[#2f3847] bg-[#181e2a] hover:bg-[#252b38] flex items-center justify-center text-gray-400 transition-colors"
                        title="Upload Image"
                    >
                        <ImagePlus size={20} />
                    </button>
                    <input 
                        type="file" 
                        multiple 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                    />
                </div>

                <textarea
                    ref={textareaRef}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={isBatchMode ? undefined : handleKeyDown} // Disable enter-to-submit in batch mode
                    placeholder={isBatchMode ? "Enter multiple prompts (one per line)..." : mode === GenerationMode.Video ? "Describe the video you want to generate..." : "Type a prompt..."}
                    className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 text-base resize-none focus:outline-none font-normal leading-relaxed py-2 min-h-[48px] max-h-[300px] overflow-y-auto"
                />
            </div>

            {/* Bottom: Image List */}
            {uploadedImages.length > 0 && (
                <div className="mt-3 pl-[52px] flex flex-wrap gap-2">
                    {uploadedImages.map((img) => (
                        <div key={img.id} className="group relative w-20 h-20 rounded-lg overflow-hidden border border-gray-700 bg-gray-900 cursor-pointer select-none">
                            <img 
                                src={img.previewUrl} 
                                className={`w-full h-full object-cover transition-all duration-300 ${!img.enabled ? 'opacity-30 grayscale' : 'opacity-100'}`} 
                                alt="reference" 
                            />
                            
                            {/* Overlay Controls (Hover or Disabled) */}
                            <div className={`absolute inset-0 transition-opacity duration-200 ${!img.enabled ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                
                                {/* Toggle Button - Top Left */}
                                <div 
                                    onClick={(e) => { e.stopPropagation(); toggleImage(img.id); }}
                                    className={`absolute top-1 left-1 h-6 rounded-md border flex items-center justify-center cursor-pointer shadow-lg backdrop-blur-sm transition-all z-20 px-1 gap-1
                                        ${!img.enabled 
                                            ? 'bg-transparent border-transparent' 
                                            : 'bg-[#101622] border-gray-600 hover:border-gray-400 w-6'
                                        }`}
                                >
                                    {!img.enabled ? (
                                        <div className="flex items-center gap-1">
                                            <Power size={14} className="text-white" />
                                            <span className="text-[10px] font-bold text-white shadow-black drop-shadow-md">Enable</span>
                                        </div>
                                    ) : (
                                        <Power size={12} className="text-white" />
                                    )}
                                </div>

                                {/* Remove Button - Top Right */}
                                <div 
                                    onClick={(e) => { e.stopPropagation(); removeImage(img.id); }}
                                    className="absolute top-1 right-1 w-6 h-6 bg-[#101622] border border-gray-600 rounded-md flex items-center justify-center text-white cursor-pointer hover:border-red-500 hover:text-red-500 transition-colors z-20 shadow-lg"
                                >
                                    <X size={12} />
                                </div>
                            </div>

                            {/* Bottom Bar */}
                            <div className="absolute bottom-0 inset-x-0 bg-[#1a1f2e]/90 backdrop-blur-[2px] h-6 flex items-center justify-between px-1.5 border-t border-white/10 z-10">
                                <div className="flex items-center gap-1.5 overflow-hidden">
                                    <ImageIcon size={10} className="text-gray-300 flex-shrink-0" />
                                    <span className="text-[9px] text-gray-200 font-medium truncate">Imag...</span>
                                </div>
                                <ChevronDown size={10} className="text-gray-400 flex-shrink-0" />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Right Actions Area (Generate & Settings) */}
        <div className="flex-shrink-0 p-3 flex flex-col justify-end border-l border-[#1f2937] md:border-l-0 md:pl-0">
             <div className="flex items-end gap-2 h-full">
                
                {/* Batch Mode Toggle (Only for Image Mode) */}
                {mode === GenerationMode.Image && (
                    <button 
                        onClick={() => setIsBatchMode(!isBatchMode)}
                        className={`p-2.5 rounded-lg border transition-all h-[42px] flex items-center gap-2
                            ${isBatchMode 
                                ? 'bg-purple-900/30 border-purple-500 text-purple-200' 
                                : 'bg-[#181e2a] border-[#2f3847] text-gray-400 hover:bg-[#252b38]'
                            }
                        `}
                        title="Batch Generation Mode (One prompt per line)"
                    >
                        <Layers size={18} />
                        {isBatchMode && <span className="text-xs font-bold pr-1">Batch</span>}
                    </button>
                )}

                {/* Enhance Button */}
                <button className="p-2.5 rounded-lg bg-[#181e2a] hover:bg-[#252b38] text-gray-300 border border-[#2f3847] transition-colors h-[42px] w-[42px] flex items-center justify-center" title="Prompt Enhance">
                    <Sparkles size={18} />
                </button>

                {/* Generate Button */}
                <button 
                    onClick={onGenerate}
                    disabled={!prompt.trim()}
                    className={`
                        group flex items-center gap-2 px-4 h-[42px] rounded-lg font-bold text-sm transition-all text-white
                        ${!prompt.trim() 
                        ? 'bg-gray-700 cursor-not-allowed opacity-50' 
                        : 'bg-gradient-to-r from-[#b96df8] to-[#f46eb4] hover:brightness-110 shadow-lg shadow-purple-900/30'}
                    `}
                >
                    <span>{mode === GenerationMode.Video ? 'Generate Video' : (isBatchMode ? 'Generate All' : 'Generate')}</span>
                    <div className="flex items-center gap-1 bg-black/20 rounded px-1.5 py-0.5">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-600 border border-yellow-200/50 shadow-sm"></div>
                        <InfinityIcon size={12} strokeWidth={3} className="text-white/90" />
                    </div>
                </button>
             </div>
        </div>

      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4">
          <button 
            onClick={() => { setMode(GenerationMode.Image); setIsBatchMode(false); }}
            className={`px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2 transition-all
                ${mode === GenerationMode.Image 
                    ? 'border border-[#d946ef]/50 text-[#d946ef] bg-[#d946ef]/5 shadow-[0_0_15px_rgba(217,70,239,0.15)]' 
                    : 'text-gray-400 hover:bg-[#121824] hover:text-gray-200'}
            `}
          >
              <ImagePlus size={16} /> Image
          </button>
          
          <button 
            onClick={() => setMode(GenerationMode.Video)}
            className={`px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2 transition-all
                ${mode === GenerationMode.Video 
                    ? 'border border-[#d946ef]/50 text-[#d946ef] bg-[#d946ef]/5 shadow-[0_0_15px_rgba(217,70,239,0.15)]' 
                    : 'text-gray-400 hover:bg-[#121824] hover:text-gray-200'}
            `}
          >
              <Film size={16} /> Video
          </button>
          
          <button className="px-4 py-2 hover:bg-[#121824] text-gray-400 hover:text-gray-200 text-xs font-bold rounded-lg flex items-center gap-2 transition-colors">
              <MoreHorizontal size={16} /> Flow State
          </button>
          <button className="px-4 py-2 hover:bg-[#121824] text-gray-400 hover:text-gray-200 text-xs font-bold rounded-lg flex items-center gap-2 transition-colors">
              <LayoutTemplate size={16} /> Blueprints <span className="bg-gradient-to-r from-pink-500 to-purple-500 text-white text-[9px] px-1.5 py-0.5 rounded ml-1.5 font-bold">New</span>
          </button>
      </div>

    </div>
  );
};

export default PromptBar;
