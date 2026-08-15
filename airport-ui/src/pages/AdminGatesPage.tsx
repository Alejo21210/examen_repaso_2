import { useEffect, useState } from "react";
import { FormControlLabel, Checkbox } from "@mui/material";
import {
  Container, Paper, Typography, TextField, Button, Stack,
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Alert
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { type Gates, listGatesApi, createGatesApi, updateGatesApi, deleteGatesApi } from "../api/gates.api";

export default function AdminGatesPage() {
  const [items, setItems] = useState<Gates[]>([]);
  const [code, setCode] = useState("");
  const [terminal, setTerminal] = useState("");
  const [is_available, setIsAvailable] = useState(true);

  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const data = await listGatesApi();
      setItems(data.results); // DRF paginado
    } catch {
      setError("No se pudo cargar gates. ¿Login? ¿Token admin?");
    }
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      setError("");
      if (!code.trim()) return setError("Nombre requerido");

      if (editId) await updateGatesApi(editId, code.trim(), terminal.trim(), is_available);
      else await createGatesApi(code.trim(), terminal.trim(), is_available);

      setCode("");
      setEditId(null);
      setTerminal("");
      setIsAvailable(true);
      await load();
    } catch {
      setError("No se pudo guardar gates. ¿Token admin?");
    }
  };

  const startEdit = (m: Gates) => {
    setEditId(m.id);
    setCode(m.code);
    setTerminal(m.terminal);
    setIsAvailable(m.is_available);
  };

  const remove = async (id: number) => {
    try {
      setError("");
      await deleteGatesApi(id);
      await load();
    } catch {
      setError("No se pudo eliminar gates. ¿Vehículos asociados? ¿Token admin?");
    }
  };

  return (
    <Container sx={{ mt: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Admin Gates (Privado)</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 2 }}>
          <TextField label="Codigo" value={code} onChange={(e) => setCode(e.target.value)} fullWidth />
          <TextField label="Terminal" value={terminal} onChange={(e) => setTerminal(e.target.value)} fullWidth />
          <FormControlLabel
        control={
          <Checkbox checked={is_available} onChange={(e) => setIsAvailable(e.target.checked)} />
        }
        label="Disponible"
      />   
          <Button variant="contained" onClick={save}>{editId ? "Actualizar" : "Crear"}</Button>
          <Button variant="outlined" onClick={() => { setCode(""); setEditId(null); setTerminal(""); setIsAvailable(true) }}>Limpiar</Button>
          <Button variant="outlined" onClick={load}>Refrescar</Button>
        </Stack>

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Codigo</TableCell>
              <TableCell>Terminal</TableCell>
              <TableCell>Disponible</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((m) => (
              <TableRow key={m.id}>
                <TableCell>{m.id}</TableCell>
                <TableCell>{m.code}</TableCell>
                <TableCell>{m.terminal}</TableCell>
                <TableCell>{m.is_available ? "Sí" : "No"}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => startEdit(m)}><EditIcon /></IconButton>
                  <IconButton onClick={() => remove(m.id)}><DeleteIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
}