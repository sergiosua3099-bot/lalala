// =============================
//  BACKEND INNOTIVA - OPCIÓN B
// =============================

import express from "express";
import cors from "cors";
import multer from "multer";
import { OpenAI } from "openai";

const app = express();

// Para manejar archivos en memoria
const upload = multer({ storage: multer.memoryStorage() });

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// OpenAI INIT
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Ruta base
app.get("/", (req, res) => {
  res.json({ message: "🔥 Backend Innotiva funcionando ✔️" });
});

// =======================================
//  RUTA PRINCIPAL: RECIBIR FORMULARIO IA
// =======================================
app.post("/generate-image", upload.single("imagen"), async (req, res) => {
  try {
    console.log("🔥 /generate-image recibido");

    // 1. Validar imagen
    if (!req.file) {
      console.log("❌ No se recibió el archivo 'imagen'");
      return res.status(400).json({ error: "No se recibió la imagen" });
    }

    // 2. Obtener datos del form
    const ideaCliente = req.body.ideaCliente || "";
    const productId = req.body.productId || "";
    const variantId = req.body.variantId || "";
    const modo = req.body.modo || "auto";

    console.log("➡ Modo:", modo);
    console.log("➡ Producto ID:", productId);
    console.log("➡ Variant ID:", variantId);
    console.log("➡ Idea del cliente:", ideaCliente);

    // 3. BEFORE IMAGE (la original)
    const beforeBase64 = req.file.buffer.toString("base64");
    const beforeDataURL = `data:${req.file.mimetype};base64,${beforeBase64}`;

    // 4. Construir prompt dinámico
    let promptFinal = "Rediseña este espacio de forma elegante, minimalista y premium utilizando decoración de interiores de alta gama.";

    if (ideaCliente.trim() !== "") {
      promptFinal += " La idea del cliente es: " + ideaCliente;
    }

    console.log("🎨 Prompt final:", promptFinal);

    // 5. Llamar a OpenAI para generar imagen
    console.log("🧠 Enviando imagen a OpenAI (gpt-image-1)...");
    const result = await client.images.generate({
      model: "gpt-image-1",
      prompt: promptFinal,
      size: "1024x1024"
    });

    const afterBase64 = result.data[0].b64_json;
    const afterDataURL = `data:image/png;base64,${afterBase64}`;

    // 6. Responder JSON COMPLETO al frontend
    return res.json({
      before_img: beforeDataURL,
      after_img: afterDataURL,
      product_id: productId,
      variant_id: variantId,
      idea: ideaCliente,
      modo: modo,
      success: true
    });

  } catch (error) {
    console.error("❌ Error en /generate-image:", error);
    return res.status(500).json({
      error: "Error generando la imagen",
      details: error.message
    });
  }
});

// Puerto Render
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Innotiva Vision Backend escuchando en puerto ${PORT}`);
});
