const texto = (valor) => typeof valor === 'string' && valor.trim().length > 0
const persona = (valor) => texto(valor?.id) && texto(valor.nombre)
const obra = (valor) =>
  texto(valor?.id) &&
  texto(valor.titulo) &&
  texto(valor.autor) &&
  /^\d{13}$/.test(valor.isbn) &&
  texto(valor.genero) &&
  valor.portada === `./portadas/${valor.isbn}.jpg`
const fecha = (valor) => /^\d{4}-\d{2}-\d{2}$/.test(valor) && !Number.isNaN(Date.parse(valor))
const fechas = (p) => fecha(p?.inicio) && fecha(p.devolucion) && p.devolucion >= p.inicio
const lista = (valor, validar) => Array.isArray(valor) && valor.every(validar)

export function esLibro(item) {
  return (
    obra(item) &&
    Number.isInteger(item.copias) &&
    item.copias > 0 &&
    lista(item.activos, (p) => persona(p) && fechas(p)) &&
    item.disponibles >= 0 &&
    item.disponibles === item.copias - item.activos.length
  )
}

export const esCatalogo = (valor) => lista(valor, esLibro)
export const esDirectorio = (valor) =>
  lista(
    valor,
    (p) =>
      persona(p) &&
      lista(
        p.historial,
        (registro) => fechas(registro) && obra(registro.libro) && typeof registro.devuelto === 'boolean',
      ),
  )
