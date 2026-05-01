import { GoogleGenAI } from "@google/genai";
import { GenerationSettings, UploadedImage, AspectRatio, Resolution, GenerationModel } from "../types";

const LOCAL_STORAGE_KEY = 'gemini_api_key';

export const getStoredApiKey = (): string | null => {
  return localStorage.getItem(LOCAL_STORAGE_KEY);
};

export const setStoredApiKey = (key: string) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, key);
};

export const clearStoredApiKey = () => {
  localStorage.removeItem(LOCAL_STORAGE_KEY);
};

// Helper to check for API key selection (required for Pro models)
export const checkApiKey = async (): Promise<boolean> => {
  const win = window as any;
  if (win.aistudio && await win.aistudio.hasSelectedApiKey()) {
    return true;
  }
  // Check process.env first (Vercel Env Var), then LocalStorage (BYOK)
  const envKey = process.env.API_KEY;
  const storedKey = getStoredApiKey();
  return (!!envKey && envKey.length > 0) || (!!storedKey && storedKey.length > 0);
};

export const promptForApiKey = async (): Promise<void> => {
  const win = window as any;
  if (win.aistudio) {
    await win.aistudio.openSelectKey();
  } else {
    console.warn("AI Studio interface not available.");
  }
};

const getEffectiveApiKey = (): string => {
  const envKey = process.env.API_KEY;
  if (envKey && envKey.length > 0) return envKey;
  
  const storedKey = getStoredApiKey();
  if (storedKey && storedKey.length > 0) return storedKey;
  
  return '';
};

export const generateImages = async (
  prompt: string,
  images: UploadedImage[],
  settings: GenerationSettings
): Promise<string[]> => {
  
  const apiKey = getEffectiveApiKey();
  if (!apiKey) {
    throw new Error("Missing API Key. Please enter your Gemini API Key.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const parts: any[] = [];

  images.forEach(img => {
    const base64Data = img.base64.split(',')[1];
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: img.mimeType
      }
    });
  });

  parts.push({ text: prompt });

  try {
    console.log("Starting Image Generation with model:", settings.model);
    
    const imageConfig: any = {
        aspectRatio: settings.aspectRatio,
    };

    // Only set imageSize for Gemini 3 Pro Image model as others don't support it
    if (settings.model === GenerationModel.Gemini3ProImage) {
        switch (settings.resolution) {
            case Resolution.Small:
                imageConfig.imageSize = "1K";
                break;
            case Resolution.Medium:
                imageConfig.imageSize = "2K";
                break;
            case Resolution.Large:
                imageConfig.imageSize = "4K";
                break;
            default:
                imageConfig.imageSize = "1K";
        }
    }

    const response = await ai.models.generateContent({
      model: settings.model,
      contents: {
        parts: parts
      },
      config: {
        imageConfig: imageConfig,
      }
    });

    const generatedUrls: string[] = [];

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          const base64Data = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || 'image/png';
          generatedUrls.push(`data:${mimeType};base64,${base64Data}`);
        }
      }
    }
    
    if (generatedUrls.length === 0) {
        console.warn("Response received but no image data found:", response);
    }

    return generatedUrls;
  } catch (error: any) {
    console.error("Gemini API Error (Image):", error);
    // Return a more user-friendly error if possible
    if (error.message?.includes("403")) throw new Error("API Key Invalid or Expired (403)");
    if (error.message?.includes("400")) throw new Error("Bad Request (400) - Check Prompt");
    throw error;
  }
};

export const generateVideo = async (
  prompt: string,
  images: UploadedImage[],
  settings: GenerationSettings
): Promise<string> => {
  
  const apiKey = getEffectiveApiKey();
  if (!apiKey) {
    throw new Error("Missing API Key");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Veo strictly supports '16:9' or '9:16'.
  let videoAspectRatio = "16:9"; 
  if (
    settings.aspectRatio === AspectRatio.Tall ||      
    settings.aspectRatio === AspectRatio.Portrait ||  
    settings.aspectRatio === AspectRatio.UltraWide    
  ) {
    videoAspectRatio = "9:16";
  }

  const config: any = {
    numberOfVideos: 1,
    resolution: '720p',
    aspectRatio: videoAspectRatio
  };

  let imageInput = undefined;
  if (images.length > 0) {
    const img = images[0];
    const base64Data = img.base64.split(',')[1];
    imageInput = {
      imageBytes: base64Data,
      mimeType: img.mimeType
    };
  }

  try {
    console.log("Starting Video Generation with model:", 'veo-3.1-fast-generate-preview');
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt, 
      image: imageInput,
      config: config
    });

    const startTime = Date.now();
    const timeout = 120000; 

    while (!operation.done) {
      if (Date.now() - startTime > timeout) {
        throw new Error("Video generation timed out");
      }
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!videoUri) {
      throw new Error("No video URI returned from operation");
    }

    return `${videoUri}&key=${apiKey}`;

  } catch (error: any) {
    console.error("Gemini API Error (Video):", error);
    if (error.message?.includes("403")) throw new Error("API Key Invalid or Expired (403)");
    throw error;
  }
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};