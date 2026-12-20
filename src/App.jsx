import { BookOpen, UsersRound } from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { useEffect } from 'react'
import { Catalogo } from './pages/Catalogo.jsx'
import { Usuarios } from './pages/Usuarios.jsx'
import { DetalleLibro } from './pages/DetalleLibro.jsx'
import { DetalleUsuario } from './pages/DetalleUsuario.jsx'
import { NoEncontrado } from './components/Estados.jsx'

function Cabecera() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.getElementById('contenido')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <header className="border-b border-linea bg-cabecera">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('contenido').focus()
        }}
      >
        Saltar al contenido
      </a>
      <div className="marco flex flex-wrap items-center gap-3 py-4">
        <Link className="marca flex items-center gap-3 font-serif font-bold" to="/">
          <img src="./libro.svg" alt="" width="43" height="43" />
          Lecturas para Todos
        </Link>
        <nav aria-label="Principal" className="flex gap-1 sm:gap-3">
          <NavLink to="/" className={pathname.startsWith('/libros/') ? 'active' : ''}>
            <BookOpen size={19} />
            Catálogo
          </NavLink>
          <NavLink to="/usuarios">
            <UsersRound size={19} />
            Usuarios
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

export function App() {
  return (
    <>
      <Cabecera />
      <main className="marco py-6 sm:py-8" id="contenido" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/libros/:id" element={<DetalleLibro />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/usuarios/:id" element={<DetalleUsuario />} />
          <Route path="*" element={<NoEncontrado />} />
        </Routes>
      </main>
      <footer className="marco border-t border-linea py-6 text-center text-sm text-tenue">
        Lecturas para Todos · Biblioteca de consulta
      </footer>
    </>
  )
}
