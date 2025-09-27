import { GoogleGenAI, Modality } from '@google/genai';
// FIX: Corrected import path for types.
import { type SelectedClothes, type ClothingItem } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// FIX: Changed function to be a type guard to correctly narrow the type of `item`.
const isCustomItem = (item: ClothingItem | null): item is ClothingItem => {
  // Custom items are identified by a timestamp-based ID.
  return !!item && item.id > 1000;
};

const buildPrompt = (clothes: SelectedClothes): string => {
  let promptParts: string[] = [];

  const getPartDescription = (item: ClothingItem | null, genericName: string, position: string = ''): string | null => {
    if (!item) return null;

    // Use user-provided description if it's not empty.
    if (item.description && item.description.trim() !== '') {
      return `${item.description}${position}`;
    }
    
    // For custom items without a description, refer to the provided image.
    if (isCustomItem(item)) {
        return `the provided ${genericName}${position}`;
    }
    
    // Fallback for non-custom items that might have an empty description (should not happen with current data).
    return null;
  };

  // Handle one-piece items first, as they are mutually exclusive with top/bottom.
  const onePiecePrompt = 
    getPartDescription(clothes.dress, 'dress') ||
    getPartDescription(clothes.bikini, 'bikini') ||
    getPartDescription(clothes.sleepwear, 'sleepwear') ||
    getPartDescription(clothes.lingerie, 'lingerie');

  if (onePiecePrompt) {
    promptParts.push(onePiecePrompt);
  } else {
    // Only add top and bottom if no one-piece is selected
    const topPrompt = getPartDescription(clothes.top, 'top', ' on the upper body');
    if (topPrompt) promptParts.push(topPrompt);
    
    const bottomPrompt = getPartDescription(clothes.bottom, 'bottom', ' on the lower body');
    if (bottomPrompt) promptParts.push(bottomPrompt);
  }

  const shoesPrompt = getPartDescription(clothes.shoes, 'pair of shoes', ' on the feet');
  if (shoesPrompt) promptParts.push(shoesPrompt);

  if (promptParts.length === 0) {
    return "No clothes selected.";
  }

  return `Virtually dress the person in this image with the following items: ${promptParts.join(', ')}. Keep the background, pose, and person's appearance the same, only change the clothing.`;
};


export const generateOutfit = async (
  base64Image: string,
  clothes: SelectedClothes
): Promise<string> => {
  try {
    const prompt = buildPrompt(clothes);
    if (prompt === "No clothes selected.") {
      throw new Error("Please select at least one clothing item.");
    }
    
    const parts: any[] = [];
    
    // 1. Add user's photo
    const userMimeType = base64Image.substring(base64Image.indexOf(":") + 1, base64Image.indexOf(";"));
    const userImageData = base64Image.split(',')[1];
    parts.push({
      inlineData: {
        data: userImageData,
        mimeType: userMimeType,
      },
    });

    // 2. Add custom clothing images
    for (const item of Object.values(clothes)) {
      if (isCustomItem(item)) {
        const mimeType = item.imageUrl.substring(item.imageUrl.indexOf(":") + 1, item.imageUrl.indexOf(";"));
        const imageData = item.imageUrl.split(',')[1];
        parts.push({
          inlineData: {
            data: imageData,
            mimeType: mimeType,
          },
        });
      }
    }
    
    // 3. Add the text prompt
    parts.push({ text: prompt });


    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: { parts: parts },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error('Image generation failed. No image part in response.');

  } catch (error) {
    console.error('Error generating outfit:', error);
    if (error instanceof Error) {
        return Promise.reject(error.message);
    }
    return Promise.reject('An unknown error occurred during image generation.');
  }
};