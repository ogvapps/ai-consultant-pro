"use server";

import { model } from "@/lib/gemini";
import { ClientFormData } from "@/lib/schemas";
import { saveAudit, deleteAudit, updateAudit } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Simple UUID generator if uuid package not available, or I'll just use crypto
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

  const prompt = `
    Act as an expert CTO and Digital Transformation Consultant.
    Analyze the following company profile:

    Name: ${data.name}
    Industry: ${data.industry}
    Size: ${data.size} employees
    Budget: ${data.budget}
    Current Tech Stack: ${data.techStack}
    Challenges: ${data.challenges}

    Generate a strategic digital transformation plan.
    Your response MUST be in valid JSON format with the following structure:
    {
      "executiveSummary": "Brief overview of the strategy",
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
        { "title": "...", "description": "...", "impact": "High/Medium/Low" }
      ],
      "recommendedTools": [
        { "name": "...", "category": "...", "reason": "..." }
      ],
      "roadmap": [
        { "phase": "Month 1", "focus": "...", "steps": ["...", "..."] },
        { "phase": "Month 2", "focus": "...", "steps": ["...", "..."] },
        { "phase": "Month 3", "focus": "...", "steps": ["...", "..."] }
      ]
    }
    
    Do not include markdown formatting like \`\`\`json. Just the raw JSON string.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean up if markdown was included despite instructions
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const auditData = JSON.parse(cleanText);

    // Save to DB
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
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  console.log(`[EMAIL SERVICE] Sending Audit ${auditId} to ${email}...`);
  console.log(`[EMAIL SERVICE] Email dispatched successfully.`);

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

    let prompt = "";
    if (section === "executiveSummary") {
      prompt = `
            Act as an expert CTO. Refine the Executive Summary for this company:
            Name: ${name}, Industry: ${industry}, Challenges: ${challenges}.
            
            Return ONLY a valid JSON object: { "executiveSummary": "New improved summary..." }
        `;
    } else if (section === "useCases") {
      prompt = `
            Act as an expert CTO. Generate 3 FRESH, high-impact AI use cases for:
            Name: ${name}, Industry: ${industry}, Challenges: ${challenges}.
            
            Return ONLY a valid JSON object: { "useCases": [{ "title": "...", "description": "...", "impact": "High/Medium/Low" }] }
        `;
    } else if (section === "recommendedTools") {
      prompt = `
            Act as an expert CTO. Suggest a modernized Tech Stack for:
            Stack: ${techStack}, Budget: ${budget}.
            
            Return ONLY a valid JSON object: { "recommendedTools": [{ "name": "...", "category": "...", "reason": "..." }] }
        `;
    } else if (section === "roadmap") {
      prompt = `
            Act as an expert CTO. Create a detailed 3-month implementation roadmap for:
            Name: ${name}, Industry: ${industry}.
            
            Return ONLY a valid JSON object: { "roadmap": [{ "phase": "...", "focus": "...", "steps": ["...", "..."] }] }
        `;
    } else {
      throw new Error("Invalid section");
    }

    prompt += `\nDo not include variables, markdown, or code blocks. Just raw JSON.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().replace(/```json/g, "").replace(/```/g, "").trim();
    const newData = JSON.parse(text);

    // Merge with existing data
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

    const prompt = `
      You are an expert Digital Transformation Consultant explaining a report you just generated.
      
      REPORT CONTEXT:
      ${context}

      CHAT HISTORY:
      ${chatHistory}

      USER: ${userMessage}

      Answer the user's question based strictly on the report context. 
      Be helpful, professional, and concise. 
      If the user asks something unrelated to the report, gently bring them back to the topic.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { success: true, text: response.text() };
  } catch (error) {
    console.error("Chat Error:", error);
    return { success: false, error: "Failed to process chat" };
  }
}

