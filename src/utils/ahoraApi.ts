import { getAuthHeaders } from './authHeader';
import { assertOk } from './api';

export type AhoraValue = string | string[] | number;
export type AhoraData = Record<string, Record<string, AhoraValue>>;
export type AhoraResponse = { datos: AhoraData; updatedAt: string | null };

const AHORA_URL = `${process.env.NEXT_PUBLIC_API_URL}/ahora`;

export const fetchAhora = async (): Promise<AhoraResponse> => {
  const response = await fetch(AHORA_URL);
  await assertOk(response, 'No se pudo cargar "Ahora".');
  return response.json();
};

export const updateAhora = async (datos: AhoraData): Promise<AhoraResponse> => {
  const response = await fetch(AHORA_URL, {
    method: 'PUT',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ datos }),
  });
  await assertOk(response, 'No se pudo guardar "Ahora".');
  return response.json();
};
