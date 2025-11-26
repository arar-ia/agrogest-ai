import { Fazenda, Talhao, Diagnostico } from '../types';

// Keys for LocalStorage
const KEYS = {
  FAZENDAS: 'agrogest_fazendas',
  TALHOES: 'agrogest_talhoes',
  DIAGNOSTICOS: 'agrogest_diagnosticos'
};

// Initial Mock Data
const MOCK_FAZENDAS: Fazenda[] = [
  { id: '1', nome: 'Fazenda Santa Rita', localizacao: 'Mato Grosso, BR', tamanho: 1200, culturaPrincipal: 'Soja' },
  { id: '2', nome: 'Sítio Esperança', localizacao: 'Paraná, BR', tamanho: 45, culturaPrincipal: 'Milho' }
];

const MOCK_TALHOES: Talhao[] = [
  { id: '101', fazendaId: '1', nome: 'Setor A - Norte', area: 300, cultura: 'Soja', irrigado: true },
  { id: '102', fazendaId: '1', nome: 'Setor B - Sul', area: 450, cultura: 'Soja', irrigado: false },
  { id: '201', fazendaId: '2', nome: 'Talhão Único', area: 40, cultura: 'Milho', irrigado: false }
];

// Helper to simulate delay and async behavior of a backend
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const StorageService = {
  // --- Fazendas ---
  getFazendas: async (): Promise<Fazenda[]> => {
    await delay(200);
    const stored = localStorage.getItem(KEYS.FAZENDAS);
    if (!stored) {
      localStorage.setItem(KEYS.FAZENDAS, JSON.stringify(MOCK_FAZENDAS));
      return MOCK_FAZENDAS;
    }
    return JSON.parse(stored);
  },

  addFazenda: async (fazenda: Omit<Fazenda, 'id'>): Promise<Fazenda> => {
    await delay(300);
    const fazendas = await StorageService.getFazendas();
    const novaFazenda: Fazenda = { ...fazenda, id: crypto.randomUUID() };
    const updated = [...fazendas, novaFazenda];
    localStorage.setItem(KEYS.FAZENDAS, JSON.stringify(updated));
    return novaFazenda;
  },

  // --- Talhões ---
  getTalhoes: async (): Promise<Talhao[]> => {
    await delay(200);
    const stored = localStorage.getItem(KEYS.TALHOES);
    if (!stored) {
      localStorage.setItem(KEYS.TALHOES, JSON.stringify(MOCK_TALHOES));
      return MOCK_TALHOES;
    }
    return JSON.parse(stored);
  },

  addTalhao: async (talhao: Omit<Talhao, 'id'>): Promise<Talhao> => {
    await delay(300);
    const talhoes = await StorageService.getTalhoes();
    const novoTalhao: Talhao = { ...talhao, id: crypto.randomUUID() };
    const updated = [...talhoes, novoTalhao];
    localStorage.setItem(KEYS.TALHOES, JSON.stringify(updated));
    return novoTalhao;
  },

  // --- Diagnósticos ---
  getDiagnosticos: async (): Promise<Diagnostico[]> => {
    await delay(200);
    const stored = localStorage.getItem(KEYS.DIAGNOSTICOS);
    return stored ? JSON.parse(stored) : [];
  },

  addDiagnostico: async (diagnostico: Diagnostico): Promise<void> => {
    const list = await StorageService.getDiagnosticos();
    // Keep only last 20 to save LocalStorage space since images are heavy
    const updated = [diagnostico, ...list].slice(0, 20);
    localStorage.setItem(KEYS.DIAGNOSTICOS, JSON.stringify(updated));
  }
};