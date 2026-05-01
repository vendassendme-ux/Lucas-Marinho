import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import PromptBar from './components/PromptBar';
import GeneratedGallery from './components/GeneratedGallery';
import { GenerationSettings, GenerationModel, AspectRatio, UploadedImage, GeneratedImage, Resolution, GenerationMode } from './types';
import { generateImages, generateVideo, checkApiKey, promptForApiKey, setStoredApiKey, clearStoredApiKey } from './services/geminiService';
import { Key, HelpCircle, Coins, Infinity as InfinityIcon, ArrowRight, Settings } from 'lucide-react';

const App: React.FC = () => {
  // Application State
  const [prompt, setPrompt] = useState<string>("");
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [generatedHistory, setGeneratedHistory] = useState<GeneratedImage[]>([]);
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [isBatchMode, setIsBatchMode] = useState<boolean>(false);
  const [generationMode, setGenerationMode] = useState<GenerationMode>(GenerationMode.Image);
  const [manualKey, setManualKey] = useState<string>("");

  // Settings State
  const [settings, setSettings] = useState<GenerationSettings>({
    model: GenerationModel.Gemini3ProImage,
    aspectRatio: AspectRatio.Wide,
    resolution: Resolution.Large,
    numImages: 1,
    guidanceScale: 7.0,
    privateMode: true,
    promptEnhance: true
  });

  // Mock Credits
  const [credits, setCredits] = useState<number>(56137);

  // Initial Key Check
  useEffect(() => {
    checkApiKey().then(setHasKey);
  }, []);

  // Automatically switch model based on generation mode
  useEffect(() => {
    if (generationMode === GenerationMode.Video) {
      setSettings(prev => ({ ...prev, model: GenerationModel.VeoFast }));
    } else {
      setSettings(prev => ({ ...prev, model: GenerationModel.Gemini3ProImage }));
    }
  }, [generationMode]);

  const handleKeySelect = async () => {
    try {
      await promptForApiKey();
      setHasKey(true);
    } catch (e) {
      console.error("Error selecting key", e);
    }
  };

  const handleManualKeySubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (manualKey.trim()) {
          setStoredApiKey(manualKey.trim());
          setHasKey(true);
      }
  };

  const handleResetKey = () => {
      if (confirm("Reset API Key? You will need to enter it again.")) {
          clearStoredApiKey();
          setHasKey(false);
          setManualKey("");
      }
  };

  const handleGenerate = async () => {
    if (!hasKey) {
      handleKeySelect();
      return;
    }

    if (!prompt.trim()) return;
    
    // Filter only enabled images
    const activeImages = uploadedImages.filter(img => img.enabled);
    const initImage = activeImages.length > 0 ? activeImages[0].previewUrl : undefined;

    // --- VIDEO GENERATION MODE ---
    if (generationMode === GenerationMode.Video) {
        const newItem: GeneratedImage = {
            id: Date.now().toString() + "-video",
            prompt: prompt,
            timestamp: Date.now(),
            settings: { ...settings },
            initImage,
            status: 'loading',
            contentType: 'video'
        };

        setGeneratedHistory(prev => [newItem, ...prev]);
        
        try {
            const videoUrl = await generateVideo(prompt, activeImages, settings);
            
            setGeneratedHistory(current => current.map(hItem => {
                if (hItem.id === newItem.id) {
                    return { ...hItem, url: videoUrl, status: 'success' };
                }
                return hItem;
            }));

        } catch (err: any) {
            console.error("Video Generation failed", err);
            setGeneratedHistory(current => current.map(hItem => {
                if (hItem.id === newItem.id) {
                    return { ...hItem, status: 'error', url: err.message || "Unknown error" };
                }
                return hItem;
            }));
        }
        return;
    }

    // --- IMAGE GENERATION MODE ---

    let promptsToProcess: string[] = [];
    if (isBatchMode) {
      promptsToProcess = prompt.split('\n').filter(p => p.trim() !== '');
    } else {
      promptsToProcess = [prompt];
    }

    if (promptsToProcess.length === 0) return;

    const newItems: GeneratedImage[] = [];

    promptsToProcess.forEach(currentPrompt => {
        for (let i = 0; i < settings.numImages; i++) {
            newItems.push({
                id: Date.now().toString() + "-" + Math.random().toString().slice(2, 8),
                prompt: currentPrompt,
                timestamp: Date.now(),
                settings: { ...settings },
                initImage,
                status: 'loading',
                contentType: 'image'
            });
        }
    });

    setGeneratedHistory(prev => [...newItems, ...prev]);
    setCredits(prev => prev - (newItems.length * 250));

    newItems.forEach(async (item) => {
        try {
            const urls = await generateImages(item.prompt, activeImages, { ...settings, numImages: 1 });
            
            if (urls.length > 0) {
                setGeneratedHistory(current => current.map(hItem => {
                    if (hItem.id === item.id) {
                        return { ...hItem, url: urls[0], status: 'success' };
                    }
                    return hItem;
                }));
            } else {
                 throw new Error("No image returned");
            }

        } catch (err: any) {
            console.error("Generation failed for item", item.id, err);
             setGeneratedHistory(current => current.map(hItem => {
                if (hItem.id === item.id) {
                    return { ...hItem, status: 'error', url: err.message || "Unknown error" };
                }
                return hItem;
            }));
        }
    });
  };

  if (!hasKey) {
    return (
      <div className="w-full h-screen bg-[#06090f] flex items-center justify-center text-white flex-col gap-6 p-4">
        <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">LeoGen AI</h1>
            <p className="text-gray-400 text-sm">Creative Studio</p>
        </div>
        
        <div className="bg-[#121824] border border-[#2f3847] p-8 rounded-2xl w-full max-w-md shadow-2xl">
            <p className="text-gray-300 text-center mb-6 text-sm">
                To experience high-quality generation, please provide a Gemini API key.
            </p>

            <form onSubmit={handleManualKeySubmit} className="space-y-4">
                <div>
                    <label className="text-xs font-bold text-gray-400 ml-1 mb-1 block">MANUAL API KEY</label>
                    <input 
                        type="password" 
                        value={manualKey}
                        onChange={(e) => setManualKey(e.target.value)}
                        placeholder="AIzaSy..."
                        className="w-full bg-[#0b0f19] border border-[#2f3847] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors placeholder-gray-600"
                    />
                </div>
                <button 
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 rounded-lg font-bold hover:scale-[1.02] transition-transform shadow-lg shadow-purple-900/20"
                >
                    Start Creating <ArrowRight size={16} />
                </button>
            </form>
            
            <div className="flex items-center gap-3 my-6 opacity-50">
                <div className="h-[1px] bg-gray-700 flex-1"></div>
                <span className="text-[10px] text-gray-500 uppercase font-bold">LEGACY</span>
                <div className="h-[1px] bg-gray-700 flex-1"></div>
            </div>

            <button 
              onClick={handleKeySelect}
              className="w-full flex items-center justify-center gap-2 bg-[#1f2937] hover:bg-[#2f3847] border border-gray-700 text-gray-400 px-4 py-2 rounded-lg font-bold text-xs transition-all"
            >
              <Key size={14} />
              Connect via AI Studio
            </button>

            <div className="mt-6 text-center">
                 <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-xs text-gray-500 hover:text-gray-300 underline">
                    Get a Gemini API Key
                 </a>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#06090f] text-gray-200 font-sans selection:bg-purple-500/30">
      
      {/* Left Sidebar */}
      <Sidebar 
        settings={settings} 
        setSettings={setSettings} 
        credits={credits} 
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-[#06090f] z-10 shrink-0">
           {/* Left spacer to center the title */}
           <div className="w-[200px] hidden md:block"></div>

           {/* Center Title Area */}
           <div className="flex items-center gap-4">
              <h1 className="text-lg font-bold text-white tracking-wide bg-gradient-to-r from-purple-200 to-white bg-clip-text text-transparent">AI Creation</h1>
              <HelpCircle size={14} className="text-purple-500 cursor-pointer" />
              
              {/* Credits Pill */}
              <div className="flex items-center gap-2 bg-[#1f2937] px-3 py-1.5 rounded-full border border-gray-700 ml-4">
                  <div className="w-4 h-4 rounded-full bg-gradient-to-br from-yellow-400 to-purple-600 flex items-center justify-center">
                    <Coins size={10} className="text-black" />
                  </div>
                  <InfinityIcon size={14} className="text-white" />
              </div>
           </div>

           {/* Right: Reset Key */}
           <div className="flex items-center gap-3 w-[200px] justify-end">
              <button 
                 onClick={handleResetKey}
                 className="flex items-center gap-2 text-xs text-gray-400 hover:text-white bg-[#1f2937] hover:bg-[#2f3847] px-3 py-1.5 rounded-md border border-gray-700 transition-colors"
                 title="Reset or Change API Key"
              >
                  <Settings size={12} />
                  <span>API Key</span>
              </button>
           </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
           <div className="px-6 pb-6 max-w-[1600px] mx-auto w-full">
             
             {/* Prompt Input Section */}
             <PromptBar 
               prompt={prompt} 
               setPrompt={setPrompt} 
               uploadedImages={uploadedImages}
               setUploadedImages={setUploadedImages}
               onGenerate={handleGenerate}
               isGenerating={false}
               cost={settings.numImages * 250}
               isBatchMode={isBatchMode}
               setIsBatchMode={setIsBatchMode}
               mode={generationMode}
               setMode={setGenerationMode}
             />

             {/* Generated Images List */}
             <div className="mt-8">
                <GeneratedGallery images={generatedHistory} />
             </div>
             
           </div>
        </div>
      </main>

    </div>
  );
};

export default App;