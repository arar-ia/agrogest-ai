import React, { useState, useRef } from 'react';
import { Diagnostico, DiagnosticoResult } from '../types';
import { Upload, Camera, AlertTriangle, CheckCircle, Info, Loader2 } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { StorageService } from '../services/storageService';

interface DiagnosisProps {
  onUpdate: () => void;
  diagnosticos: Diagnostico[];
}

export const Diagnosis: React.FC<DiagnosisProps> = ({ onUpdate, diagnosticos }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<DiagnosticoResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("A imagem deve ter no máximo 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const analysisResult = await GeminiService.analisarImagem(selectedImage);
      setResult(analysisResult);

      // Save to history
      const newDiagnosis: Diagnostico = {
        id: crypto.randomUUID(),
        imagemData: selectedImage,
        resultado: analysisResult,
        data: new Date().toISOString()
      };
      
      await StorageService.addDiagnostico(newDiagnosis);
      onUpdate();

    } catch (err) {
      setError("Falha ao analisar a imagem. Tente novamente ou use uma imagem mais clara.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-agro-dark">Diagnóstico por IA</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="space-y-4">
          <div 
            className={`
              border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center h-80 transition-colors
              ${selectedImage ? 'border-agro-light bg-green-50/30' : 'border-gray-300 hover:border-agro-light/50 bg-gray-50'}
            `}
          >
            {selectedImage ? (
              <div className="relative w-full h-full">
                <img src={selectedImage} alt="Preview" className="w-full h-full object-contain rounded-lg" />
                <button 
                  onClick={() => { setSelectedImage(null); setResult(null); }}
                  className="absolute top-2 right-2 bg-white/80 p-1 rounded-full shadow-sm hover:bg-white text-gray-700"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-agro-dark">
                  <Camera size={32} />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Upload da Imagem</h3>
                  <p className="text-sm text-gray-500 mt-1">Carregue uma foto da folha ou área afetada</p>
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
                >
                  Selecionar Arquivo
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </div>
            )}
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!selectedImage || isAnalyzing || !!result}
            className={`
              w-full py-3 px-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all
              ${!selectedImage || isAnalyzing ? 'bg-gray-400 cursor-not-allowed' : 'bg-agro-light hover:bg-green-600 shadow-md'}
            `}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="animate-spin" /> Analisando...
              </>
            ) : result ? (
              <>
                <CheckCircle /> Análise Concluída
              </>
            ) : (
              <>
                <Upload size={20} /> Realizar Diagnóstico
              </>
            )}
          </button>
          
          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
              <AlertTriangle size={18} />
              {error}
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {result ? (
            <div className="bg-white rounded-xl shadow-lg border-t-4 border-agro-light p-6 animate-fade-in">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{result.problema}</h3>
                  <p className="text-sm text-gray-500">Probabilidade: <span className="font-bold text-agro-dark">{Math.round(result.probabilidade)}%</span></p>
                </div>
                <div className={`p-3 rounded-full ${result.problema.toLowerCase() === 'saudável' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                  {result.problema.toLowerCase() === 'saudável' ? <CheckCircle size={32} /> : <AlertTriangle size={32} />}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Info size={18} /> Análise
                </h4>
                <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg">
                  {result.explicacao}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Recomendações</h4>
                <ul className="space-y-2">
                  {result.recomendacoes.map((rec, idx) => (
                    <li key={idx} className="flex gap-3 text-gray-700">
                      <span className="flex-shrink-0 w-6 h-6 bg-agro-light text-white rounded-full flex items-center justify-center text-xs font-bold">
                        {idx + 1}
                      </span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 border border-gray-100 rounded-xl bg-white p-8">
              <StethoscopeIllustration />
              <p className="mt-4 font-medium">Os resultados da IA aparecerão aqui</p>
              <p className="text-sm mt-2 max-w-xs">A inteligência artificial analisará sua imagem para detectar pragas, doenças ou deficiências.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* History (Mini) */}
      <div className="mt-12 pt-8 border-t border-gray-200">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Histórico Recente</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {diagnosticos.map(d => (
            <div key={d.id} className="relative group rounded-lg overflow-hidden aspect-square border border-gray-200 cursor-pointer" onClick={() => { setSelectedImage(d.imagemData); setResult(d.resultado); }}>
              <img src={d.imagemData} alt="Histórico" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-white text-xs font-bold truncate">{d.resultado.problema}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StethoscopeIllustration = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.8 2.3A.3.3 0 0 0 5 2.5h14a.2.2 0 0 0 .2-.2V2a.2.2 0 0 0-.2-.2H5a.2.2 0 0 0-.2.2zM8 5v5a6 6 0 0 0 12 0V5" />
    <path d="M14 10a2 2 0 1 1-4 0" />
    <path d="M12 12v6" />
    <path d="M12 18a3 3 0 1 0 0 6 3 3 0 1 0 0-6" />
  </svg>
);