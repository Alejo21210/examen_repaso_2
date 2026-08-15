import { http } from "./http";
    
export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type Gates = { 
    id: number; 
    code: string;
    terminal: string;
    is_available: boolean; 
};

export async function listGatesApi() {
  const { data } = await http.get<Paginated<Gates>>("/api/gates/");
  return data; // { count, next, previous, results }
}

export async function createGatesApi(code: string, terminal: string, is_available: boolean) {
  const { data } = await http.post<Gates>("/api/gates/", { code, terminal, is_available });
  return data;
}

export async function updateGatesApi(id: number, code: string, terminal: string, is_available: boolean) {
  const { data } = await http.put<Gates>(`/api/gates/${id}/`, { code, terminal, is_available });
  return data;
}

export async function deleteGatesApi(id: number) {
  await http.delete(`/api/gates/${id}/`);
}