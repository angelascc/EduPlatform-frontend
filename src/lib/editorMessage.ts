import { ApiError } from "@/services/api";
export function editorMessage(error: unknown) {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 400:
        return "Revisa los datos del formulario.";
      case 401:
        return "Tu sesión venció. Vuelve a iniciar sesión.";
      case 403:
        return "No tienes permiso para modificar este contenido.";
      case 404:
        return "El contenido solicitado ya no está disponible.";
      case 413:
        return "El archivo supera el tamaño permitido.";
      case 415:
        return "El contenido del archivo no coincide con un formato admitido.";
      case 409:
        return "El contenido cambió. Recarga la página antes de continuar.";
    }
  }
  return "No se pudo completar la operación. Comprueba la conexión y vuelve a intentarlo.";
}
