import { http } from "./http";
import type { Paginated } from "../types/drf";
import type { Flights } from "../types/flights";

export async function listFlightsApi(): Promise<Paginated<Flights> | Flights[]> {
  const { data } = await http.get<Paginated<Flights> | Flights[]>("/api/flights/");
  return data;
}