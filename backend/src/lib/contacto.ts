import { z } from 'zod';
import { query, uno } from './db.js';

/** Solo si la tabla no responde: el correo vigente se lee con leerContacto(). */
const CORREO_POR_DEFECTO = 'infoonelingo@gmail.com';

/** Contacto público (web: /contacto/, /privacidad/, /terminos/…). Se edita en Panel → Contacto. */
export const ContactoEntrada = z.object({
  correo: z.string().trim().toLowerCase().max(120).email(),
  /** Vacío: la web no muestra teléfono. Con código de país: se usa en `tel:` y `wa.me`. */
  telefono: z.string().trim().max(25).regex(/^(\+[0-9][0-9 ()-]{6,23})?$/, 'Escríbelo con código de país, por ejemplo +1 555 123 4567').default(''),
  /** El teléfono atiende por WhatsApp. */
  whatsapp: z.boolean().default(false),
}).refine((c) => !c.telefono || c.telefono.replace(/\D/g, '').length >= 8, { path: ['telefono'], message: 'Faltan dígitos en el teléfono' });
export type Contacto = { correo: string; telefono: string; whatsapp: boolean };

export async function leerContacto(): Promise<Contacto> {
  const f = await uno<Contacto>('SELECT correo, telefono, whatsapp FROM contacto WHERE id').catch(() => undefined);
  return f ?? { correo: CORREO_POR_DEFECTO, telefono: '', whatsapp: false };
}

export async function guardarContacto(d: z.infer<typeof ContactoEntrada>): Promise<Contacto> {
  await query(`INSERT INTO contacto (id, correo, telefono, whatsapp) VALUES (true, $1, $2, $3)
    ON CONFLICT (id) DO UPDATE SET correo = $1, telefono = $2, whatsapp = $3, actualizado_en = now()`,
    [d.correo, d.telefono, d.whatsapp && !!d.telefono]);
  return leerContacto();
}
