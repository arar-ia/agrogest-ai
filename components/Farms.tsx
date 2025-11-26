import React, { useState } from 'react';
import { Fazenda } from '../types';
import { Plus, MapPin, Wheat } from 'lucide-react';
import { StorageService } from '../services/storageService';

interface FarmsProps {
  fazendas: Fazenda[];
  onUpdate: () => void;
}

export const Farms: React.FC<FarmsProps> = ({ fazendas, onUpdate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    localizacao: '',
    tamanho: '',
    culturaPrincipal: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await StorageService.addFazenda({
        nome: formData.nome,
        localizacao: formData.localizacao,
        tamanho: Number(formData.tamanho),
        culturaPrincipal: formData.culturaPrincipal
      });
      setIsModalOpen(false);
      setFormData({ nome: '', localizacao: '', tamanho: '', culturaPrincipal: '' });
      onUpdate();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-agro-dark">Gerenciar Fazendas</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-agro-light hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={20} />
          Nova Fazenda
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {fazendas.map(fazenda => (
          <div key={fazenda.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <h3 className="text-xl font-bold text-gray-800 mb-2">{fazenda.nome}</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-gray-400" />
                {fazenda.localizacao}
              </div>
              <div className="flex items-center gap-2">
                <Wheat size={16} className="text-gray-400" />
                {fazenda.culturaPrincipal}
              </div>
              <div className="pt-4 border-t border-gray-50 mt-4 flex justify-between items-center">
                <span className="text-xs text-gray-400">Tamanho Total</span>
                <span className="font-semibold text-agro-dark text-lg">{fazenda.tamanho} ha</span>
              </div>
            </div>
          </div>
        ))}
        {fazendas.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">Nenhuma fazenda cadastrada.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">Cadastrar Nova Fazenda</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Fazenda</label>
                <input
                  required
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-agro-light/50"
                  value={formData.nome}
                  onChange={e => setFormData({...formData, nome: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Localização</label>
                <input
                  required
                  type="text"
                  placeholder="Cidade, Estado"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-agro-light/50"
                  value={formData.localizacao}
                  onChange={e => setFormData({...formData, localizacao: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tamanho (ha)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-agro-light/50"
                    value={formData.tamanho}
                    onChange={e => setFormData({...formData, tamanho: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cultura</label>
                  <input
                    required
                    type="text"
                    placeholder="Ex: Soja"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-agro-light/50"
                    value={formData.culturaPrincipal}
                    onChange={e => setFormData({...formData, culturaPrincipal: e.target.value})}
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 bg-agro-light hover:bg-green-600 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Salvando...' : 'Salvar Fazenda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};