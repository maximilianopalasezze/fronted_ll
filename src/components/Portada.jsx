import { useState } from 'react'
import { BookOpen } from 'lucide-react'

export function Portada({ libro }) {
  const [fallida, setFallida] = useState(null)
  // El HTML autónomo incorpora los JPEG. El sitio carga cada uno desde su carpeta local.
  const src = __PORTADAS__[libro.portada] ?? libro.portada
  return (
    <div className="lienzo">
      {fallida === src ? (
        <div className="portada-alternativa">
          <BookOpen aria-hidden="true" />
          <span>{libro.titulo}</span>
        </div>
      ) : (
        <img
          className="portada"
          src={src}
          alt={`Portada de ${libro.titulo}`}
          loading="lazy"
          decoding="async"
          onError={() => setFallida(src)}
        />
      )}
    </div>
  )
}
