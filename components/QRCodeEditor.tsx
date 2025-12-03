import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Download, Wand2, Loader2, Link as LinkIcon, Type, Image as ImageIcon } from 'lucide-react';
import { suggestTitle } from '../services/geminiService';
import { generateHighResQRCode, downloadDataUrl } from '../utils/canvasUtils';

export const QRCodeEditor: React.FC = () => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [qrPreview, setQrPreview] = useState<string>('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Generate a live low-res preview whenever inputs change
  useEffect(() => {
    if (!url) {
      setQrPreview('');
      return;
    }
    const generatePreview = async () => {
      try {
        const dataUrl = await QRCode.toDataURL(url, {
          width: 400,
          margin: 1,
          color: { dark: '#000000', light: '#FFFFFF' }
        });
        setQrPreview(dataUrl);
      } catch (e) {
        console.error(e);
      }
    };
    // Debounce slightly
    const timeout = setTimeout(generatePreview, 300);
    return () => clearTimeout(timeout);
  }, [url]);

  const handleAiSuggest = async () => {
    if (!url) return;
    setIsGeneratingAi(true);
    try {
      const suggestion = await suggestTitle(url);
      setTitle(suggestion);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleDownload = async () => {
    if (!url || !title) return;
    setIsDownloading(true);
    try {
      const highResUrl = await generateHighResQRCode(url, title);
      downloadDataUrl(highResUrl, `qrcode-${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.png`);
    } catch (e) {
      alert("Erro ao gerar imagem. Tente novamente.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 w-full max-w-6xl mx-auto p-4 sm:p-8">
      {/* Left Column: Controls */}
      <div className="flex-1 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            Gerador de QR Code
          </h1>
          <p className="text-slate-400">
            Crie artes para redes sociais ou impressão em 1080x1080px.
          </p>
        </div>

        <div className="space-y-6 bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
          {/* URL Input */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
              <LinkIcon className="w-4 h-4 text-blue-400" />
              URL de Destino
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://seu-site.com"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-white placeholder-slate-500 transition-all"
            />
          </div>

          {/* Title Input */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <Type className="w-4 h-4 text-emerald-400" />
                Título (Legenda)
              </label>
              <button
                onClick={handleAiSuggest}
                disabled={!url || isGeneratingAi}
                className="text-xs flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isGeneratingAi ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Wand2 className="w-3 h-3" />
                )}
                Sugerir com IA
              </button>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="EX: ACESSE MEU CARDÁPIO"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none text-white placeholder-slate-500 transition-all uppercase"
              maxLength={30}
            />
            <p className="text-xs text-slate-500 text-right">
              {title.length}/30 caracteres
            </p>
          </div>
        </div>

        <button
          onClick={handleDownload}
          disabled={!url || !title || isDownloading}
          className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold rounded-xl shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 text-lg"
        >
          {isDownloading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Download className="w-5 h-5" />
          )}
          Baixar Imagem (1080x1080)
        </button>
      </div>

      {/* Right Column: Live Preview */}
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-800/30 rounded-3xl border border-slate-700 p-8 min-h-[400px]">
        <div className="mb-4 flex items-center gap-2 text-slate-400">
          <ImageIcon className="w-4 h-4" />
          <span className="text-sm font-medium tracking-wide uppercase">Preview</span>
        </div>
        
        {/* The visual representation of the final image */}
        <div className="relative group shadow-2xl shadow-black/50">
          <div 
            className="w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] bg-white rounded-sm flex flex-col items-center p-6 sm:p-8"
            style={{ aspectRatio: '1/1' }}
          >
            {/* QR Area */}
            <div className="flex-1 flex items-center justify-center w-full">
              {qrPreview ? (
                <img 
                  src={qrPreview} 
                  alt="QR Preview" 
                  className="w-full h-full object-contain"
                  style={{ imageRendering: 'pixelated' }} 
                />
              ) : (
                <div className="w-full h-full bg-slate-100 rounded flex items-center justify-center border-2 border-dashed border-slate-300">
                  <span className="text-slate-400 text-sm">Aguardando URL...</span>
                </div>
              )}
            </div>
            
            {/* Text Area */}
            <div className="h-16 flex items-center justify-center w-full mt-2">
              <span className="text-black font-bold text-center leading-tight break-words uppercase" style={{ fontSize: '1.5rem', fontFamily: 'Inter, sans-serif' }}>
                {title || "SEU TÍTULO AQUI"}
              </span>
            </div>
          </div>
        </div>
        
        <p className="mt-6 text-sm text-slate-500 text-center max-w-xs">
          O arquivo final será gerado em alta definição (1080x1080px) perfeito para posts no Instagram ou impressão.
        </p>
      </div>
    </div>
  );
};
