import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

import { listFlightsApi } from "../api/flights.api";
import { listFlightEventsApi, createFlightEventsApi, deleteFlightEventsApi } from "../api/flightEvents.api";

import type { Flights } from "../types/flights";
import type { FlightEvents } from "../types/flightEvents";
import { toArray } from "../types/drf";

const STATES = [
  { label: "Created", value: "created" },
  { label: "Boarding started", value: "boarding_started" },
  { label: "Departed", value: "departed" },
  { label: "Delayed", value: "delayed" },
  { label: "Cancelled", value: "cancelled" },
];

export default function FlightEventsScreen() {
  const [events, setEvents] = useState<FlightEvents[]>([]);
  const [flights, setFlights] = useState<Flights[]>([]);

  const [selectedFlightsId, setSelectedFlightsId] = useState<number | null>(null);
  const [eventType, setEventType] = useState(STATES[0].value);
  const [selectedSource, setSelectedSource] = useState(STATES[0].value);
  const [note, setNote] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadAll = async (): Promise<void> => {
    try {
      setErrorMessage("");

      const [eventsData, flightsData] = await Promise.all([
        listFlightEventsApi(),
        listFlightsApi(),
      ]);

      const eventsList = toArray(eventsData);
      const flightsList = toArray(flightsData);

      setEvents(eventsList);
      setFlights(flightsList);

      if (selectedFlightsId === null && flightsList.length) setSelectedFlightsId(flightsList[0].id);
    } catch {
      setErrorMessage("No se pudo cargar info. ¿Token? ¿backend encendido?");
    }
  };

  useEffect(() => { loadAll(); }, []);

  const createEvent = async (): Promise<void> => {
    try {
      setErrorMessage("");

      if (selectedFlightsId === null) return setErrorMessage("Seleccione un vuelo");

      const trimmedNote = note.trim();
      if (!trimmedNote) return setErrorMessage("Note es requerido");

      const created = await createFlightEventsApi({
        flight_id: selectedFlightsId,
        event_type: eventType,
        source: selectedSource,
        note: trimmedNote,
      });

      setEvents((prev) => [created, ...prev]);
      setNote("");
    } catch {
      setErrorMessage("No se pudo crear el flight event.");
    }
  };

  const removeEvent = async (id: string): Promise<void> => {
    try {
      setErrorMessage("");
      await deleteFlightEventsApi(id);
      setEvents((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setErrorMessage("No se pudo eliminar el flight event");
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        style={styles.list}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Flight Events</Text>
            {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

            <Text style={styles.label}>Vuelo</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={selectedFlightsId}
                onValueChange={(value) => setSelectedFlightsId(Number(value))}
                dropdownIconColor="#58a6ff"
                style={styles.picker}
              >
                {flights.map((f) => (
                  <Picker.Item key={f.id} label={`${f.flight_number} → ${f.destination}`} value={f.id} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Tipo de evento</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={eventType}
                onValueChange={(value) => setEventType(String(value))}
                dropdownIconColor="#58a6ff"
                style={styles.picker}
              >
                {STATES.map((s) => (
                  <Picker.Item key={s.value} label={s.label} value={s.value} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Source</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={selectedSource}
                onValueChange={(value) => setSelectedSource(String(value))}
                dropdownIconColor="#58a6ff"
                style={styles.picker}
              >
                {STATES.map((s) => (
                  <Picker.Item key={s.value} label={s.label} value={s.value} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Notas (requerido)</Text>
            <TextInput
              placeholder="Notas"
              placeholderTextColor="#8b949e"
              value={note}
              onChangeText={setNote}
              style={styles.input}
            />

            <Pressable onPress={createEvent} style={[styles.btn, { marginBottom: 12 }]}>
              <Text style={styles.btnText}>Crear</Text>
            </Pressable>

            <Pressable onPress={loadAll} style={[styles.btn, { marginBottom: 12 }]}>
              <Text style={styles.btnText}>Refrescar</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.rowText} numberOfLines={1}>Flight ID: {item.flight_id}</Text>
              <Text style={styles.rowSub} numberOfLines={1}>Evento: {item.event_type}</Text>
              {!!item.source && <Text style={styles.rowSub} numberOfLines={1}>Source: {item.source}</Text>}
              {!!item.note && <Text style={styles.rowSub} numberOfLines={1}>Notas: {item.note}</Text>}
              {!!item.date && <Text style={styles.rowSub} numberOfLines={1}>Fecha: {item.date}</Text>}
            </View>

            <Pressable onPress={() => removeEvent(item.id)}>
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