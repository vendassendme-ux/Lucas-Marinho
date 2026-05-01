export enum AspectRatio {
  Square = "1:1",
  Portrait = "3:4",
  Landscape = "4:3",
  Wide = "16:9",
  Tall = "9:16",
  UltraWide = "2:3",
  Portrait45 = "4:5"
}

export enum Resolution {
  Small = "Small",
  Medium = "Medium",
  Large = "Large"
}

export enum GenerationModel {
  Gemini3ProImage = "gemini-3-pro-image-preview",
  Gemini2FlashImage = "gemini-2.5-flash-image",
  VeoFast = "veo-3.1-fast-generate-preview"
}

export enum GenerationMode {
  Image = "Image",
  Video = "Video"
}

export interface GenerationSettings {
  model: GenerationModel;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  numImages: number;
  guidanceScale: number;
  privateMode: boolean;
  promptEnhance: boolean;
}

export type GenerationStatus = 'loading' | 'success' | 'error';

export interface GeneratedImage {
  id: string;
  url?: string; // Optional during loading
  prompt: string;
  timestamp: number;
  settings: GenerationSettings;
  initImage?: string; 
  status: GenerationStatus;
  contentType: 'image' | 'video';
}

export interface UploadedImage {
  id: string;
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
  enabled: boolean;
}
