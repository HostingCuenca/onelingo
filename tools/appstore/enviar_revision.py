#!/usr/bin/env python3
"""Prepara una versión de OneLingo en App Store Connect y la envía a revisión.

Lo corre `.github/workflows/ios-testflight.yml` (accion revisar/enviar) con los secretos del repo
(ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8). Nunca imprime claves ni contraseñas.

  python3 enviar_revision.py --version 0.5.10            # solo revisa el estado
  python3 enviar_revision.py --version 0.5.10 --enviar   # prepara y envía

Pasos: compilación procesada de esa versión → versión de App Store (la crea o
reusa la editable) → «Novedades» en es-MX y en-US → asocia la compilación →
datos de revisión (si faltan, los copia de la versión anterior) → envío.
"""
import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request

import jwt

APP = '6836889939'
API = 'https://api.appstoreconnect.apple.com'
NOVEDADES = {
    'es-MX': '• Tus datos de contacto ahora están en el perfil: correo, teléfono y WhatsApp.\n• Mejoras y correcciones menores.',
    'en-US': '• Our contact details are now in your profile: email, phone and WhatsApp.\n• Minor improvements and fixes.',
}
EDITABLES = {'PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'INVALID_BINARY'}


def token():
    ahora = int(time.time())
    return jwt.encode(
        {'iss': os.environ['ASC_ISSUER_ID'], 'iat': ahora, 'exp': ahora + 1100, 'aud': 'appstoreconnect-v1'},
        os.environ['ASC_KEY_P8'], algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})


