import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:onelingo/shared/widgets/datos_contacto.dart';
import 'package:onelingo/shared/widgets/descarga_apps.dart';

/// Contacto público en la bienvenida y el perfil (Panel → Contacto).
void main() {
  test('lee el contacto del servidor y da formato al teléfono de EE. UU.', () {
    final c = Contacto.desdeJson({
      'correo': 'infoonelingo@gmail.com',
      'telefono': '+18644040391',
      'whatsapp': true,
    });
    expect(c.correo, 'infoonelingo@gmail.com');
    expect(c.telefonoLegible, '+1 (864) 404-0391');
    expect(c.digitos, '18644040391');
    expect(c.whatsapp, isTrue);
  });

  test('sin teléfono no hay WhatsApp; respuesta rara → correo por defecto', () {
    final sinTel = Contacto.desdeJson({
      'correo': 'a@b.co',
      'telefono': '',
      'whatsapp': true,
    });
    expect(sinTel.telefono, isEmpty);
    expect(sinTel.whatsapp, isFalse);
    expect(
      Contacto.desdeJson({'correo': ''}).correo,
      Contacto.porDefecto.correo,
    );
    expect(
      Contacto.desdeJson({'correo': 'x@y.ec', 'telefono': '+593 98 986 6102'})
          .telefonoLegible,
      '+593 98 986 6102',
    );
  });

  test('enlaces a las tiendas', () {
    expect(urlGooglePlay, contains('id=com.torisoftt.onelingo'));
    expect(urlAppStore, 'https://apps.apple.com/app/id6836889939');
  });

  testWidgets(
    'bienvenida y perfil muestran el correo aunque la API no responda',
    (t) async {
      await t.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            backgroundColor: Colors.deepPurple,
            body: Column(
              children: [
                ContactoLinea(sobreColor: true),
                ContactoPerfil(),
                DescargaApps(),
              ],
            ),
          ),
        ),
      );
      await t.pump();
      expect(find.text('infoonelingo@gmail.com'), findsNWidgets(2));
      // Fuera de la web no hay botones de tiendas.
      expect(find.text('App Store'), findsNothing);
    },
  );
}
