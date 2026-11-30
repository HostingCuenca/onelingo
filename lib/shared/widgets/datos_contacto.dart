import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:url_launcher/url_launcher.dart';

import '../../app/theme.dart';
import '../../core/api/sync.dart';
import '../../core/i18n/i18n.dart';
import 'widgets.dart';

/// Contacto público de OneLingo (Panel → Contacto, `GET /contacto`).
class Contacto {
  const Contacto({
    required this.correo,
    this.telefono = '',
    this.whatsapp = false,
  });

  /// Si la API no responde: el mismo correo que usa el backend por defecto.
  static const porDefecto = Contacto(correo: 'infoonelingo@gmail.com');

  final String correo;

  /// Con código de país («+18644040391»); vacío si no hay teléfono público.
  final String telefono;
  final bool whatsapp;

  String get digitos => telefono.replaceAll(RegExp(r'\D'), '');

  factory Contacto.desdeJson(Map<String, dynamic> j) {
    final correo = j['correo'];
    if (correo is! String || correo.isEmpty) return porDefecto;
    final tel = j['telefono'] is String ? (j['telefono'] as String).trim() : '';
    return Contacto(
      correo: correo,
      telefono: tel,
      whatsapp: j['whatsapp'] == true && tel.isNotEmpty,
    );
  }

  /// Para leerlo: «+1 (864) 404-0391» en EE. UU.; si no, tal como se escribió.
  String get telefonoLegible {
    final d = digitos;
    if (d.length == 11 && d.startsWith('1')) {
      return '+1 (${d.substring(1, 4)}) ${d.substring(4, 7)}-${d.substring(7)}';
    }
    return telefono;
  }

  /// Se pide una vez por sesión; si falla, el siguiente intento vuelve a pedirlo.
  static Future<Contacto>? _pedido;
  static Future<Contacto> leer() => _pedido ??= _pedir().then((c) {
    if (identical(c, porDefecto)) _pedido = null;
    return c;
  });

  static Future<Contacto> _pedir() async {
    try {
      final r = await http
          .get(Uri.parse('${Sync.baseUrl}/contacto'))
          .timeout(const Duration(seconds: 8));
      if (r.statusCode == 200) {
        final j = jsonDecode(r.body);
        if (j is Map<String, dynamic>) return Contacto.desdeJson(j);
      }
    } catch (_) {}
    return porDefecto;
  }
}

Future<void> _abrir(Uri uri) async {
  try {
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  } catch (_) {}
}

void _escribir(Contacto c) => _abrir(Uri(scheme: 'mailto', path: c.correo));
void _llamar(Contacto c) => _abrir(Uri(scheme: 'tel', path: '+${c.digitos}'));
void _whatsapp(Contacto c) => _abrir(Uri.https('wa.me', '/${c.digitos}'));

/// Una línea con correo y teléfono: en la bienvenida (sobre el morado) y en
/// el inicio de sesión.
class ContactoLinea extends StatelessWidget {
  const ContactoLinea({super.key, this.sobreColor = false});

  /// Sobre el fondo morado de la bienvenida (texto claro).
  final bool sobreColor;

  @override
  Widget build(BuildContext context) => FutureBuilder<Contacto>(
    future: Contacto.leer(),
    initialData: Contacto.porDefecto,
    builder: (context, snap) {
      final c = snap.data ?? Contacto.porDefecto;
      return Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            tr('Contáctanos'),
            style: TextStyle(
              color: sobreColor ? OL.moradoClaro : OL.gris,
              fontSize: 12,
              fontWeight: FontWeight.w700,
            ),
          ),
          Wrap(
            alignment: WrapAlignment.center,
            children: [
              _EnlaceContacto(
                Icons.mail_outline_rounded,
                c.correo,
                () => _escribir(c),
                sobreColor,
              ),
              if (c.telefono.isNotEmpty)
                _EnlaceContacto(
                  c.whatsapp ? Icons.chat_outlined : Icons.phone_outlined,
                  c.telefonoLegible,
                  () => c.whatsapp ? _whatsapp(c) : _llamar(c),
                  sobreColor,
                ),
            ],
          ),
        ],
      );
    },
  );
}

class _EnlaceContacto extends StatelessWidget {
  const _EnlaceContacto(this.icono, this.texto, this.onTap, this.sobreColor);
  final IconData icono;
  final String texto;
  final VoidCallback onTap;
  final bool sobreColor;

  @override
  Widget build(BuildContext context) => TextButton.icon(
    onPressed: onTap,
    style: TextButton.styleFrom(
      foregroundColor: sobreColor ? OL.blanco : OL.morado,
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
    ),
    icon: Icon(icono, size: 18),
    label: Text(
      texto,
      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
    ),
  );
}

/// Tarjeta «Contacto» del perfil: correo, teléfono y WhatsApp.
class ContactoPerfil extends StatelessWidget {
  const ContactoPerfil({super.key});

  @override
  Widget build(BuildContext context) => FutureBuilder<Contacto>(
    future: Contacto.leer(),
    initialData: Contacto.porDefecto,
    builder: (context, snap) {
      final c = snap.data ?? Contacto.porDefecto;
      return Tarjeta(
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 6),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              tr('¿Necesitas ayuda? Escríbenos'),
              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
            ),
            const SizedBox(height: 4),
            _FilaContacto(
              Icons.mail_outline_rounded,
              tr('Correo'),
              c.correo,
              () => _escribir(c),
            ),
            if (c.telefono.isNotEmpty)
              _FilaContacto(
                Icons.phone_outlined,
                tr('Teléfono'),
                c.telefonoLegible,
                () => _llamar(c),
              ),
            if (c.whatsapp)
              _FilaContacto(
                Icons.chat_outlined,
                'WhatsApp',
                c.telefonoLegible,
                () => _whatsapp(c),
              ),
          ],
        ),
      );
    },
  );
}

class _FilaContacto extends StatelessWidget {
  const _FilaContacto(this.icono, this.titulo, this.valor, this.onTap);
  final IconData icono;
  final String titulo, valor;
  final VoidCallback onTap;

  @override
  // Fila propia y no ListTile: dentro de la Tarjeta (fondo blanco) el ListTile
  // pide un Material propio y lanza una aserción.
  Widget build(BuildContext context) => InkWell(
    onTap: onTap,
    borderRadius: BorderRadius.circular(12),
    child: Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          IconoCuadro(icono, tamano: 36, color: OL.morado),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  titulo,
                  style: const TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 13,
                    color: OL.gris,
                  ),
                ),
                Text(
                  valor,
                  style: const TextStyle(
                    color: OL.texto,
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ),
          const Icon(Icons.open_in_new_rounded, color: OL.gris, size: 18),
        ],
      ),
    ),
  );
}
