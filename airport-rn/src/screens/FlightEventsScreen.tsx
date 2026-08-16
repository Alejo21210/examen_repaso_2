import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

import { listFlightsApi } from "../api/flights.api";
import { listAirlinesApi } from "../api/airlines.api";
import { listFlightEventsApi, createFlightEventsApi, deleteFlightEventsApi } from "../api/flightEvents.api";

import type { Flights } from "../types/flights";
import type { Airlines } from "../types/airlines";
import type { FlightEvents } from "../types/flightEvents";
import { toArray } from "../types/drf";


function airlinesLabel(st: Airlines): string {
  return st.name;
}

function parseOptionalNumber(input: string): { value?: number; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) return { value: undefined };
  const parsed = Number(trimmed);
  if (Number.isNaN(parsed)) return { error: "Cost debe ser numérico" };
  return { value: parsed };
}

export default function FlightEventsScreen() {
  const [services, setServices] = useState<FlightEvents[]>([]);
  const [flights, setFlights] = useState<Flights[]>([]);
  const [airlines, setAirlines] = useState<Airlines[]>([]);

  const [selectedFlightsId, setSelectedFlightsId] = useState<number | null>(null);
  const [selectedAirlinesId, setSelectedAirlinesId] = useState<number | null>(null);
  
  const [event_type, setEventType] = useState("created");
  const [source, setSource] = useState("mobile");
  const [notes, setNotes] = useState("");
  const [note, setNote] = useState("");
  const [costInput, setCostInput] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadAll = async (): Promise<void> => {
    try {
      setErrorMessage("");

      const [servicesData, flightsData, airlinesData] = await Promise.all([
        listFlightEventsApi(),
        listFlightsApi(),
        listAirlinesApi(),
      ]);

      const servicesList = toArray(servicesData);
      const flightsList = toArray(flightsData);
      const airlinesList = toArray(airlinesData);

      setServices(servicesList);
      setFlights(flightsList);
      setAirlines(airlinesList);

      if (selectedFlightsId === null && flightsList.length) setSelectedFlightsId(flightsList[0].id);
      if (!selectedAirlinesId && airlinesList.length) setSelectedAirlinesId(airlinesList[0].id);
    } catch {
      setErrorMessage("No se pudo cargar info. ¿Token? ¿baseURL? ¿backend encendido?");
    }
  };

  useEffect(() => { loadAll(); }, []);

  const createService = async (): Promise<void> => {
    try {
      setErrorMessage("");

      if (selectedFlightsId === null) return setErrorMessage("Seleccione un flight");
      if (!selectedAirlinesId) return setErrorMessage("Seleccione un tipo de servicio");

      const trimmedNotes = notes.trim() ? notes.trim() : undefined;
      const { value: parsedCost, error } = parseOptionalNumber(costInput);
      if (error) return setErrorMessage(error);

      // NO enviar fecha, backend la toma actual
      const created = await createFlightEventsApi({
        flight_id: selectedFlightsId,
        event_type: event_type.trim() || "created",
        source: source.trim() || "mobile",
        note: note.trim()

      });

      setServices((prev) => [created, ...prev]);
      setNotes("");
    } catch {
      setErrorMessage("No se pudo crear flight event");
    }
  };

  const removeService = async (id: number): Promise<void> => {
    try {
      setErrorMessage("");
      await deleteFlightEventsApi(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setErrorMessage("No se pudo eliminar flight events");
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={services}
        keyExtractor={(item) => String(item.id)}
        style={styles.list}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Flight Events</Text>
            {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

            <Text style={styles.label}>Flights</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={selectedFlightsId ?? ""}
                onValueChange={(value) => setSelectedFlightsId(Number(value))}
                dropdownIconColor="#58a6ff"
                style={styles.picker}
              >
                {flights.map((v) => (
                  <Picker.Item key={v.id} label={v.flight_number} value={v.id} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Tipo de servicio</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={selectedAirlinesId}
                onValueChange={(value) => setSelectedAirlinesId(Number(value))}
                dropdownIconColor="#58a6ff"
                style={styles.picker}
              >
                {airlines.map((st) => (
                  <Picker.Item key={st.id} label={airlinesLabel(st)} value={st.id} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Event Type (opcional)</Text>
            <TextInput
              placeholder="40"
              placeholderTextColor="#8b949e"
              value={event_type}
              onChangeText={setEventType}
              style={styles.input}
            />

            <Text style={styles.label}>Source (opcional)</Text>
            <TextInput
              placeholder="40"
              placeholderTextColor="#8b949e"
              value={source}
              onChangeText={setSource}
              style={styles.input}
            />

            <Text style={styles.label}>Note (opcional)</Text>
            <TextInput
              placeholder="Note"
              placeholderTextColor="#8b949e"
              value={note}
              onChangeText={setNote}
              style={styles.input}
            />

            <Pressable onPress={createService} style={[styles.btn, { marginBottom: 12 }]}>
              <Text style={styles.btnText}>Crear (sin enviar fecha)</Text>
            </Pressable>

            <Pressable onPress={loadAll} style={[styles.btn, { marginBottom: 12 }]}>
              <Text style={styles.btnText}>Refrescar</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.rowText} numberOfLines={1}>Flights ID: {item.flight_id}</Text>
              <Text style={styles.rowSub} numberOfLines={1}>Event: {item.event_type}</Text>
              {item.source !== undefined && <Text style={styles.rowSub} numberOfLines={1}>Source: {item.source}</Text>}
              {!!item.note && <Text style={styles.rowSub} numberOfLines={1}>Note: {item.note}</Text>}
            </View>

            <Pressable onPress={() => removeService(item.id)}>
              <Text style={styles.del}>Eliminar</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d1117", padding: 16 },
  title: { color: "#58a6ff", fontSize: 22, fontWeight: "800", marginBottom: 10 },
  error: { color: "#ff7b72", marginBottom: 10 },
  label: { color: "#8b949e", marginBottom: 6, marginTop: 6 },

  pickerWrap: {
    backgroundColor: "#161b22",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#30363d",
    marginBottom: 10,
    overflow: "hidden",
  },
  picker: { color: "#c9d1d9" },

  input: {
    backgroundColor: "#161b22",
    color: "#c9d1d9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#30363d",
  },

  btn: { backgroundColor: "#21262d", borderColor: "#58a6ff", borderWidth: 1, padding: 12, borderRadius: 8 },
  btnText: { color: "#58a6ff", textAlign: "center", fontWeight: "700" },
  list: { flex: 1 },

  row: {
    backgroundColor: "#161b22",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#30363d",
  },
  rowText: { color: "#c9d1d9", fontWeight: "800" },
  rowSub: { color: "#8b949e", marginTop: 2 },
  del: { color: "#ff7b72", fontWeight: "800" },
});