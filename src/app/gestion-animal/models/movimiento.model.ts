export type TipoMovimiento =
  | 'Compra'
  | 'Nacimiento'
  | 'Venta'
  | 'Muerte'
  | 'InicioLactancia'
  | 'FinLactancia'
  | 'Gestacion'
  | 'CambioCorral'
  | 'Peso'
  | 'Medicacion';

export interface MovimientoAnimal {
  id: string;          // el backend generará esto (uuid o similar)
  tipo: TipoMovimiento;
  fecha: string;       // 'YYYY-MM-DD'

  descripcion?: string;
  valorEconomico?: number;
  idMadre?: string;
  pesoNacimientoKg?: number;
  nuevaUbicacion?: string;
  pesoKg?: number;
}
