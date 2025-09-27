import React, { useState, useCallback } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { DisplayPanel } from './components/DisplayPanel';
import { type SelectedClothes } from './types';
import { generateOutfit } from './services/geminiService';

const App: React.FC = () => {
  const [userImage, setUserImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [selectedClothes, setSelectedClothes] = useState<SelectedClothes>({
    top: null,
    bottom: null,
    shoes: null,
    dress: null,
    bikini: null,
    sleepwear: null,
    lingerie: null,
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (base64: string) => {
    setUserImage(base64);
    setGeneratedImage(null); 
    setError(null);
  };
  
  const handleReset = useCallback(() => {
    setUserImage(null);
    setGeneratedImage(null);
    setSelectedClothes({ 
        top: null, bottom: null, shoes: null, dress: null, 
        bikini: null, sleepwear: null, lingerie: null 
    });
    setIsLoading(false);
    setError(null);
  }, []);

  const handleTryOn = async () => {
    if (!userImage) {
      setError("Please upload an image first.");
      return;
    }
    if (!Object.values(selectedClothes).some(item => item !== null)) {
      setError("Please select at least one clothing item.");
      return;
    }

    setIsLoading(true);
    setGeneratedImage(null);
    setError(null);

    try {
      const newImage = await generateOutfit(userImage, selectedClothes);
      setGeneratedImage(newImage);
    } catch (err: any) {
        setError(err.toString());
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-900 font-sans">
        <ControlPanel 
            onImageUpload={handleImageUpload}
            onTryOn={handleTryOn}
            onReset={handleReset}
            selectedClothes={selectedClothes}
            setSelectedClothes={setSelectedClothes}
            isLoading={isLoading}
            userImage={userImage}
        />
        <DisplayPanel
            userImage={userImage}
            generatedImage={generatedImage}
            isLoading={isLoading}
            error={error}
        />
    </div>
  );
};

export default App;
