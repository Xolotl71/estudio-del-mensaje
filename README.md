# Estudio del Mensaje – PWA MVP 0.1.0

Primera versión web instalable (PWA) para Android.

## Funciones incluidas
- Almacenamiento local mediante IndexedDB.
- Importación de texto pegado o archivos TXT.
- Identificación de encabezados del tipo `56-0805 - TÍTULO`.
- Separación de párrafos numerados.
- Importaciones por tandas: permite añadir párrafos nuevos y continuar texto de un párrafo existente.
- Biblioteca y lector.
- Búsqueda literal sin conexión.
- Favoritos.

## Importante
Esta versión no descarga automáticamente Message Hub, no procesa PDF y no incluye todavía IA. Esas funciones requieren pruebas adicionales y conexión/servicio para la IA.

## Cómo instalarla en Android
Una PWA debe publicarse en una dirección HTTPS para que Chrome permita instalarla y activar el modo sin conexión.
1. Publica el contenido de esta carpeta en un alojamiento HTTPS (por ejemplo, GitHub Pages).
2. Abre esa dirección en Chrome en Android.
3. Menú ⋮ > Instalar aplicación (o Añadir a pantalla de inicio).
4. Abre la aplicación al menos una vez con conexión para que se guarde la interfaz; después la shell funciona sin conexión.

## Privacidad y almacenamiento
Los mensajes se guardan en IndexedDB del navegador en ese dispositivo. No se sincronizan automáticamente ni se respaldan en la nube. Si se borran los datos del sitio o se desinstala/limpia el navegador, pueden perderse. Exportación y copia de seguridad se añadirán en una siguiente versión.

## Prueba de importación
Pega un texto como:
```
56-0805 - LA IGLESIA Y SU CONDICIÓN
54 ... texto del párrafo
55 ... texto del párrafo
```
Para continuar una importación, pega el mismo encabezado y el número de párrafo con el texto adicional. La app intentará fusionar el contenido.
