import type { FastifyInstance } from 'fastify';
import { requiereAdmin } from '../lib/auth.js';
import { ContactoEntrada, guardarContacto, leerContacto } from '../lib/contacto.js';

/** Contacto público y su edición desde el panel (docs/PANEL_ADMIN.md → «Contacto»). */
export default async function rutas(app: FastifyInstance) {
  app.get('/contacto', async (_req, reply) => { reply.header('cache-control', 'no-cache'); return leerContacto(); });
  app.get('/admin/contacto', { preHandler: requiereAdmin }, async () => leerContacto());
  app.put('/admin/contacto', { preHandler: requiereAdmin }, async (req) => guardarContacto(ContactoEntrada.parse(req.body)));
}
