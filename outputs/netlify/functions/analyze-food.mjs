const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body),
});

const extractText = (response) => {
  for (const item of response.output || []) {
    for (const content of item.content || []) {
      if (content.type === "output_text" && content.text) return content.text;
    }
  }
  return "";
};

export default async (request) => {
  if (request.method !== "POST") return json(405, { error: "Usa POST." });
  if (!process.env.OPENAI_API_KEY) return json(503, { error: "Falta configurar OPENAI_API_KEY en Netlify." });

  try {
    const { image } = await request.json();
    if (typeof image !== "string" || !image.startsWith("data:image/")) return json(400, { error: "Envía una imagen válida." });
    if (image.length > 7_000_000) return json(413, { error: "La foto es demasiado grande. Usa una imagen menor a 5 MB." });

    const prompt = `Analiza esta foto de comida. Devuelve solo JSON válido, sin Markdown, con esta estructura exacta:
{"foods":[{"name":"nombre claro","quantity":1,"unit":"porción","kcal":0,"protein_g":0,"carbs_g":0,"fat_g":0,"fiber_g":0}],"confidence":"baja|media|alta","note":"frase breve en español"}
Identifica solo alimentos visibles. Estima cantidades de manera conservadora. Si la foto no permite distinguir un ingrediente o porción, dilo en note y usa confidence baja. No des consejos médicos ni afirmes precisión clínica.`;

    const apiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: [{ role: "user", content: [{ type: "input_text", text: prompt }, { type: "input_image", image_url: image, detail: "low" }] }],
      }),
    });
    const apiBody = await apiResponse.json();
    if (!apiResponse.ok) return json(apiResponse.status, { error: apiBody?.error?.message || "No se pudo analizar la imagen." });
    const raw = extractText(apiBody).replace(/^```json\s*|\s*```$/g, "");
    const analysis = JSON.parse(raw);
    if (!Array.isArray(analysis.foods)) throw new Error("Respuesta sin alimentos.");
    analysis.foods = analysis.foods.slice(0, 12).map((food) => ({
      name: String(food.name || "Alimento"), quantity: Number(food.quantity) || 1, unit: String(food.unit || "porción"),
      kcal: Math.max(0, Math.round(Number(food.kcal) || 0)), protein_g: Math.max(0, Math.round(Number(food.protein_g) || 0)),
      carbs_g: Math.max(0, Math.round(Number(food.carbs_g) || 0)), fat_g: Math.max(0, Math.round(Number(food.fat_g) || 0)), fiber_g: Math.max(0, Math.round(Number(food.fiber_g) || 0)),
    }));
    return json(200, analysis);
  } catch (error) {
    return json(500, { error: "No se pudo interpretar la foto. Intenta otra imagen clara o corrige el alimento manualmente." });
  }
};
