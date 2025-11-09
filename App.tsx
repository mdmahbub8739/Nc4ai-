
import React, { useState, useCallback } from 'react';
import { generateImage } from './services/geminiService';

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 15.586l-4.293-4.293a1 1 0 00-1.414 1.414l6 6a1 1 0 001.414 0l6-6a1 1 0 00-1.414-1.414L12 15.586z" />
    <path d="M12 3a1 1 0 00-1 1v8.586a1 1 0 002 0V4a1 1 0 00-1-1z" />
    <path d="M5 19a1 1 0 001 1h12a1 1 0 001-1v-2a1 1 0 10-2 0v1H7v-1a1 1 0 10-2 0v2z" />
  </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.75.75V9h3.75a.75.75 0 010 1.5H9.75v3.75a.75.75 0 01-1.5 0V10.5H4.5a.75.75 0 010-1.5H8.25V5.25A.75.75 0 019 4.5zM13.5 15a.75.75 0 01.75.75v3.75h3.75a.75.75 0 010 1.5h-3.75v3.75a.75.75 0 01-1.5 0v-3.75H9a.75.75 0 010-1.5h3.75v-3.75a.75.75 0 01.75-.75zM18 4.5a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75zM19.5 9.75a.75.75 0 00-1.5 0v3a.75.75 0 001.5 0v-3zM4.5 15a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3A.75.75 0 014.5 15z" clipRule="evenodd" />
    </svg>
);

const LoadingSpinner: React.FC = () => (
  <div className="flex flex-col items-center justify-center space-y-4">
    <svg className="animate-spin h-12 w-12 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    <p className="text-slate-300 font-medium">Summoning your masterpiece...</p>
  </div>
);

const ImagePlaceholder: React.FC = () => (
    <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 p-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-24 h-24 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-lg font-medium text-center">Your creation will appear here</p>
    </div>
);


const ImageDisplay: React.FC<{ imageUrl: string | null; isLoading: boolean; aspectRatio: string; }> = ({ imageUrl, isLoading, aspectRatio }) => {
  const getAspectRatioClass = (ratio: string): string => {
    const ratios: { [key: string]: string } = {
      '1:1': 'aspect-square',
      '16:9': 'aspect-[16/9]',
      '9:16': 'aspect-[9/16]',
      '4:3': 'aspect-[4/3]',
      '3:4': 'aspect-[3/4]',
    };
    return ratios[ratio] || 'aspect-square';
  }

  return (
    <div className={`w-full max-w-lg ${getAspectRatioClass(aspectRatio)} bg-slate-800/50 rounded-2xl shadow-lg border border-slate-700 flex items-center justify-center overflow-hidden transition-all duration-300`}>
      {isLoading ? (
        <LoadingSpinner />
      ) : imageUrl ? (
        <img src={imageUrl} alt="Generated Art" className="w-full h-full object-cover" />
      ) : (
        <ImagePlaceholder />
      )}
    </div>
  );
};

const styleOptions = ["Photorealistic", "Anime/Manga", "Fantasy Art", "Sci-Fi", "Cyberpunk", "Pixel Art", "Steampunk", "Watercolor", "Abstract"];
const aspectRatioOptions = [
    { value: '1:1', label: 'Square (1:1)' },
    { value: '16:9', label: 'Widescreen (16:9)' },
    { value: '9:16', label: 'Portrait (9:16)' },
    { value: '4:3', label: 'Landscape (4:3)' },
    { value: '3:4', label: 'Tall (3:4)' },
];

export default function App() {
  const [prompt, setPrompt] = useState<string>('a majestic fantasy castle floating in the clouds at sunset');
  const [style, setStyle] = useState<string>(styleOptions[1]);
  const [aspectRatio, setAspectRatio] = useState<any>(aspectRatioOptions[0].value);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateImage = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a description for your image.');
      return;
    }
    setIsLoading(true);
    setImageUrl(null);
    setError(null);

    try {
      const generatedUrl = await generateImage(prompt, style, aspectRatio);
      setImageUrl(generatedUrl);
    } catch (err: unknown) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('An unexpected error occurred. Please try again.');
        }
    } finally {
      setIsLoading(false);
    }
  }, [prompt, style, aspectRatio]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
        
        <header className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                Imagination Studio
            </h1>
            <p className="text-slate-400 mt-2 text-lg">Bring your wildest ideas to life with AI.</p>
        </header>

        <main className="w-full flex flex-col lg:flex-row items-center lg:items-start gap-8 lg:gap-12">
            
            <div className="w-full lg:w-1/2 flex flex-col items-center gap-4">
                <ImageDisplay imageUrl={imageUrl} isLoading={isLoading} aspectRatio={aspectRatio} />
                {imageUrl && !isLoading && (
                    <a
                        href={imageUrl}
                        download="imagination-studio.jpg"
                        className="w-full mt-4 flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg shadow-md transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <DownloadIcon className="w-6 h-6" />
                        Download Image
                    </a>
                )}
            </div>

            <div className="w-full lg:w-1/2 flex flex-col gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="style" className="block text-sm font-medium text-slate-300 mb-2">Art Style</label>
                        <select id="style" value={style} onChange={(e) => setStyle(e.target.value)} disabled={isLoading} className="w-full p-3 bg-slate-800 border-2 border-slate-700 rounded-lg text-slate-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors">
                            {styleOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="aspectRatio" className="block text-sm font-medium text-slate-300 mb-2">Aspect Ratio</label>
                        <select id="aspectRatio" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} disabled={isLoading} className="w-full p-3 bg-slate-800 border-2 border-slate-700 rounded-lg text-slate-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors">
                            {aspectRatioOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                    </div>
                </div>
                
                <div className="flex flex-col gap-2">
                    <label htmlFor="prompt" className="text-lg font-semibold text-slate-300">Describe your vision</label>
                    <textarea
                        id="prompt"
                        rows={4}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., a corgi wearing sunglasses on a skateboard, a city made of glass..."
                        className="w-full p-3 bg-slate-800 border-2 border-slate-700 rounded-lg text-slate-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                        disabled={isLoading}
                    />
                </div>

                {error && (
                    <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
                        <strong className="font-bold">Error: </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}
                
                <button
                    onClick={handleGenerateImage}
                    disabled={isLoading || !prompt.trim()}
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xl font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <SparklesIcon className="w-6 h-6" />
                    {isLoading ? 'Generating...' : 'Generate Image'}
                </button>
            </div>
        </main>

      </div>
    </div>
  );
}
