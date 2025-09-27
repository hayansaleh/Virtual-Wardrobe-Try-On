import React, { useState } from 'react';
import { CLOTHING_DATA } from '../constants';
import { ClothingCategory, type ClothingItem, type SelectedClothes } from '../types';
import { UploadIcon, SparklesIcon, XIcon, ShirtIcon } from './Icons';

interface ControlPanelProps {
  onImageUpload: (base64: string) => void;
  onTryOn: () => void;
  onReset: () => void;
  selectedClothes: SelectedClothes;
  setSelectedClothes: React.Dispatch<React.SetStateAction<SelectedClothes>>;
  isLoading: boolean;
  userImage: string | null;
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

const ClothingCategorySection: React.FC<{
  category: ClothingCategory;
  items: ClothingItem[];
  selectedItem: ClothingItem | null;
  onSelect: (item: ClothingItem) => void;
}> = ({ category, items, selectedItem, onSelect }) => (
  <div>
    <h3 className="text-xl font-semibold text-cyan-300 mb-3">{category}</h3>
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-3">
      {items.map((item) => (
        <div
          key={item.id}
          onClick={() => onSelect(item)}
          className={`cursor-pointer rounded-lg overflow-hidden border-2 transition-all duration-200 ${
            selectedItem?.id === item.id ? 'border-cyan-400 scale-105' : 'border-gray-600 hover:border-cyan-500'
          }`}
        >
          <img src={item.imageUrl} alt={item.name} className="w-full h-20 object-cover" />
          <p className="text-xs text-center p-1 bg-gray-700/50">{item.name}</p>
        </div>
      ))}
    </div>
  </div>
);

const CustomUploader: React.FC<{
  label: string;
  category: ClothingCategory;
  selectedItem: ClothingItem | null;
  onSelect: (item: ClothingItem) => void;
}> = ({ label, category, selectedItem, onSelect }) => {
  const isSelectedCustom = selectedItem && selectedItem.id > 1000;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file);
      const newItem: ClothingItem = {
        id: Date.now(),
        name: `Custom ${label}`,
        description: '', // Always start with an empty description for a new upload.
        imageUrl: base64,
        category: category,
      };
      onSelect(newItem);
    }
  };

  const handleDescriptionChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newDescription = event.target.value;
    if (isSelectedCustom && selectedItem) {
      const updatedItem: ClothingItem = { ...selectedItem, description: newDescription };
      onSelect(updatedItem);
    }
  };

  const handleRemove = () => {
    if (isSelectedCustom && selectedItem) {
      onSelect(selectedItem); // This toggles it off in the parent's handleSelect
    }
  };
  
  const currentImageUrl = isSelectedCustom ? selectedItem.imageUrl : null;
  const currentDescription = isSelectedCustom ? selectedItem.description : '';

  return (
    <div>
      <h4 className="text-lg font-medium text-cyan-400 mb-2 flex justify-between items-center">
        {label}
        {isSelectedCustom && (
          <button onClick={handleRemove} className="p-1 rounded-full hover:bg-gray-700 transition-colors" aria-label={`Remove custom ${label}`}>
            <XIcon className="w-4 h-4 text-red-400" />
          </button>
        )}
      </h4>
      <div className={`p-3 rounded-lg border-2 ${isSelectedCustom ? 'border-cyan-400' : 'border-gray-600'} transition-colors`}>
        <div className="flex items-start sm:items-center gap-4 flex-col sm:flex-row">
          <label htmlFor={`custom-${category}-upload`} className="cursor-pointer flex-shrink-0">
            {currentImageUrl ? (
              <img src={currentImageUrl} alt={`Custom ${label}`} className="w-24 h-24 object-cover rounded-md" />
            ) : (
              <div className="w-24 h-24 bg-gray-700 rounded-md flex items-center justify-center hover:bg-gray-600 transition-colors">
                <UploadIcon className="w-8 h-8 text-gray-500" />
              </div>
            )}
          </label>
          <input id={`custom-${category}-upload`} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          <div className="flex-grow w-full">
            <textarea
              placeholder={`Describe the ${label.toLowerCase()}... (e.g., 'a red floral dress')`}
              rows={3}
              className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-cyan-500 focus:border-cyan-500 disabled:bg-gray-800/50 disabled:cursor-not-allowed"
              value={currentDescription}
              onChange={handleDescriptionChange}
              disabled={!isSelectedCustom}
              aria-label={`Description for custom ${label}`}
            />
            <p className="text-xs text-gray-500 mt-1">
              {isSelectedCustom ? 'Edit the description above.' : 'Upload an image to start.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const CustomClothingSection: React.FC<{
  selectedClothes: SelectedClothes;
  onSelect: (item: ClothingItem) => void;
}> = ({ selectedClothes, onSelect }) => {
  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-400">Upload your own clothing images and provide a short description for the AI.</p>
      <CustomUploader label="Top" category={ClothingCategory.TOPS} selectedItem={selectedClothes.top} onSelect={onSelect} />
      <CustomUploader label="Bottom" category={ClothingCategory.BOTTOMS} selectedItem={selectedClothes.bottom} onSelect={onSelect} />
      <CustomUploader label="Dress" category={ClothingCategory.DRESS} selectedItem={selectedClothes.dress} onSelect={onSelect} />
      <CustomUploader label="Bikini" category={ClothingCategory.BIKINI} selectedItem={selectedClothes.bikini} onSelect={onSelect} />
      <CustomUploader label="Sleep wear" category={ClothingCategory.SLEEPWEAR} selectedItem={selectedClothes.sleepwear} onSelect={onSelect} />
      <CustomUploader label="Lingerie" category={ClothingCategory.LINGERIE} selectedItem={selectedClothes.lingerie} onSelect={onSelect} />
      <CustomUploader label="Shoes" category={ClothingCategory.SHOES} selectedItem={selectedClothes.shoes} onSelect={onSelect} />
    </div>
  );
};

