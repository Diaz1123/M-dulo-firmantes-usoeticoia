import { OrcidProfile } from "../types";

export function validateORCIDFormat(orcid: string): boolean {
  return /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(orcid);
}

export function formatORCID(value: string): string {
  const digits = value.replace(/[^0-9X]/gi, '').toUpperCase();
  const parts = [];
  for (let i = 0; i < Math.min(digits.length, 16); i += 4) {
    parts.push(digits.slice(i, i + 4));
  }
  return parts.join('-');
}

export const fetchOrcidProfile = async (orcid: string): Promise<OrcidProfile> => {
  try {
    const response = await fetch(`https://pub.orcid.org/v3.0/${orcid}/person`, {
      headers: {
        'Accept': 'application/json'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      
      const givenNames = data?.name?.['given-names']?.value || '';
      const familyName = data?.name?.['family-name']?.value || '';
      const creditName = data?.name?.['credit-name']?.value || null;
      
      const displayName = creditName || [givenNames, familyName].filter(Boolean).join(' ');
      
      return {
        name: displayName || 'Nombre no público',
        isNamePublic: !!displayName,
        orcid: orcid,
        profileUrl: `https://orcid.org/${orcid}`
      };
    } else if (response.status === 404) {
      throw new Error('ORCID no encontrado');
    } else {
      throw new Error('Error al verificar');
    }
  } catch (error) {
    // Handling CORS issues which are common with ORCID public API from browser
    // In a production app, this should go through a proxy
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
       throw new Error('Error de conexión (CORS). Verifica manualmente.');
    }
    throw error;
  }
};