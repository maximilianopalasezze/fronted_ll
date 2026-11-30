import { CheckCircle2, Plane, Hotel, Trash2 } from 'lucide-react';

const moneda = (monto) => new Intl.NumberFormat('es-CL',{
  style:'currency',currency:'CLP',maximumFractionDigits:0
}).format(monto);

/** Resumen local: no persiste ni genera compras/reservas. */
export default function ResumenViaje({ vuelo, hotel, onLimpiar }) {
  if (!vuelo && !hotel) return null;
  return <section aria-label="Resumen de tu viaje" className="mt-9 rounded-3xl border border-[#65ddce]/40 bg-[#112838] p-6 sm:p-8">
    <h2 className="text-2xl font-extrabold flex items-center gap-3"><CheckCircle2 className="text-[#70e2d5]"/> Tu viaje, a tu manera</h2>
    <p className="mt-2 text-slate-400 text-sm">Elige un vuelo y un hotel para preparar tu resumen.</p>
    <div className="grid md:grid-cols-2 gap-5 mt-6">
      <div className="rounded-xl border border-white/10 p-4">
        <h3 className="font-bold flex items-center gap-2"><Plane size={18}/> Vuelo elegido</h3>
        <p className="mt-3 text-sm">{vuelo ? vuelo.aerolinea : 'Selecciona un vuelo de la lista'}</p>
        {vuelo && <p className="mt-1 text-[#83eadc] font-semibold">{moneda(vuelo.precio)}</p>}
      </div>
      <div className="rounded-xl border border-white/10 p-4">
        <h3 className="font-bold flex items-center gap-2"><Hotel size={18}/> Hotel elegido</h3>
        <p className="mt-3 text-sm">{hotel ? hotel.nombre : 'Selecciona un hotel de la lista'}</p>
        {hotel && <p className="mt-1 text-[#83eadc] font-semibold">{moneda(hotel.precioNoche)} por noche</p>}
      </div>
    </div>
    {vuelo && hotel && <p role="status" className="mt-5 text-[#8cf0e5] font-semibold">¡Selección completa! Puedes comparar tus opciones de viaje.</p>}
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <p className="text-xs text-slate-400">Importes de ejemplo. Esta selección no crea ninguna reserva.</p>
      <button type="button" onClick={onLimpiar} className="rounded-xl border border-white/30 px-4 py-2.5 text-sm font-semibold inline-flex gap-2 items-center hover:bg-white/10"><Trash2 size={16}/> Limpiar selección</button>
    </div>
  </section>;
}
