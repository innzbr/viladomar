export type Status = "disponivel" | "reservada" | "vendida";
export type Category = "Apartamento" | "Garden" | "Cobertura";

export interface Unit {
  id: string; // VM-306
  apto: string; // "306"
  andar: number; // 0 = térreo
  categoria: Category;
  tipo: number;
  posicao: string;
  frente_mar: boolean;
  vagas: number;
  box: string;
  area: number | null;
  preco: number | null;
  status: Status;
}

export interface UnitType {
  nome: string;
  plano: string | null;
  plano2?: string;
  suites: number | null;
  solario?: boolean;
  jardim?: boolean;
}

export interface Inventory {
  empreendimento: {
    nome: string;
    construtora: string;
    registro_incorporacao: string;
    endereco: string;
    lat: number;
    lng: number;
    entrega: string;
    total_unidades: number;
    frente_praia_m: number;
    tabela_data: string;
  };
  contato: { whatsapp: string; telefone: string; email: string };
  cambio: { data: string; BRL: number; USD: number; EUR: number };
  plano_pagamento: { k: string; pct: number; n: number }[];
  tipos: Record<string, UnitType>;
  unidades: Unit[];
}

export type Currency = "BRL" | "EUR" | "USD";
