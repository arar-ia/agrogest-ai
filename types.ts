export interface Fazenda {
  id: string;
  nome: string;
  localizacao: string;
  tamanho: number; // hectares
  culturaPrincipal: string;
}

export interface Talhao {
  id: string;
  fazendaId: string;
  nome: string;
  area: number; // hectares
  cultura: string;
  irrigado: boolean;
}

export interface DiagnosticoResult {
  problema: string; // "saudável", "praga", "doença", "deficiência"
  probabilidade: number; // 0-100
  explicacao: string;
  recomendacoes: string[];
}

export interface Diagnostico {
  id: string;
  imagemData: string; // Base64 (simplified for MVP)
  resultado: DiagnosticoResult;
  data: string;
}

export interface MensagemChat {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type ViewState = 'dashboard' | 'fazendas' | 'talhoes' | 'diagnostico' | 'chat';