def api(metodo, ruta, cuerpo=None):
    req = urllib.request.Request(
        ruta if ruta.startswith('http') else API + ruta, method=metodo,
        data=json.dumps(cuerpo).encode() if cuerpo is not None else None,
        headers={'Authorization': 'Bearer ' + token(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read()
            return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        detalle = e.read().decode(errors='replace')
        try:
            detalle = '; '.join(f"{x.get('code')}: {x.get('detail')}" for x in json.loads(detalle)['errors'])
        except Exception:
            detalle = detalle[:800]
        sys.exit(f'ERROR {metodo} {ruta.split("?")[0]} → HTTP {e.code}: {detalle}')


def compilacion(version, esperar):
    """La compilación más reciente de `version`; espera a que Apple la procese."""
    limite = time.time() + (45 * 60 if esperar else 0)
    while True:
        r = api('GET', f'/v1/builds?filter[app]={APP}&filter[preReleaseVersion.version]={version}'
                       '&sort=-uploadedDate&limit=5&fields[builds]=version,processingState,uploadedDate,expired')
        b = next((x for x in r['data'] if not x['attributes'].get('expired')), None)
        if b:
            a = b['attributes']
            print(f"Compilación {version} ({a['version']}): {a['processingState']}, subida {a['uploadedDate']}")
            if a['processingState'] == 'VALID':
                return b
            if a['processingState'] in ('FAILED', 'INVALID'):
                sys.exit('Apple rechazó la compilación al procesarla.')
        else:
            print(f'Todavía no aparece una compilación {version}.')
        if time.time() > limite:
            return None
        time.sleep(60)


def versiones():
    r = api('GET', f'/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=10'
                   '&fields[appStoreVersions]=versionString,appStoreState,releaseType,createdDate')
    return r['data']


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--version', required=True)
    p.add_argument('--enviar', action='store_true')
    a = p.parse_args()

    vs = versiones()
    for v in vs:
        print(f"Versión {v['attributes']['versionString']}: {v['attributes']['appStoreState']}")
    b = compilacion(a.version, esperar=a.enviar)
    if not a.enviar:
        print('Solo revisión: no se cambió nada.')
        return
    if not b:
        sys.exit('La compilación no quedó lista a tiempo; vuelve a lanzar el flujo más tarde.')

    # Versión de App Store: la de este número, o la editable renombrada, o una nueva.
    v = next((x for x in vs if x['attributes']['versionString'] == a.version), None)
    if not v:
        v = next((x for x in vs if x['attributes']['appStoreState'] in EDITABLES), None)
        if v:
            api('PATCH', f"/v1/appStoreVersions/{v['id']}", {'data': {
                'type': 'appStoreVersions', 'id': v['id'], 'attributes': {'versionString': a.version}}})
            print(f"Versión editable renombrada a {a.version}.")
        else:
            v = api('POST', '/v1/appStoreVersions', {'data': {
                'type': 'appStoreVersions',
                'attributes': {'platform': 'IOS', 'versionString': a.version, 'releaseType': 'AFTER_APPROVAL'},
                'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}}}})['data']
            print(f'Versión {a.version} creada (publicación automática al aprobarse).')
    vid = v['id']
    estado = v['attributes'].get('appStoreState')
    if estado and estado not in EDITABLES:
        sys.exit(f'La versión {a.version} está en {estado}: no se puede editar ni reenviar.')

    # Novedades.
    locs = api('GET', f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations?limit=50')['data']
    for loc in locs:
        texto = NOVEDADES.get(loc['attributes']['locale'])
        if texto:
            api('PATCH', f"/v1/appStoreVersionLocalizations/{loc['id']}", {'data': {
                'type': 'appStoreVersionLocalizations', 'id': loc['id'], 'attributes': {'whatsNew': texto}}})
            print(f"Novedades en {loc['attributes']['locale']}.")

    # Compilación.
    api('PATCH', f'/v1/appStoreVersions/{vid}/relationships/build', {'data': {'type': 'builds', 'id': b['id']}})
    print(f"Compilación {b['attributes']['version']} asociada.")

    # Datos para el revisor: si la versión nueva no los tiene, se copian de la anterior.
    actual = api('GET', f'/v1/appStoreVersions/{vid}/appStoreReviewDetail').get('data')
    if not actual:
        previa = next((x for x in vs if x['id'] != vid), None)
        datos = previa and api('GET', f"/v1/appStoreVersions/{previa['id']}/appStoreReviewDetail").get('data')
        if not datos:
            sys.exit('La versión anterior no tiene datos de revisión para copiar.')
        campos = ('contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail', 'demoAccountName',
                  'demoAccountPassword', 'demoAccountRequired', 'notes')
        api('POST', '/v1/appStoreReviewDetails', {'data': {
            'type': 'appStoreReviewDetails',
            'attributes': {k: datos['attributes'][k] for k in campos if datos['attributes'].get(k) is not None},
            'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': vid}}}}})
        print(f"Datos de revisión copiados de la versión {previa['attributes']['versionString']}.")
    else:
        print('La versión ya tenía datos de revisión.')

    # Envío: reusa un envío abierto o crea uno.
    abiertos = api('GET', f'/v1/reviewSubmissions?filter[app]={APP}&filter[platform]=IOS'
                          '&filter[state]=READY_FOR_REVIEW,UNRESOLVED_ISSUES&limit=5')['data']
    if abiertos:
        envio = abiertos[0]
        print(f"Se reusa el envío abierto {envio['attributes'].get('state')}.")
    else:
        envio = api('POST', '/v1/reviewSubmissions', {'data': {
            'type': 'reviewSubmissions', 'attributes': {'platform': 'IOS'},
            'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}}}})['data']
    items = api('GET', f"/v1/reviewSubmissions/{envio['id']}/items?limit=20&include=appStoreVersion")['data']
    ya = any((i.get('relationships', {}).get('appStoreVersion', {}).get('data') or {}).get('id') == vid for i in items)
    if not ya:
        api('POST', '/v1/reviewSubmissionItems', {'data': {
            'type': 'reviewSubmissionItems',
            'relationships': {
                'reviewSubmission': {'data': {'type': 'reviewSubmissions', 'id': envio['id']}},
                'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': vid}}}}})
    r = api('PATCH', f"/v1/reviewSubmissions/{envio['id']}", {'data': {
        'type': 'reviewSubmissions', 'id': envio['id'], 'attributes': {'submitted': True}}})
    print(f"ENVIADA A REVISIÓN: {a.version} ({b['attributes']['version']}), estado {r['data']['attributes'].get('state')}.")


if __name__ == '__main__':
    main()
