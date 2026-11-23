-- Datos de contacto públicos, editables desde el panel (Panel → Contacto).
-- Una sola fila. Sin teléfono, la web no muestra ninguno.
CREATE TABLE IF NOT EXISTS contacto (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  correo text NOT NULL,
  telefono text NOT NULL DEFAULT '',
  whatsapp boolean NOT NULL DEFAULT false,
  actualizado_en timestamptz NOT NULL DEFAULT now()
);
INSERT INTO contacto (id, correo) VALUES (true, 'infoonelingo@gmail.com') ON CONFLICT DO NOTHING;
