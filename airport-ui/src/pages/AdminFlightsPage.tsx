import { useEffect, useState } from "react";
import {
  Container, Paper, Typography, TextField, Button, Stack,
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Alert,
  FormControl, InputLabel, Select, MenuItem
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { type Gates, listGatesApi } from "../api/gates.api";
import { type Flights, listFlightsAdminApi, createFlightsApi, updateFlightsApi, deleteFlightsApi } from "../api/flights.api";

export default function AdminFlightsPage() {
  const [items, setItems] = useState<Flights[]>([]);
  const [gates, setGates] = useState<Gates[]>([]);
  const [error, setError] = useState("");

  const [editId, setEditId] = useState<number | null>(null);
  const [gate, setGate] = useState<number>(0);
  
  const [gate_id, setGateId] = useState<number>(0);
  const [flight_number, setFlightNumber] = useState("");
  const [destination, setDestination] = useState("");
  const [status, setStatus] = useState("");
  const [departure_time, setDepartureTime] = useState("");
  

  const load = async () => {
    try {
      setError("");
      const data = await listFlightsAdminApi();
      setItems(data.results); // DRF paginado
    } catch {
      setError("No se pudo cargar flights. ¿Login? ¿Token admin?");
    }
  };

  const loadGates = async () => {
    try {
      const data = await listGatesApi();
      setGates(data.results); // DRF paginado
      if (!gate && data.results.length > 0) setGate(data.results[0].id);
    } catch {
      // si falla, no bloquea la pantalla
    }
  };

  useEffect(() => { load(); loadGates(); }, []);

  const save = async () => {
    try {
      setError("");
      if (!gates) return setError("Seleccione una gates");
      if (!flight_number.trim() || !destination.trim()) return setError("Flight Number y Destination son requeridos");

      const payload = {
        gate: Number(gate),
        gate_id: Number(gate_id),
        flight_number: flight_number.trim(),
        destination: destination.trim(),
        status: status.trim(),
        departure_time: departure_time.trim()
      };

      if (editId) await updateFlightsApi(editId, payload);
      else await createFlightsApi(payload as any);

      setEditId(null);
      setGate(0)
      setGateId(0)
      setFlightNumber("");
      setDestination("");
      setStatus("");
      setDepartureTime("");
      await load();
    } catch {
      setError("No se pudo guardar flights. ¿Token admin?");
    }
  };

  const startEdit = (v: Flights) => {
    setEditId(v.id);
    setGateId(v.gate_id);
    setFlightNumber(v.flight_number);
    setDestination(v.destination);
    setStatus(v.status);
    setDepartureTime(v.departure_time);
  };

  const remove = async (id: number) => {
    try {
      setError("");
      await deleteFlightsApi(id);
      await load();
    } catch {
      setError("No se pudo eliminar flights. ¿Token admin?");
    }
  };

  return (
    <Container sx={{ mt: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Admin Flights (Privado)</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Stack spacing={2} sx={{ mb: 2 }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>

            <FormControl sx={{ width: 260 }}>
              <InputLabel id="gates-label">Gates</InputLabel>
              <Select
                labelId="gates-label"
                label="Gates"
                value={gates}
                onChange={(e) => setGate(Number(e.target.value))}
              >
                {gates.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    {m.code} (#{m.id})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField label="Flight Number" value={flight_number} onChange={(e) => setFlightNumber(e.target.value)} fullWidth />
            <TextField label="Destination" value={destination} onChange={(e) => setDestination(e.target.value)} fullWidth />
            <TextField label="Status" value={status} onChange={(e) => setStatus(e.target.value)} fullWidth />
            <TextField label="Departure Time" value={departure_time} onChange={(e) => setDepartureTime(e.target.value)} fullWidth />        
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <Button variant="contained" onClick={save}>{editId ? "Actualizar" : "Crear"}</Button>
            <Button variant="outlined" onClick={() => { setEditId(null); setFlightNumber(""); setDestination(""); setStatus(""); setDepartureTime(""); }}>Limpiar</Button>
            <Button variant="outlined" onClick={() => { load(); loadGates(); }}>Refrescar</Button>
          </Stack>
        </Stack>

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Gates</TableCell>
              <TableCell>Flight Number</TableCell>
              <TableCell>Destination</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Departure Time</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((v) => (
              <TableRow key={v.id}>
                <TableCell>{v.id}</TableCell>
                <TableCell>{v.gate_id ?? v.gates}</TableCell>
                <TableCell>{v.flight_number}</TableCell>
                <TableCell>{v.destination}</TableCell>
                <TableCell>{v.status}</TableCell>
                <TableCell>{v.departure_time}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => startEdit(v)}><EditIcon /></IconButton>
                  <IconButton onClick={() => remove(v.id)}><DeleteIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
}