
import React, { useState } from 'react';
import { UploadIcon, DownloadIcon, MaximizeIcon, XIcon } from './Icons';

interface DisplayPanelProps {
  userImage: string | null;
  generatedImage: string | null;
  isLoading: boolean;
  error: string | null;
}

const ImageZoomModal: React.FC<{ src: string; onClose: () => void }> = ({ src, onClose }) => (
  <div 
    className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-md"
    onClick={onClose}
  >
    <button 
      onClick={onClose} 
      className="absolute top-4 right-4 text-white p-2 rounded-full bg-black/30 hover:bg-black/50 transition-colors"
      aria-label="Close zoomed image"
    >
      <XIcon className="w-8 h-8" />
    </button>
    <div className="relative max-w-[90vw] max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
      <img src={src} alt="Zoomed in generated outfit" className="max-w-full max-h-full object-contain rounded-lg" />
    </div>
  </div>
);

const ImageDisplay: React.FC<{ 
  src: string; 
  alt: string; 
  title: string; 
  isZoomable?: boolean;
  onZoom?: () => void;
  onDownload?: () => void;
}> = ({ src, alt, title, isZoomable = false, onZoom, onDownload }) => (
    <div className="w-full md:w-1/2 p-2 flex flex-col">
        <h3 className="text-center text-lg font-semibold text-gray-300 mb-2">{title}</h3>
        <div className="relative aspect-w-9 aspect-h-16 bg-gray-800 rounded-lg overflow-hidden shadow-lg group">
            <img src={src} alt={alt} className="w-full h-full object-contain" />
             {isZoomable && (
              <div 
                onClick={onZoom} 
                className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center cursor-pointer"
                aria-label="Zoom in on image"
              >
                <MaximizeIcon className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            )}
        </div>
        {onDownload && (
          <button 
            onClick={onDownload}
            className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition-colors"
            aria-label="Download generated image"
          >
            <DownloadIcon className="mr-2 h-5 w-5" />
            <span>Download</span>
          </button>
        )}
    </div>
);


const LoadingOverlay: React.FC = () => (
    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
      <div className="w-16 h-16 border-4 border-t-cyan-400 border-gray-600 rounded-full animate-spin"></div>
      <p className="mt-4 text-xl font-semibold text-white">Creating your new look...</p>
      <p className="text-gray-400">This may take a moment.</p>
    </div>
);

export const DisplayPanel: React.FC<DisplayPanelProps> = ({ userImage, generatedImage, isLoading, error }) => {
  const [isZoomed, setIsZoomed] = useState(false);

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'virtual-wardrobe-outfit.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="w-full md:w-2/3 xl:w-3/4 p-6 flex items-center justify-center relative">
      {isZoomed && generatedImage && (
        <ImageZoomModal src={generatedImage} onClose={() => setIsZoomed(false)} />
      )}

      {isLoading && <LoadingOverlay />}

      {error && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-red-500/90 text-white p-3 rounded-lg shadow-lg z-20">
          <p><span className="font-bold">Error:</span> {error}</p>
        </div>
      )}

      {!userImage ? (
        <div className="text-center text-gray-500">
          <UploadIcon className="mx-auto h-24 w-24 mb-4" />
          <h2 className="text-3xl font-bold text-gray-400">Upload a Photo</h2>
          <p className="mt-2">Upload a photo of yourself to get started.</p>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col md:flex-row items-center justify-center gap-4">
          <ImageDisplay src={userImage} alt="Original user photo" title="Original" />
          {generatedImage && (
            <ImageDisplay 
              src={generatedImage} 
              alt="Generated outfit" 
              title="New Look" 
              isZoomable={true}
              onZoom={() => setIsZoomed(true)}
              onDownload={handleDownload}
            />
          )}
        </div>
      )}
    </div>
  );
};
