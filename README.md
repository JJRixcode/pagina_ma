# 🩺 ¡Feliz Día del Médico, Cucha! 💙

Tarjeta animada: un sobre que se abre con confeti, fuegos artificiales (algunos en forma de corazón), emojis médicos flotando, electrocardiograma y sonido de caja musical.

👉 https://jjrixcode.github.io/pagina_ma/

## Archivos

```
index.html   → contenido y textos de la tarjeta
styles.css   → diseño y animaciones
script.js    → confeti, fuegos artificiales, sonido
img/mama.jpg    → foto principal
img/ovejita.jpg → foto pequeña del final
```

## Cambiar los textos

El mensaje está en `index.html`, dentro de `<div class="message">`.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo **público** en GitHub, por ejemplo `pagina_ma`.
2. Desde esta carpeta:

   ```bash
   git init
   git add .
   git commit -m "Tarjeta Día del Médico"
   git branch -M main
   git remote add origin https://github.com/JJRixcode/pagina_ma.git
   git push -u origin main
   ```

3. En GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)` → **Save**.
4. En 1–2 minutos queda en: `https://JJRixcode.github.io/pagina_ma/`
