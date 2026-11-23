#!/usr/bin/env node
// Pone una contraseña a una cuenta de OneLingo en producción (cuentas de
// prueba del equipo). La contraseña se pide sin mostrarla: no queda en el
// historial de la terminal ni en la lista de procesos.
//
// En el servidor está en /var/www/onelingo/herramientas/clave.cjs. Uso:
//   ssh -t onelingo 'sudo -u onelingo -H node /var/www/onelingo/herramientas/clave.cjs correo@ejemplo.com'
'use strict';
const BACKEND = '/var/www/onelingo/backend';
require(BACKEND + '/node_modules/dotenv').config({ path: BACKEND + '/.env', quiet: true });
const bcrypt = require(BACKEND + '/node_modules/bcryptjs');
const { Client } = require(BACKEND + '/node_modules/pg');

function pedir(mensaje) {
  return new Promise((resolver) => {
    process.stdout.write(mensaje);
    const e = process.stdin;
    e.setRawMode(true);
    e.resume();
    e.setEncoding('utf8');
    let valor = '';
    e.on('data', function tecla(c) {
      for (const ch of c) {
        if (ch === '\r' || ch === '\n') {
          e.setRawMode(false); e.pause(); e.removeListener('data', tecla);
          process.stdout.write('\n');
          return resolver(valor);
        }
        if (ch === '\u0003') { process.stdout.write('\n'); process.exit(1); }
        if (ch === '\u007f' || ch === '\b') { valor = valor.slice(0, -1); continue; }
        valor += ch;
      }
    });
  });
}

(async () => {
  const email = (process.argv[2] || '').trim().toLowerCase();
  if (!email.includes('@')) { console.error('Uso: clave.cjs correo@ejemplo.com'); process.exit(2); }
  if (!process.stdin.isTTY) { console.error('Hace falta una terminal: usa ssh -t.'); process.exit(2); }
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const u = (await db.query('SELECT id FROM usuarios WHERE lower(email) = $1', [email])).rows[0];
  if (!u) { console.error('No existe una cuenta con ' + email); process.exit(1); }
  const clave = await pedir('Contraseña nueva para ' + email + ': ');
  if (clave.length < 6) { console.error('Debe tener al menos 6 caracteres (la app no acepta menos).'); process.exit(1); }
  if ((await pedir('Repítela: ')) !== clave) { console.error('No coinciden; no se cambió nada.'); process.exit(1); }
  await db.query(
    'UPDATE usuarios SET password_hash = $2, token_reset = NULL, reset_expira = NULL, email_verificado = true, ultima_actividad = now() WHERE id = $1',
    [u.id, await bcrypt.hash(clave, 10)],
  );
  await db.end();
  console.log('Listo: ' + email + ' ya entra con esa contraseña.');
})().catch((e) => { console.error('Error: ' + e.message); process.exit(1); });
