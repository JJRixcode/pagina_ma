# 🩺 ¡Feliz Día del Médico, Cucha! 💙

Tarjeta animada: un sobre que se abre con confeti, fuegos artificiales (algunos en forma de corazón), emojis médicos flotando, electrocardiograma, corazón latiendo y una "receta del día".

## Archivos

```
index.html   → contenido y textos de la tarjeta
styles.css   → diseño y animaciones
script.js    → confeti, fuegos artificiales, sonido
img/mama.jpg → la foto
```

## Cambiar los textos

Todo está en `index.html`: el mensaje (`<div class="message">`), la receta (`<div class="rx">`) y la firma (`<p class="signature">`).

## Publicar en GitHub Pages

1. Crea un repositorio nuevo **público** en GitHub, por ejemplo `feliz-dia-del-medico`.
2. Desde esta carpeta:

   ```bash
   git init
   git add .
   git commit -m "Tarjeta Día del Médico"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/feliz-dia-del-medico.git
   git push -u origin main
   ```

3. En GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)` → **Save**.
4. En 1–2 minutos queda en: `https://TU_USUARIO.github.io/feliz-dia-del-medico/`

> 💡 Para que la foto salga en la vista previa de WhatsApp, cambia en `index.html` la línea
> `og:image` por la URL completa (ya está puesta para JJRixcode):
> `https://TU_USUARIO.github.io/feliz-dia-del-medico/img/mama.jpg`
