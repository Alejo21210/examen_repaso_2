import { http } from "./http";
import type { FlightEvents } from "../types/flightEvents";
import type { Paginated } from "../types/drf";

export type FlightEventsCreatePayload = {
  flight_id: number;
  event_type: string;
  source: string;
  note?: string;
};

export async function listFlightEventsApi(): Promise<Paginated<FlightEvents> | FlightEvents[]> {
  const { data } = await http.get<Paginated<FlightEvents> | FlightEvents[]>("/api/flight-events/");
  return data;
}

export async function createFlightEventsApi(payload: FlightEventsCreatePayload): Promise<FlightEvents> {
  const { data } = await http.post<FlightEvents>("/api/flight-events/", payload);
  return data;
}

export async function deleteFlightEventsApi(id: string): Promise<void> {
  await http.delete(`/api/flight-events/${id}/`);
}