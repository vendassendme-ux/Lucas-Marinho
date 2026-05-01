import React, { useState, useEffect } from 'react';

const LoadingState: React.FC = () => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      setElapsed((Date.now() - start) / 1000);
    }, 100); // Update every 100ms for smooth decimal

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center bg-[#0b0f19] relative overflow-hidden">
        {/* Subtle glow effect behind */}
        <div className="absolute w-64 h-64 bg-purple-900/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col items-center gap-4">
            {/* Logo with pulse animation */}
            <div className="w-24 h-24 opacity-80 animate-pulse">
               {/* Using the same logo as sidebar or a placeholder SVG that looks similar */}
               <img 
                 src="https://app.leonardo.ai/img/leonardo-logo.svg" 
                 alt="Generating..." 
                 className="w-full h-full drop-shadow-lg grayscale brightness-150 contrast-125"
                 style={{ filter: 'grayscale(100%) opacity(0.5)' }}
               />
            </div>
            
            {/* Timer */}
            <span className="text-gray-400 font-mono text-lg tracking-wider font-light">
                {elapsed.toFixed(2)}
            </span>
        </div>
    </div>
  );
};

export default LoadingState;
