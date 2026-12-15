
// 1. Material devuelto por el backend
export interface Material {
  id: number;
  nombre: string;
  descripcion: string | null;
  stock: number;
  categoriaId: number;
  categoriaNombre: string;
}

// 2. Solicitud de alta y edición (el stock solo cambia con movimientos)
export interface MaterialRequest {
  nombre: string;
  descripcion: string | null;
  categoriaId: number;
}
