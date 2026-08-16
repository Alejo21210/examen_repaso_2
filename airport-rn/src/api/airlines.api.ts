import { http } from "./http";
import type { Airlines } from "../types/airlines";
import type { Paginated } from "../types/drf";

export type AirlinesCreatePayload = {  
  name: string;
  code?: string;
  country?: string;
  is_active?: boolean;
};

export async function listAirlinesApi(): Promise<Paginated<Airlines> | Airlines[]> {
  const { data } = await http.get<Paginated<Airlines> | Airlines[]>("/api/airlines/");
  return data;
}

export async function createAirlinesApi(payload: AirlinesCreatePayload): Promise<Airlines> {
  const { data } = await http.post<Airlines>("/api/airlines/", payload);
  return data;
}

export async function deleteAirlinesApi(id: string): Promise<void> {
  await http.delete(`/api/airlines/${id}/`);
}