const TABS = [ClothingCategory.TOPS, ClothingCategory.BOTTOMS, ClothingCategory.SHOES, ClothingCategory.CUSTOM];

export const ControlPanel: React.FC<ControlPanelProps> = ({
  onImageUpload,
  onTryOn,
  onReset,
  selectedClothes,
  setSelectedClothes,
  isLoading,
  userImage
}) => {
  const [activeTab, setActiveTab] = useState<ClothingCategory>(ClothingCategory.CUSTOM);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file);
      onImageUpload(base64);
    }
  };
  
  const handleSelect = (item: ClothingItem) => {
    setSelectedClothes(prev => {
        let key: keyof SelectedClothes | null = null;
        let isOnePiece = false;
        
        switch (item.category) {
            case ClothingCategory.TOPS: key = 'top'; break;
            case ClothingCategory.BOTTOMS: key = 'bottom'; break;
            case ClothingCategory.SHOES: key = 'shoes'; break;
            case ClothingCategory.DRESS: key = 'dress'; isOnePiece = true; break;
            case ClothingCategory.BIKINI: key = 'bikini'; isOnePiece = true; break;
            case ClothingCategory.SLEEPWEAR: key = 'sleepwear'; isOnePiece = true; break;
            case ClothingCategory.LINGERIE: key = 'lingerie'; isOnePiece = true; break;
            default: return prev;
        }

        const isCurrentlySelected = prev[key]?.id === item.id;
        const nextState: SelectedClothes = { ...prev };

        // Toggle the item
        nextState[key] = isCurrentlySelected ? null : item;

        // If we just selected an item, apply exclusion rules
        if (!isCurrentlySelected && nextState[key]) {
            if (isOnePiece) {
                nextState.top = null;
                nextState.bottom = null;
                if (key !== 'dress') nextState.dress = null;
                if (key !== 'bikini') nextState.bikini = null;
                if (key !== 'sleepwear') nextState.sleepwear = null;
                if (key !== 'lingerie') nextState.lingerie = null;
            } else if (key === 'top' || key === 'bottom') {
                nextState.dress = null;
                nextState.bikini = null;
                nextState.sleepwear = null;
                nextState.lingerie = null;
            }
        }

        return nextState;
    });
  };

  const isTryOnDisabled = !userImage || (!Object.values(selectedClothes).some(item => item !== null)) || isLoading;

  const getItemsForCategory = (category: ClothingCategory) => {
    return CLOTHING_DATA.filter(item => item.category === category);
  }

  return (
    <div className="w-full md:w-1/3 xl:w-1/4 bg-gray-800/50 backdrop-blur-sm p-6 flex flex-col space-y-6 overflow-y-auto rounded-l-2xl border-r border-gray-700">
      <div className="flex-shrink-0">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          <ShirtIcon className="text-cyan-400" /> Virtual Wardrobe
        </h2>
        <p className="text-gray-400">Create your perfect outfit.</p>
      </div>

      <div className="flex-shrink-0">
        <label htmlFor="image-upload" className="w-full cursor-pointer bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors">
          <UploadIcon className="mr-2" />
          <span>{userImage ? 'Change Your Photo' : 'Upload Your Photo'}</span>
        </label>
        <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        <p className="text-xs text-gray-500 mt-2 text-center">Step 1: Upload a clear, full-body photo.</p>
      </div>
      
      <div className="flex-grow min-h-0 flex flex-col">
        <p className="text-xs text-gray-500 mb-3 text-center">Step 2: Select items to try on.</p>
        <div className="border-b border-gray-600 mb-4 flex-shrink-0">
            <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                {TABS.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`${
                            activeTab === tab
                                ? 'border-cyan-400 text-cyan-300'
                                : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                        } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
                    >
                        {tab}
                    </button>
                ))}
            </nav>
        </div>

        <div className="space-y-6 flex-grow overflow-y-auto pr-2 -mr-2">
           {activeTab === ClothingCategory.CUSTOM ? (
             <CustomClothingSection 
                selectedClothes={selectedClothes}
                onSelect={handleSelect}
             />
           ) : (
            <ClothingCategorySection
              key={activeTab}
              category={activeTab}
              items={getItemsForCategory(activeTab)}
              selectedItem={
                activeTab === ClothingCategory.TOPS ? selectedClothes.top :
                activeTab === ClothingCategory.BOTTOMS ? selectedClothes.bottom :
                selectedClothes.shoes
              }
              onSelect={handleSelect}
            />
           )}
        </div>
      </div>


      <div className="flex-shrink-0 space-y-4">
        <button
          onClick={onTryOn}
          disabled={isTryOnDisabled}
          className="w-full bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-all duration-200 transform hover:scale-105 disabled:scale-100"
        >
          <SparklesIcon className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'Generating...' : 'Generate Outfit'}</span>
        </button>
        <button
          onClick={onReset}
          className="w-full bg-red-500/80 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition-colors"
        >
          <XIcon className="mr-2 h-4 w-4" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
};