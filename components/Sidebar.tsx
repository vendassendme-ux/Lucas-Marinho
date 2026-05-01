import React from 'react';
import { AspectRatio, GenerationModel, GenerationSettings, Resolution } from '../types';
import { 
  ChevronDown, 
  HelpCircle, 
  ArrowLeft, 
  Sparkles,
  FlaskConical
} from 'lucide-react';

interface SidebarProps {
  settings: GenerationSettings;
  setSettings: React.Dispatch<React.SetStateAction<GenerationSettings>>;
  credits: number;
}

const Sidebar: React.FC<SidebarProps> = ({ settings, setSettings }) => {
  
  const isVideo = settings.model === GenerationModel.VeoFast;

  const updateSetting = <K extends keyof GenerationSettings>(key: K, value: GenerationSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const getResolutionDisplay = () => {
      if (isVideo) {
          // Display video resolutions based on selected aspect ratio mapping
          const isPortrait = [AspectRatio.Tall, AspectRatio.Portrait, AspectRatio.UltraWide, AspectRatio.Portrait45].includes(settings.aspectRatio);
          return isPortrait ? "720 × 1280 (720p)" : "1280 × 720 (720p)";
      }

      if (settings.aspectRatio === AspectRatio.Portrait45) {
          return "1080 × 1350";
      }

      // Configuration matching the reference image
      switch(settings.resolution) {
          case Resolution.Small: return "1024 × 1024";
          case Resolution.Medium: return "2048 × 2048";
          case Resolution.Large: return "4096 × 4096";
          default: return "2048 × 2048";
      }
  };

  const getModelDisplayName = (model: GenerationModel) => {
    switch (model) {
      case GenerationModel.Gemini3ProImage: return "Nano Banana Pro";
      case GenerationModel.Gemini2FlashImage: return "Gemini 2.5 Flash";
      case GenerationModel.VeoFast: return "Veo 3.1 Fast";
      default: return "Unknown Model";
    }
  };

  return (
    <aside className="w-[340px] bg-[#06090f] border-r border-[#1f2937] flex flex-col h-full overflow-y-auto text-gray-300 select-none custom-scrollbar">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 text-gray-200 hover:text-white cursor-pointer transition-colors">
        <ArrowLeft size={20} />
        <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-[10px] font-bold">L</div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-blue-200 to-purple-300 bg-clip-text text-transparent">Leonardo.Ai</span>
        </div>
      </div>

      <div className="px-4 py-2 space-y-6">
        
        {/* Model Card - Green/Purple Gradient Header */}
        <div className="relative group cursor-pointer rounded-xl overflow-hidden bg-[#121824] border border-[#2f3847] hover:border-[#4b5563] transition-all">
           {/* Gradient Header */}
           <div className="h-12 bg-gradient-to-r from-[#2ecc71]/20 via-[#f1c40f]/20 to-[#9b59b6]/20 flex items-center px-3">
              <span className="bg-[#9b59b6]/20 text-[#d19fe3] text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border border-[#9b59b6]/30">Model</span>
           </div>
           
           <div className="p-3 flex flex-col gap-1 relative -mt-2">
              <div className="flex justify-between items-center">
                 <div className="font-bold text-lg text-white">{getModelDisplayName(settings.model)}</div>
                 <ChevronDown size={16} className="text-gray-400" />
              </div>
           </div>
        </div>

        {/* Prompt Enhance & Style - Hide/Disable for Video if needed, or keep generic */}
        <div className="space-y-3">
            {/* Prompt Enhance */}
            <div className={`bg-[#121824] border border-[#2f3847] rounded-xl p-3 flex items-center justify-between cursor-pointer hover:bg-[#181e2a] transition-colors ${isVideo ? 'opacity-50 pointer-events-none' : ''}`}>
                <div className="flex items-center gap-3">
                    <Sparkles size={18} className="text-white" />
                    <div className="flex flex-col">
                        <span className="text-[11px] text-gray-400 font-medium">Prompt Enhance</span>
                        <span className="text-sm font-bold text-white">Auto</span>
                    </div>
                </div>
                <ChevronDown size={14} className="text-gray-500" />
            </div>

            {/* Style */}
            <div className={`bg-[#121824] border border-[#2f3847] rounded-xl p-3 flex items-center justify-between cursor-pointer hover:bg-[#181e2a] transition-colors ${isVideo ? 'opacity-50 pointer-events-none' : ''}`}>
                <div className="flex items-center gap-3">
                    <FlaskConical size={18} className="text-white" />
                    <div className="flex flex-col">
                        <span className="text-[11px] text-gray-400 font-medium">Style</span>
                        <span className="text-sm font-bold text-white">Dynamic</span>
                    </div>
                </div>
                <ChevronDown size={14} className="text-gray-500" />
            </div>
        </div>

        {/* Dimensions */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <label className="text-[13px] font-bold text-white flex items-center gap-1.5">
              {isVideo ? "Video Dimensions" : "Image Dimensions"} <HelpCircle size={12} className="text-gray-500" />
            </label>
            <span className="text-[11px] text-gray-400 font-mono">{getResolutionDisplay()}</span>
          </div>
          
          {/* Ratios */}
          <div className="grid grid-cols-3 gap-2">
             {[
                 { r: AspectRatio.Square, label: "1:1", h: "h-4", w: "w-4" },
                 { r: AspectRatio.Portrait, label: "3:4", h: "h-5", w: "w-4" },
                 { r: AspectRatio.Landscape, label: "4:3", h: "h-4", w: "w-5" },
                  { r: AspectRatio.Wide, label: "16:9", h: "h-3", w: "w-6" },
                 { r: AspectRatio.Tall, label: "9:16", h: "h-6", w: "w-3" },
                 { r: AspectRatio.UltraWide, label: "2:3", h: "h-6", w: "w-4" },
                 { r: AspectRatio.Portrait45, label: "4:3", h: "h-5", w: "w-4", sublabel: "(1080x1350)" }
             ].map((item) => {
               const isActive = settings.aspectRatio === item.r;
               return (
               <button
                 key={item.r}
                 onClick={() => updateSetting('aspectRatio', item.r)}
                 className={`group flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
                   isActive
                   ? 'bg-transparent border-[#bd54c6] text-white shadow-[0_0_10px_rgba(189,84,198,0.1)]' 
                   : 'bg-[#121824] border-[#2f3847] text-gray-400 hover:bg-[#181e2a] hover:border-gray-500'
                 }`}
               >
                 <div className={`border mb-2 ${item.w} ${item.h} ${item.border || ""} ${isActive ? 'border-[#bd54c6]' : 'border-gray-500 group-hover:border-gray-300'}`} />
                 <span className={`text-[11px] font-bold ${isActive ? 'text-white' : 'text-gray-400'}`}>{item.label}</span>
                 {(item as any).sublabel && <span className="text-[8px] opacity-70 font-medium leading-tight mt-0.5">{(item as any).sublabel}</span>}
               </button>
             )})}
          </div>

          {/* Resolutions - Hide/Disable for Video as it's fixed to 720p for preview */}
          <div className={`grid grid-cols-3 gap-2 ${isVideo ? 'opacity-50 pointer-events-none' : ''}`}>
              {[Resolution.Small, Resolution.Medium, Resolution.Large].map((res) => {
                  const isActive = settings.resolution === res;
                  return (
                  <button
                    key={res}
                    onClick={() => updateSetting('resolution', res)}
                    className={`text-[11px] py-2 rounded-lg flex flex-col items-center justify-center border transition-all ${
                        isActive
                        ? 'bg-transparent border-[#bd54c6] text-white shadow-[0_0_10px_rgba(189,84,198,0.1)]' 
                        : 'bg-[#121824] border-[#2f3847] text-gray-400 hover:bg-[#181e2a]'
                    }`}
                  >
                      <span className="font-bold">{res}</span>
                      <span className="text-[9px] opacity-50 font-medium mt-0.5">
                        {res === Resolution.Small ? "1024×1024" : res === Resolution.Medium ? "2048×2048" : "4096×4096"}
                      </span>
                  </button>
              )})}
          </div>
        </div>

        {/* Number of Images/Videos */}
        <div className="space-y-3 pt-2">
           <div className="flex items-center gap-1.5 px-1">
             <label className="text-[13px] font-bold text-white">{isVideo ? "Number of videos" : "Number of images"}</label>
             <HelpCircle size={12} className="text-gray-500" />
           </div>
           
           <div className="flex gap-2">
             {isVideo ? (
                 // Lock to 1 video
                 <button
                    className="w-12 h-10 rounded-lg text-sm font-bold transition-all border bg-transparent border-[#bd54c6] text-white shadow-[0_0_10px_rgba(189,84,198,0.1)]"
                 >
                    1
                 </button>
             ) : (
                 [1, 2, 3, 4].map((num) => {
                    const isActive = settings.numImages === num;
                    return (
                    <button
                      key={num}
                      onClick={() => updateSetting('numImages', num)}
                      className={`w-12 h-10 rounded-lg text-sm font-bold transition-all border ${
                        isActive
                        ? 'bg-transparent border-[#bd54c6] text-white shadow-[0_0_10px_rgba(189,84,198,0.1)]'
                        : 'bg-[#121824] border-[#2f3847] text-gray-400 hover:bg-[#181e2a]'
                      }`}
                    >
                      {num}
                    </button>
                 )})
             )}
             
             <button className={`flex-1 h-10 rounded-lg bg-[#121824] border border-[#2f3847] flex items-center justify-center text-gray-400 hover:bg-[#181e2a] ${isVideo ? 'opacity-50 cursor-not-allowed' : ''}`}>
                 <ChevronDown size={16} />
             </button>
           </div>
        </div>

        {/* Private Mode */}
        <div className="flex items-center justify-between pt-2 px-1">
            <div className="flex items-center gap-1.5">
                <label className="text-[13px] font-bold text-white">Private Mode</label>
                <HelpCircle size={12} className="text-gray-500" />
            </div>
            <div 
                className={`w-11 h-6 rounded-full relative cursor-pointer transition-colors ${settings.privateMode ? 'bg-[#d946ef]' : 'bg-gray-700'}`}
                onClick={() => updateSetting('privateMode', !settings.privateMode)}
            >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${settings.privateMode ? 'left-6' : 'left-1'}`}></div>
            </div>
        </div>
        
        {/* Accordions */}
        <div className="pt-2 space-y-2">
             <div className="bg-[#121824] border border-[#2f3847] rounded-xl p-3 flex items-center justify-between cursor-pointer hover:bg-[#181e2a]">
                 <div className="flex items-center gap-2 text-[13px] font-bold text-white">
                     Add to Collection <HelpCircle size={12} className="text-gray-500" />
                 </div>
                 <ChevronDown size={14} className="text-gray-400" />
             </div>
             
             <div className="bg-[#0b0f19] border-t border-[#1f2937] py-4 flex items-center justify-between cursor-pointer hover:text-white group">
                 <div className="flex items-center gap-2 text-[13px] font-bold text-gray-300 group-hover:text-white">
                     Advanced Settings
                 </div>
                 <ChevronDown size={14} className="text-gray-500" />
             </div>
        </div>

      </div>
    </aside>
  );
};

export default Sidebar;
