import React from 'react';
import { GeneratedImage, AspectRatio } from '../types';
import { Download, Share2, MoreHorizontal, AlertCircle, PlayCircle } from 'lucide-react';
import LoadingState from './LoadingState';

interface GeneratedGalleryProps {
  images: GeneratedImage[];
}

const GeneratedGallery: React.FC<GeneratedGalleryProps> = ({ images }) => {
  
  const getDimensionsLabel = (img: GeneratedImage) => {
    if (img.contentType === 'video') {
        const isPortrait = [AspectRatio.Tall, AspectRatio.Portrait, AspectRatio.UltraWide].includes(img.settings.aspectRatio);
        return isPortrait ? "720 × 1280" : "1280 × 720";
    }

    switch(img.settings.aspectRatio) {
        case AspectRatio.UltraWide: return "5504 × 3669";
        case AspectRatio.Wide: return "5504 × 3096";
        case AspectRatio.Square: return "3072 × 3072";
        case AspectRatio.Tall: return "3096 × 5504";
        default: return "2048 × 2048";
    }
  };

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-600 mt-10">
        <p className="text-sm">Start by typing a prompt above.</p>
      </div>
    );
  }

  return (
    <div className="w-full pb-20">
       <h3 className="text-gray-400 text-xs font-medium mb-4 uppercase tracking-wider">Today</h3>
       <div className="flex flex-col gap-6">
         {images.map((img) => (
           <div key={img.id} className="flex flex-col md:flex-row gap-0 bg-[#121824] rounded-xl overflow-hidden border border-[#1f2937] shadow-lg">
             
             {/* Left: Content or Loading State */}
             <div className="flex-grow bg-[#0b0f19] relative min-h-[350px] flex items-center justify-center p-2 group">
                 {img.status === 'loading' ? (
                   <LoadingState />
                 ) : img.status === 'error' ? (
                   <div className="flex flex-col items-center justify-center text-red-500 gap-3 p-4 text-center">
                      <AlertCircle size={32} />
                      <div>
                          <span className="block font-bold">Generation Failed</span>
                          {img.url ? (
                            <span className="text-xs text-red-400 mt-1 block">{img.url}</span> /* Hack: using url field to pass error message */
                          ) : (
                            <span className="text-xs text-gray-500 mt-1 block">Check your API Key settings</span>
                          )}
                      </div>
                   </div>
                 ) : (
                   <>
                     {img.contentType === 'video' ? (
                        <video 
                           src={img.url} 
                           controls 
                           autoPlay 
                           loop 
                           muted 
                           className="max-h-[500px] w-auto max-w-full shadow-2xl rounded-sm"
                        />
                     ) : (
                        <img 
                            src={img.url} 
                            alt={img.prompt} 
                            className="max-h-[500px] w-auto max-w-full object-contain shadow-2xl rounded-sm"
                        />
                     )}
                     
                     <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button className="bg-black/60 hover:bg-black/80 text-white p-2 rounded-lg backdrop-blur-sm transition-all hover:scale-105"><Download size={16} /></button>
                         <button className="bg-black/60 hover:bg-black/80 text-white p-2 rounded-lg backdrop-blur-sm transition-all hover:scale-105"><Share2 size={16} /></button>
                     </div>
                   </>
                 )}
             </div>

             {/* Right: Metadata */}
             <div className="w-full md:w-[320px] bg-[#121824] p-6 flex flex-col border-l border-[#1f2937]">
                
                {/* Prompt */}
                <div className="mb-6">
                    <p className={`text-sm leading-relaxed font-light ${img.status === 'loading' ? 'text-gray-500 animate-pulse' : 'text-gray-300'}`}>
                      {img.prompt}
                    </p>
                </div>

                {/* Model Info */}
                <div className="mt-auto space-y-4">
                    
                    <div className="flex items-center gap-2">
                        {img.contentType === 'video' ? (
                            <div className="w-6 h-6 rounded bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-900/20">
                                <span className="text-[10px] font-bold text-white">Veo</span>
                            </div>
                        ) : (
                            <div className="w-6 h-6 rounded bg-gradient-to-br from-green-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-green-900/20">
                                <span className="text-[10px] font-bold text-black">Nb</span>
                            </div>
                        )}
                        <span className="text-xs text-gray-400 font-medium">
                            {img.contentType === 'video' ? 'Veo 3.1 Fast' : 'Nano Banana Pro'}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <MoreHorizontal size={12} /> 
                          {getDimensionsLabel(img)}
                        </span>
                    </div>
                    
                    <div className="pt-4 flex justify-end">
                        <MoreHorizontal size={16} className={`cursor-pointer ${img.status === 'loading' ? 'text-gray-700' : 'text-gray-600 hover:text-gray-400'}`} />
                    </div>
                </div>

             </div>

           </div>
         ))}
       </div>
    </div>
  );
};

export default GeneratedGallery;