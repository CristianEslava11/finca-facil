import { MovimientoAnimal } from './movimiento.model';

export type SexoChivo = 'M' | 'H';
export type EstadoProductivo =
  | 'Normal'
  | 'Lactancia'
  | 'Gestacion'
  | 'Inactivo'
  | 'Muerto';

export interface Chivo {
  id: string;          // el backend debe mapear _id → id en la respuesta JSON

  nombre: string;
  sexo: SexoChivo;
  edadMeses: number;

  estadoProductivo: EstadoProductivo;

  activo: boolean;
  vendido: boolean;

  ubicacion: string;

  ultimoPesoKg?: number;
  fechaUltimoPeso?: string;
  precio?: number;
  
  // Campos de compra
  precioCompra?: number;
  proveedorId?: string;
  
  // Campos de venta
  fechaVenta?: string;
  precioVenta?: number;
  clienteVenta?: string;

  // Campos de nacimiento
  madreId?: string;
  fechaNacimiento?: string;

  movimientos?: MovimientoAnimal[]; // importante según la estructura de Mongo
}
