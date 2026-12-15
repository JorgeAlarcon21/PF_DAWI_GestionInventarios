
// 1. Tipos de movimiento permitidos
export type TipoMovimiento = 'ENTRADA' | 'SALIDA';

// 2. Movimiento devuelto por el backend
export interface Movimiento {
  id: number;
  materialId: number;
  materialNombre: string;
  usuarioId: number;
  username: string;
  tipo: TipoMovimiento;
  cantidad: number;
  fecha: string;
  observacion: string | null;
  stockActual: number;
}

// 3. Solicitud de registro (el usuario se toma de la sesión)
export interface MovimientoRequest {
  materialId: number;
  tipo: TipoMovimiento;
  cantidad: number;
  observacion: string | null;
}
