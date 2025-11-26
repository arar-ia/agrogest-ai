import React, { useState } from 'react';
import { Fazenda, Talhao } from '../types';
import { Plus, Droplets, Map } from 'lucide-react';
import { StorageService } from '../services/storageService';

interface FieldsProps {
  fazendas: Fazenda[];
  talhoes: Talhao[];
  onUpdate: () => void;
}

export const Fields: React.FC<FieldsProps> = ({ fazendas, talhoes, onUpdate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fazendaId: fazendas.length > 0 ? fazendas[0].id : '',
    nome: '',
    area: '',
    cultura: '',
    irrigado: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fazendaId) return;

    setIsLoading(true);
    try {
      await StorageService.addTalhao({
        fazendaId: formData.fazendaId,
        nome: formData.nome,
        area: Number(formData.area),
        cultura: formData.cultura,
        irrigado: formData.irrigado
      });
      setIsModalOpen(false);
      setFormData({ ...formData, nome: '', area: '', cultura: '' });
      onUpdate();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getFazendaName = (id: string) => fazendas.find(f => f.id === id)?.nome || 'Desconhecida';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-agro-dark">Gerenciar Talhões</h2>
        <button
          onClick={() => {
            if (fazendas.length === 0) {
              alert("Cadastre uma fazenda antes de criar talhões.");
              return;
            }
            setIsModalOpen(true);
          }}
          className="bg-agro-light hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={20} />
          Novo Talhão
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-sm">
              <th className="p-4 font-semibold">Nome / ID</th>
              <th className="p-4 font-semibold">Fazenda</th>
              <th className="p-4 font-semibold">Cultura</th>
              <th className="p-4 font-semibold">Área (ha)</th>
              <th className="p-4 font-semibold text-center">Irrigação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {talhoes.map(talhao => (
              <tr key={talhao.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-50 rounded-lg text-agro-dark">
                      <Map size={18} />
                    </div>
                    <span className="font-medium text-gray-900">{talhao.nome}</span>
                  </div>
                </td>
                <td className="p-4 text-gray-600">{getFazendaName(talhao.fazendaId)}</td>
                <td className="p-4">
                  <span className="inline-block px-2 py-1 bg-gray-100 rounded text-xs text-gray-700 font-medium">
                    {talhao.cultura}
                  </span>
                </td>
                <td className="p-4 text-gray-600 font-mono">{talhao.area}</td>
                <td className="p-4 text-center">
                  {talhao.irrigado ? (
                    <span className="inline-flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-full text-xs font-medium">
                      <Droplets size={12} /> Sim
                    </span>
                  ) : (
                    <span className="text-gray-400 text-xs">-</span>
                  )}
                </td>
              </tr>
            ))}
            {talhoes.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-400">
                  Nenhum talhão cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

       {/* Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">Novo Talhão</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fazenda</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-agro-light/50"
                  value={formData.fazendaId}
                  onChange={e => setFormData({...formData, fazendaId: e.target.value})}
                >
                  {fazendas.map(f => (
                    <option key={f.id} value={f.id}>{f.nome}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Talhão</label>
                <input
                  required
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-agro-light/50"
                  value={formData.nome}
                  onChange={e => setFormData({...formData, nome: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Área (ha)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-agro-light/50"
                    value={formData.area}
                    onChange={e => setFormData({...formData, area: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cultura</label>
                  <input
                    required
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-agro-light/50"
                    value={formData.cultura}
                    onChange={e => setFormData({...formData, cultura: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="irrigado"
                  className="w-4 h-4 text-agro-light rounded focus:ring-agro-light"
                  checked={formData.irrigado}
                  onChange={e => setFormData({...formData, irrigado: e.target.checked})}
                />
                <label htmlFor="irrigado" className="text-sm text-gray-700">Possui sistema de irrigação</label>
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
                  {isLoading ? 'Salvando...' : 'Salvar Talhão'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};