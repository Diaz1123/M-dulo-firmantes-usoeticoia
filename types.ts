export interface OrcidProfile {
  name: string;
  isNamePublic: boolean;
  orcid: string;
  profileUrl: string;
  error?: string;
}

export type OrcidStatus = 'idle' | 'checking' | 'valid' | 'invalid' | 'error';

export interface FormData {
  fullName: string;
  email: string;
  orcid: string;
  affiliation: string;
  discipline: string;
  country: string;
  profileUrl: string;
  declaration: string;
  agreedToTerms: boolean;
  publicListing: boolean;
}

export interface GeneratedData {
  meta: {
    id: string;
    created: string;
    status: string;
  };
  personal: {
    fullName: string;
    email: string;
    orcid: string;
    country: string | null;
  };
  professional: {
    affiliation: string;
    discipline: string;
    profileUrl: string | null;
    declaration: string | null;
  };
  badge: {
    downloadHash: string;
    qrCode: string;
  };
  verification: {
    publicUrl: string;
    orcidVerified: boolean;
    orcidRegisteredName: string | null;
  };
  // Flat properties for easier UI access
  fullName: string;
  orcid: string;
  affiliation: string;
  timestamp: string;
  hashShort: string;
  orcidVerified: boolean;
  orcidRegisteredName: string | null;
}

export enum Disciplines {
  ACADEMICO = 'Académico',
  INVESTIGADOR = 'Investigador',
  TECNICO = 'Técnico',
  GESTOR = 'Gestor',
  ESTUDIANTE = 'Estudiante',
  OTRO = 'Otro'
}

export const COUNTRIES = ['Argentina', 'Bolivia', 'Brasil', 'Chile', 'Colombia', 'Costa Rica', 'Cuba', 'Ecuador', 'El Salvador', 'España', 'Guatemala', 'Honduras', 'México', 'Nicaragua', 'Panamá', 'Paraguay', 'Perú', 'Portugal', 'Puerto Rico', 'República Dominicana', 'Uruguay', 'Venezuela', 'Otro'];
