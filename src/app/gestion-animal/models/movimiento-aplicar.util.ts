import { Chivo } from './chivo.model';
import { MovimientoAnimal } from './movimiento.model';

export function aplicarMovimiento(chivo: Chivo, mov: MovimientoAnimal): Chivo {
  // Crear copia inmutable
  const copia: Chivo = { ...chivo };

  switch (mov.tipo) {

    // =====================================================
    // MOVIMIENTOS DE INGRESO
    // =====================================================
    case 'Compra':
      copia.activo = true;
      copia.vendido = false;
      if (!copia.estadoProductivo || copia.estadoProductivo === 'Inactivo') {
        copia.estadoProductivo = 'Normal';
      }
      break;

    case 'Nacimiento':
      // NO modifica un chivo ya existente.
      // Este movimiento se usa SOLO al crear el chivo.
      break;

    // =====================================================
    // MOVIMIENTOS DE SALIDA
    // =====================================================
    case 'Venta':
      copia.activo = false;
      copia.vendido = true;
      copia.estadoProductivo = 'Inactivo'; // Mejor estándar
      break;

    case 'Muerte':
      copia.activo = false;
      copia.vendido = false;
      copia.estadoProductivo = 'Muerto';
      break;

    // =====================================================
    // ESTADOS FISIOLÓGICOS (solo hembras)
    // =====================================================
    case 'InicioLactancia':
      if (copia.sexo === 'H') {
        copia.estadoProductivo = 'Lactancia';
      }
      break;

    case 'FinLactancia':
      if (copia.sexo === 'H') {
        copia.estadoProductivo = 'Normal';
      }
      break;

    case 'Gestacion':
      if (copia.sexo === 'H') {
        copia.estadoProductivo = 'Gestacion';
      }
      break;

    // =====================================================
    // OTROS MOVIMIENTOS
    // =====================================================
    case 'CambioCorral':
      if (mov.nuevaUbicacion) {
        copia.ubicacion = mov.nuevaUbicacion;
      }
      break;

    case 'Peso':
      if (mov.pesoKg != null) {
        copia.ultimoPesoKg = mov.pesoKg;
        copia.fechaUltimoPeso = mov.fecha;
      }
      break;

    case 'Medicacion':
      // No cambia nada en el chivo
      break;

    // =====================================================
    // POR DEFECTO
    // =====================================================
    default:
      console.warn(`Movimiento no manejado: ${mov.tipo}`);
      break;
  }

  return copia;
}
