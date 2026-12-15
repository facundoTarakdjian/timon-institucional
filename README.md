# Timon · Panel institucional (demo)

Demo del panel para colegios de Timon. Datos 100 % simulados (60 alumnos de 5.º año, 70 % con el proceso completo).

- **Resumen del curso:** avance, duración, evolución de la claridad para decidir, alertas, consentimientos, intereses (áreas, carreras, universidades, materias, RIASEC, Herrmann) y conclusiones para el colegio.
- **Avance por alumno:** tabla con módulo actual (x/13), fechas, estado, consentimiento, alertas; informe individual y respuestas en crudo protegidos con contraseña; liberación del informe con confirmación.

Contraseña de la demo: `timon2026` (validación solo en el navegador, no es seguridad real).

## Correr local
```bash
npm install
npm run dev
```

## Deploy
1. Crear un repo en GitHub y subir esta carpeta.
2. En Vercel: Add New → Project → importar el repo → Deploy (sin variables de entorno).
