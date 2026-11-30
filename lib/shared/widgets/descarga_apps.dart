import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../app/theme.dart';
import '../../core/i18n/i18n.dart';
import 'icono_apple_stub.dart'
    if (dart.library.js_interop) 'icono_apple_web.dart';

/// Fichas públicas de la app en las tiendas.
const urlGooglePlay =
    'https://play.google.com/store/apps/details?id=com.torisoftt.onelingo';
const urlAppStore = 'https://apps.apple.com/app/id6836889939';

/// «Descarga la app» con un botón para Google Play y otro para el App Store.
/// Solo en la web: dentro de la app ya instalada no tiene sentido. El APK
/// directo sigue en onelingo.org/descargar/.
class DescargaApps extends StatelessWidget {
  const DescargaApps({super.key, this.sobreColor = false});

  /// Sobre el fondo morado de la bienvenida (texto claro).
  final bool sobreColor;

  @override
  Widget build(BuildContext context) {
    if (!kIsWeb) return const SizedBox.shrink();
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(
          tr('Descarga la app'),
          style: TextStyle(
            color: sobreColor ? OL.moradoClaro : OL.gris,
            fontSize: 12,
            fontWeight: FontWeight.w700,
          ),
        ),
        const SizedBox(height: 8),
        Wrap(
          alignment: WrapAlignment.center,
          spacing: 10,
          runSpacing: 8,
          children: [
            _BotonTienda(
              icono: Icons.android_rounded,
              tienda: 'Google Play',
              url: urlGooglePlay,
              sobreColor: sobreColor,
            ),
            _BotonTienda(
              icono: iconoAppStore,
              tienda: 'App Store',
              url: urlAppStore,
              sobreColor: sobreColor,
            ),
          ],
        ),
      ],
    );
  }
}

class _BotonTienda extends StatelessWidget {
  const _BotonTienda({
    required this.icono,
    required this.tienda,
    required this.url,
    required this.sobreColor,
  });
  final IconData icono;
  final String tienda, url;
  final bool sobreColor;

  @override
  Widget build(BuildContext context) => OutlinedButton.icon(
    onPressed: () => launchUrl(Uri.parse(url), webOnlyWindowName: '_blank'),
    style: OutlinedButton.styleFrom(
      foregroundColor: sobreColor ? OL.blanco : OL.morado,
      minimumSize: const Size(150, 44),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      side: BorderSide(
        color: sobreColor ? OL.moradoClaro : OL.morado,
        width: 1.5,
      ),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
    ),
    icon: Icon(icono, size: 20),
    label: Text(
      tienda,
      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
    ),
  );
}
