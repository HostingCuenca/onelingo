import { useEffect, useState } from 'react'
import { api } from '../api'
import ErrorCarga from '../ErrorCarga'

type Datos = { correo: string; telefono: string; whatsapp: boolean }

/** Contacto público de la web: /contacto/, privacidad, términos y eliminar cuenta. */
export default function Contacto() {
  const [d, setD] = useState<Datos | null>(null)
  const [err, setErr] = useState(''); const [msg, setMsg] = useState(''); const [ok, setOk] = useState(false); const [ocupado, setOcupado] = useState(false)
  const cargar = () => api<Datos>('/admin/contacto').then((r) => { setD(r); setErr('') }).catch((x) => setErr(x.message))
  useEffect(() => { cargar() }, [])
  if (err) return <ErrorCarga msg={err} reintentar={() => { setErr(''); cargar() }} />
  if (!d) return <p className="muted">Cargando…</p>
  const cambiar = (c: Partial<Datos>) => { setD({ ...d, ...c }); setMsg('') }
  const guardar = async (e: React.FormEvent) => {
    e.preventDefault(); setOcupado(true); setMsg('')
    try { setD(await api<Datos>('/admin/contacto', { metodo: 'PUT', cuerpo: { ...d, whatsapp: d.whatsapp && !!d.telefono.trim() } })); setOk(true); setMsg('Guardado. Ya se ve en la web.') }
    catch (x: any) { setOk(false); setMsg(x.datos?.detalles?.join(' · ') || x.message) } finally { setOcupado(false) }
  }
  return (
    <>
      <h1>Contacto</h1>
      <form className="tarjeta conexion-form" onSubmit={guardar}>
        <h2>Datos que se muestran en la web</h2>
        <div className="form-grid">
          <label className="campo"><span>Correo</span><input type="email" required maxLength={120} value={d.correo} onChange={(e) => cambiar({ correo: e.target.value })} /></label>
          <label className="campo"><span>Teléfono (con código de país)</span><input type="tel" maxLength={25} placeholder="Vacío: no se muestra" value={d.telefono} onChange={(e) => cambiar({ telefono: e.target.value })} /></label>
        </div>
        <label className="check-linea" style={{ marginTop: 10 }}><input type="checkbox" disabled={!d.telefono.trim()} checked={d.whatsapp && !!d.telefono.trim()} onChange={(e) => cambiar({ whatsapp: e.target.checked })} /> Este teléfono atiende por WhatsApp</label>
        <div className="acciones"><button disabled={ocupado}>{ocupado ? 'Guardando…' : 'Guardar'}</button>{msg && <span className={ok ? 'ok-texto' : 'err'}>{msg}</span>}</div>
        <p className="muted uso-nota">Aparece en <a href="https://onelingo.org/contacto/" target="_blank" rel="noopener">onelingo.org/contacto</a>, en la política de privacidad y en los términos (en «Eliminar cuenta», solo el correo). El teléfono queda público para cualquiera.</p>
      </form>
    </>
  )
}
