# NutriVista con análisis de fotos

1. Crea o conecta este sitio a un proyecto de Netlify que admita Functions (Git o Netlify CLI; Netlify Drop solo publica archivos estáticos).
2. En Netlify abre **Project configuration → Environment variables**.
3. Agrega `OPENAI_API_KEY` con tu clave de API. No la escribas dentro de ningún archivo.
4. Opcional: agrega `OPENAI_MODEL` para elegir el modelo de visión autorizado en tu cuenta. Si se omite, la función usa `gpt-4.1-mini`.
5. Publica de nuevo. La aplicación llamará a `/.netlify/functions/analyze-food`.

Las detecciones y los nutrientes son estimaciones. El usuario debe confirmar y corregir alimentos y porciones; no usar como diagnóstico, dosis de insulina ni decisión médica.
