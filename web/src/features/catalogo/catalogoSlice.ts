import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface Producto {
  id: string;
  nombre: string;
  precio: string;
  cantidad_disponible: number;
}

interface CatalogoState {
  productos: Producto[];
  estado: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

interface SolicitudProductos {
  cooperativaId: string;
}

const initialState: CatalogoState = {
  productos: [],
  estado: "idle",
  error: null,
};

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

function esProducto(valor: unknown): valor is Producto {
  return (
    esRegistro(valor) &&
    typeof valor.id === "string" &&
    typeof valor.nombre === "string" &&
    typeof valor.precio === "string" &&
    Number.isFinite(Number(valor.precio)) &&
    typeof valor.cantidad_disponible === "number" &&
    Number.isInteger(valor.cantidad_disponible) &&
    valor.cantidad_disponible >= 0
  );
}

function leerMensajeError(respuesta: unknown): string {
  if (
    esRegistro(respuesta) &&
    esRegistro(respuesta.error) &&
    typeof respuesta.error.mensaje === "string"
  ) {
    return respuesta.error.mensaje;
  }

  return "No se pudieron cargar los productos.";
}

export const obtenerProductos = createAsyncThunk<
  Producto[],
  SolicitudProductos,
  { rejectValue: string }
>("catalogo/obtenerProductos", async ({ cooperativaId }, { rejectWithValue }) => {
  const parametros = new URLSearchParams({
    cooperativaId,
    page: "1",
    pageSize: "20",
  });
  const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(
    /\/+$/,
    "",
  );
  const response = await fetch(`${apiBaseUrl}/productos?${parametros}`);
  const respuesta: unknown = await response.json();

  if (!response.ok) {
    return rejectWithValue(leerMensajeError(respuesta));
  }

  if (!esRegistro(respuesta) || !Array.isArray(respuesta.data)) {
    throw new Error("La respuesta del servidor no tiene el formato esperado.");
  }

  const productos = respuesta.data.filter(esProducto);
  if (productos.length !== respuesta.data.length) {
    throw new Error("La respuesta del servidor no tiene el formato esperado.");
  }

  return productos;
});

const catalogoSlice = createSlice({
  name: "catalogo",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(obtenerProductos.pending, (state) => {
        state.estado = "loading";
        state.error = null;
        state.productos = [];
      })
      .addCase(obtenerProductos.fulfilled, (state, action) => {
        state.estado = "succeeded";
        state.productos = action.payload;
      })
      .addCase(obtenerProductos.rejected, (state, action) => {
        state.estado = "failed";
        state.error =
          action.payload ?? action.error.message ?? "Error inesperado.";
      });
  },
});

export default catalogoSlice.reducer;
