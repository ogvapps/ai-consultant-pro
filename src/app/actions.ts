"use server";

import { model } from "@/lib/gemini";
import { ClientFormData } from "@/lib/schemas";
import { saveAudit, deleteAudit, updateAudit } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Simple UUID generator
function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

export async function generateAuditAction(data: ClientFormData) {
  const { auth } = await import("@/auth");
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized: User invalid");
  }

  if (!process.env.GOOGLE_API_KEY) {
    throw new Error("API Key not configured");
  }

  // --- MODIFICADO: Prompt en Español ---
  const prompt = `
    Actúa como un experto CTO y Consultor de Transformación Digital.
    Analiza el siguiente perfil de empresa:

    Nombre: ${data.name}
    Industria: ${data.industry}
    Tamaño: ${data.size} empleados
    Presupuesto: ${data.budget}
    Tech Stack actual: ${data.techStack}
    Desafíos: ${data.challenges}

    Genera un plan estratégico de transformación digital.
    
    IMPORTANTE:
    1. Tu respuesta DEBE ser un JSON válido.
    2. Las CLAVES (keys) del JSON deben mantenerse en INGLÉS (ej: "executiveSummary", "useCases") para compatibilidad con el código.
    3. Los VALORES (el contenido de texto) deben estar estrictamente en ESPAÑOL.

    Estructura requerida del JSON:
    {
      "executiveSummary": "Resumen breve de la estrategia en español...",
      "maturityScores": {
        "overall": 0-100,
        "breakdown": {
            "Strategy": 0-100,
            "Technology": 0-100,
            "Data": 0-100,
            "Process": 0-100,
            "People": 0-100
        }
      },
      "useCases": [
        { "title": "Título en español", "description": "Descripción en español...", "impact": "High/Medium/Low" }
      ],
      "recommendedTools": [
        { "name": "Nombre herramienta", "category": "Categoría en español", "reason": "Motivo en español..." }
      ],
      "roadmap": [
        { "phase": "Mes 1", "focus": "Enfoque en español...", "steps": ["Paso 1 en español...", "Paso 2..."] },
        { "phase": "Mes 2", "focus": "...", "steps": ["...", "..."] },
        { "phase": "Mes 3", "focus": "...", "steps": ["...", "..."] }
      ]
    }
    
    No incluyas formato markdown como \`\`\`json. Solo el string JSON crudo.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const auditData = JSON.parse(cleanText);

    const record = {
      id: generateId(),
      userId: session.user.id,
      name: data.name,
      industry: data.industry,
      date: new Date().toISOString().split('T')[0],
      status: "Completed" as const,
      data: auditData,
      context: data
    };

    await saveAudit(record);

    return auditData;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate audit plan");
  }
}

export async function deleteAuditAction(id: string) {
  try {
    const { auth } = await import("@/auth");
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };

    const success = await deleteAudit(id, session.user.id);
    if (success) {
      revalidatePath("/");
      return { success: true };
    } else {
      return { success: false, error: "Audit not found or unauthorized" };
    }
  } catch (error) {
    console.error("Delete Error:", error);
    return { success: false, error: "Failed to delete audit" };
  }
}

export async function updateAuditAction(id: string, data: any) {
  try {
    const { auth } = await import("@/auth");
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };

    const success = await updateAudit(id, data, session.user.id);
    if (success) {
      revalidatePath("/");
      revalidatePath(`/clients/${id}`);
      return { success: true };
    } else {
      return { success: false, error: "Audit not found or unauthorized" };
    }
  } catch (error) {
    console.error("Update Error:", error);
    return { success: false, error: "Failed to update audit" };
  }
}

export async function emailAuditAction(auditId: string, email: string) {
  await new Promise(resolve => setTimeout(resolve, 1500));
  console.log(`[EMAIL SERVICE] Sending Audit ${auditId} to ${email}...`);
  return { success: true };
}

export async function regenerateSectionAction(auditId: string, section: string) {
  try {
    const { getAuditById, updateAudit } = await import("@/lib/db");
    const audit = await getAuditById(auditId);

    if (!audit || !audit.context) {
      throw new Error("Audit context missing, cannot regenerate");
    }

    const { name, industry, size, budget, techStack, challenges } = audit.context;

    // --- MODIFICADO: Prompts de regeneración en Español ---
    let prompt = "";
    const baseInstruction = "Actúa como experto CTO. Responde estrictamente en JSON válido. El contenido debe estar en ESPAÑOL.";

    if (section === "executiveSummary") {
      prompt = `
            ${baseInstruction}
            Refina el Resumen Ejecutivo para esta empresa:
            Nombre: ${name}, Industria: ${industry}, Desafíos: ${challenges}.
            
            Return ONLY a valid JSON object: { "executiveSummary": "Nuevo resumen mejorado en español..." }
        `;
    } else if (section === "useCases") {
      prompt = `
            ${baseInstruction}
            Genera 3 NUEVOS casos de uso de IA de alto impacto para:
            Nombre: ${name}, Industria: ${industry}.
            
            Return ONLY a valid JSON object: { "useCases": [{ "title": "Título Español", "description": "Descripción Español...", "impact": "High/Medium/Low" }] }
        `;
    } else if (section === "recommendedTools") {
      prompt = `
            ${baseInstruction}
            Sugiere un Tech Stack modernizado para:
            Stack actual: ${techStack}, Presupuesto: ${budget}.
            
            Return ONLY a valid JSON object: { "recommendedTools": [{ "name": "...", "category": "Categoría en Español", "reason": "Motivo en Español..." }] }
        `;
    } else if (section === "roadmap") {
      prompt = `
            ${baseInstruction}
            Crea una hoja de ruta de implementación de 3 meses para:
            Nombre: ${name}, Industria: ${industry}.
            
            Return ONLY a valid JSON object: { "roadmap": [{ "phase": "...", "focus": "Enfoque en Español...", "steps": ["Paso en Español...", "..."] }] }
        `;
    } else {
      throw new Error("Invalid section");
    }

    prompt += `\nDo not include variables, markdown, or code blocks. Just raw JSON.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().replace(/```json/g, "").replace(/```/g, "").trim();
    const newData = JSON.parse(text);

    const updatedData = { ...audit.data, ...newData };

    await updateAudit(auditId, updatedData);
    revalidatePath(`/clients/${auditId}`);

    return { success: true, data: updatedData };

  } catch (error) {
    console.error("Regenerate Error:", error);
    return { success: false, error: "Failed to regenerate section" };
  }
}

export async function chatAction(auditData: any, history: any[], userMessage: string) {
  try {
    const context = JSON.stringify(auditData, null, 2);
    const chatHistory = history.map(m => `${m.role === 'user' ? 'User' : 'Consultant'}: ${m.parts}`).join('\n');

    // --- MODIFICADO: Prompt del Chat en Español ---
    const prompt = `
      Eres un Consultor experto en Transformación Digital explicando un reporte que acabas de generar.
      
      CONTEXTO DEL REPORTE:
      ${context}

      HISTORIAL DE CHAT:
      ${chatHistory}

      USUARIO: ${userMessage}

      Responde a la pregunta del usuario basándote estrictamente en el contexto del reporte.
      Tu respuesta debe ser en ESPAÑOL, profesional, útil y concisa.
      Si el usuario pregunta algo no relacionado, guíalo amablemente de vuelta al tema.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { success: true, text: response.text() };
  } catch (error) {
    console.error("Chat Error:", error);
    return { success: false, error: "Failed to process chat" };
  }
}