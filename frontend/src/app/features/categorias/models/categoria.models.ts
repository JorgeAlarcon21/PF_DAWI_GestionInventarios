
// 1. Categoría devuelta por el backend
export interface Categoria {
  id: number;
  nombre: string;
}

// 2. Solicitud de alta y edición
export interface CategoriaRequest {
  nombre: string;
}
