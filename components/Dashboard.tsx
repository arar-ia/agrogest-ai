import React from 'react';
import { Fazenda, Talhao, Diagnostico } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { MapPin, Droplets, AlertTriangle, CheckCircle } from 'lucide-react';

interface DashboardProps {
  fazendas: Fazenda[];
  talhoes: Talhao[];
  diagnosticos: Diagnostico[];
}

export const Dashboard: React.FC<DashboardProps> = ({ fazendas, talhoes, diagnosticos }) => {
  
  const totalArea = fazendas.reduce((acc, f) => acc + f.tamanho, 0);
  const totalIrrigado = talhoes.filter(t => t.irrigado).reduce((acc, t) => acc + t.area, 0);
  
  const culturaStats = talhoes.reduce((acc: any, curr) => {
    acc[curr.cultura] = (acc[curr.cultura] || 0) + curr.area;
    return acc;
  }, {});

  const pieData = Object.keys(culturaStats).map(key => ({
    name: key,
    value: culturaStats[key]
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#38B76A'];

  const recentDiagnosis = diagnosticos.slice(0, 3);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-agro-dark">Visão Geral</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total de Fazendas</p>
              <h3 className="text-3xl font-bold text-agro-dark">{fazendas.length}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <MapPin size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 mb-1">Área Total (ha)</p>
              <h3 className="text-3xl font-bold text-agro-dark">{totalArea}</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-agro-light">
              <MapPin size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 mb-1">Área Irrigada (ha)</p>
              <h3 className="text-3xl font-bold text-agro-dark">{totalIrrigado}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-400">
              <Droplets size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 mb-1">Diagnósticos Realizados</p>
              <h3 className="text-3xl font-bold text-agro-dark">{diagnosticos.length}</h3>
            </div>
            <div className="p-2 bg-orange-50 rounded-lg text-orange-500">
              <AlertTriangle size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4 text-agro-dark">Distribuição de Culturas (ha)</h3>
          <div className="h-64 w-full">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pieData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#38B76A" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                Sem dados de talhões cadastrados.
              </div>
            )}
          </div>
        </div>

        {/* Recent Diagnoses */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-agro-dark">Últimos Diagnósticos</h3>
          <div className="space-y-4">
            {recentDiagnosis.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Nenhum diagnóstico recente.</p>
            ) : (
              recentDiagnosis.map(diag => (
                <div key={diag.id} className="flex gap-3 items-center p-3 hover:bg-gray-50 rounded-lg border border-transparent hover:border-gray-200 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0">
                    <img src={diag.imagemData} alt="Diagnóstico" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{diag.resultado.problema}</p>
                    <div className="flex items-center gap-2">
                       <span className={`text-xs px-2 py-0.5 rounded-full ${
                        diag.resultado.problema.toLowerCase() === 'saudável' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {Math.round(diag.resultado.probabilidade)}%
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(diag.data).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};