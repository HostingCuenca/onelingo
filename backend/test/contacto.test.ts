/** Contacto público editable desde el panel. Base TEMPORAL; sin Postgres local se omite. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
process.env.LOG_LEVEL = 'silent';
import { config } from '../src/lib/config.js';
config.jwtSecret = 'test-only-contacto-secret';
const urlBase = config.databaseUrl;
const NOMBRE_BD = `onelingo_test_contacto_${process.pid}`;
let hayBd = false;
try {
  const c = new pg.Client({ connectionString: urlBase, connectionTimeoutMillis: 2000 });
  await c.connect(); await c.query(`CREATE DATABASE ${NOMBRE_BD}`); await c.end();
  const u = new URL(urlBase); u.pathname = '/' + NOMBRE_BD; config.databaseUrl = u.toString(); hayBd = true;
} catch { /* sin Postgres local */ }
const skip = hayBd ? false : 'sin Postgres local';
const { pool } = await import('../src/lib/db.js');
const { migrar } = await import('../src/migrate.js');
const { crearApp } = await import('../src/app.js');
let app: Awaited<ReturnType<typeof crearApp>>;
before(async () => { if (hayBd) { await migrar(); app = await crearApp(); await app.ready(); } });
after(async () => {
  if (!hayBd) return;
  await app?.close(); await pool.end();
  const c = new pg.Client({ connectionString: urlBase }); await c.connect();
  await c.query(`DROP DATABASE IF EXISTS ${NOMBRE_BD} WITH (FORCE)`); await c.end();
});
const tok = (rol: 'alumno' | 'admin') => ({ authorization: `Bearer ${app.jwt.sign({ sub: 'x', rol })}` });
const guardar = (payload: object, rol: 'alumno' | 'admin' = 'admin') => app.inject({ method: 'PUT', url: '/admin/contacto', headers: tok(rol), payload });

test('contacto: público con el correo inicial y sin teléfono', { skip }, async () => {
  const r = await app.inject({ url: '/contacto' });
  assert.equal(r.statusCode, 200);
  assert.deepEqual(r.json(), { correo: 'infoonelingo@gmail.com', telefono: '', whatsapp: false });
});
test('contacto: solo el panel lo edita', { skip }, async () => {
  assert.equal((await app.inject({ method: 'PUT', url: '/admin/contacto', payload: { correo: 'x@y.com' } })).statusCode, 401);
  assert.ok([401, 403].includes((await guardar({ correo: 'x@y.com' }, 'alumno')).statusCode));
});
test('contacto: guarda, valida y quita el teléfono', { skip }, async () => {
  assert.equal((await guardar({ correo: 'Hola@OneLingo.org', telefono: '+1 555 123 4567', whatsapp: true })).statusCode, 200);
  assert.deepEqual((await app.inject({ url: '/contacto' })).json(), { correo: 'hola@onelingo.org', telefono: '+1 555 123 4567', whatsapp: true });
  for (const malo of [{ correo: 'sin-arroba' }, { correo: 'a@b.co', telefono: '5551234567' }, { correo: 'a@b.co', telefono: '+1 <b>55512345' }, { correo: 'a@b.co', telefono: '+1 ------' }])
    assert.equal((await guardar(malo)).statusCode, 400, JSON.stringify(malo));
  const r = await guardar({ correo: 'a@b.co', telefono: '', whatsapp: true });
  assert.deepEqual(r.json(), { correo: 'a@b.co', telefono: '', whatsapp: false });
});
