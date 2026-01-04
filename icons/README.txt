# Iconos FENIX PWA

Para completar la instalación PWA, necesitas generar los archivos PNG desde el SVG.

## Instrucciones:

### Opción 1: Online (Rápido)
1. Ve a: https://convertio.co/svg-png/
2. Sube el archivo `icon.svg`
3. Descarga las versiones:
   - `icon-192.png` (192x192 px)
   - `icon-512.png` (512x512 px)
4. Colócalas en la carpeta `/icons`

### Opción 2: Command Line (si tienes ImageMagick)
```bash
convert icons/icon.svg -resize 192x192 icons/icon-192.png
convert icons/icon.svg -resize 512x512 icons/icon-512.png
```

### Opción 3: Editor de imágenes
Abre `icon.svg` en cualquier editor (Photoshop, GIMP, Figma) y exporta como PNG en ambos tamaños.

## Verificación:
Después de generar los PNG, tu estructura debe ser:
```
/workspace/
├── FENIX-1.9-CORREGIDO.html
├── manifest.json
├── sw.js
└── icons/
    ├── icon.svg
    ├── icon-192.png (generado)
    └── icon-512.png (generado)
```

## Importante:
- Los íconos deben tener fondo transparente o coincidir con el color del manifest
- El ícono de 512px se usa en la pantalla de splash
- El ícono de 192px se usa en el launcher de la app
