import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize official Gemini Client under recommended standards
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "dummy_key",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  app.use(express.json());

  // 1. Symptom Checker Endpoint
  app.post("/api/ai/symptom-checker", async (req, res) => {
    const { petType, age, symptoms } = req.body;
    if (!petType || !symptoms) {
      return res.status(400).json({ error: "Missing required fields: petType and symptoms are necessary." });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are an expert veterinary AI assistant for Pet Care Clinic Kothrud (Bhusari Colony, Pune).
Analyze symptoms for:
- Pet Type: ${petType}
- Age: ${age || "Not specified"}
- Symptoms: ${symptoms}

Generate a clear, structured JSON assessment. Do not use generic answers. Include the following sections:
- potentialCauses: array of strings of potential clinical causes.
- severityAssessment: string, must be either "LOW RISK", "MEDIUM RISK - Recommended Vet Visit", or "CRITICAL EMERGENCY - Seek immediate care".
- firstAidInstructions: array of actionable, safe first aid tips for the owner before seeing a doctor.
- doctorRecommendation: string, recommended clinician or service at Kothrud (e.g. Dr. Priya Sharma, Senior Surgeon or General Medicine or Emergency triage).
- disclaimer: string, standard veterinary disclaimer.

Format the output strictly as a JSON object inside a JSON code block.`,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      const cleaned = responseText.trim();
      res.json(JSON.parse(cleaned));
    } catch (error: any) {
      console.error("Symptom checker error:", error);
      res.status(500).json({ error: "Fail-safe clinical analysis offline. Please call Bhusari Colony emergency unit directly." });
    }
  });

  // 2. Diet Planner Endpoint
  app.post("/api/ai/diet-planner", async (req, res) => {
    const { breed, weight, age, activityLevel } = req.body;
    if (!breed) {
      return res.status(400).json({ error: "Pet Breed/Type is required" });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are a professional clinical pet nutritionist at Pet Care Clinic Kothrud, Pune.
Create a premium daily diet plan for:
- Breed: ${breed}
- Weight: ${weight || "Standard"} kg
- Age: ${age || "Adult"}
- Activity Level: ${activityLevel || "Moderate"}

Return a structured JSON object with:
- dailyCalories: string (e.g. "450 - 550 kcal/day")
- morningMeal: string (detailed morning prescription)
- eveningMeal: string (detailed evening prescription)
- hydrationAdvice: string (daily water standard)
- keyNutrients: array of strings (special dietary components like glucosamine, probiotics etc.)
- toxicAvoidanceLanes: array of strings (common hazardous foods or allergies for this target breed)

Format the response strictly as a JSON object.`,
        config: {
          responseMimeType: "application/json",
        }
      });
      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Diet planner error:", error);
      res.status(500).json({ error: "Our nutrition databases are temporarily offline. Please speak with our Kothrud clinic dietary unit directly." });
    }
  });

  // 3. Vaccination & Deworming Scheduler
  app.post("/api/ai/vaccination-scheduler", async (req, res) => {
    const { petName, petType, birthDate } = req.body;
    if (!petType || !birthDate) {
      return res.status(400).json({ error: "Pet Type and Birth Date are required" });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are a clinical immunologist at Pet Care Clinic Kothrud, Pune.
Calculate a custom vaccination and deworming schedule for:
- Pet Name: ${petName || "Pet"}
- Pet Type: ${petType}
- Birth Date: ${birthDate}

Provide the response as an array of schedule items under a standard timeline (6-8 Weeks, 10-12 Weeks, 14-16 Weeks, Annual Recurrances).
Return a JSON object containing:
- petTimeline: array of objects with fields:
  - stage: string (e.g., "6-8 Weeks (Puppy/Kitten Core)")
  - date: string (calculate the approximate calendar date based on Birth Date of ${birthDate})
  - vaccinations: array of strings (e.g. "DHLPPi 1st Core", "Deworming Dose 1", "FVRCP 1")
  - notes: string (clinical instruction or care tips for this development stage)

Format the response strictly as a JSON object.`,
        config: {
          responseMimeType: "application/json",
        }
      });
      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Vaccination scheduler error:", error);
      res.status(500).json({ error: "Failed to compile custom immunization timeline. Please consult Pet Care Clinic registration book." });
    }
  });

  // 4. Pet Breed & Characteristic Identifier
  app.post("/api/ai/breed-identifier", async (req, res) => {
    const { imageUrl } = req.body;
    if (!imageUrl) {
      return res.status(400).json({ error: "Pet image URL is required" });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are a canine and feline genetics and phenotype specialist at Pet Care Clinic Kothrud.
Analyze the requested breed phenotype (Preset/ImageUrl: ${imageUrl}).

Return a JSON object containing:
- breedName: string (identified primary breed or mix, e.g. "Golden Retriever", "Persian Cat", "Labrador Retriever")
- energyLevel: string (e.g., "Very High - Needs 60-90m brisk walks daily")
- groomingNeeds: string (e.g., "High - Daily brushing required to prevent matting")
- healthWatchpoints: list of strings (common genetic screening parameters like hip dysplasia, cardiomyopathy, renal watch)
- keyTraits: list of strings (behavioral temperament details)
- clinicalAdvice: string (custom advice snippet for veterinary care in Kothrud, Pune)

Format as a single JSON object.`,
        config: {
          responseMimeType: "application/json",
        }
      });
      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Breed identifier error:", error);
      res.status(500).json({ error: "Phenotypic analyzer offline. Our clinical staff can identify breed traits on physical inspection at Bhusari Colony." });
    }
  });

  // 5. Emergency Triage Assessment
  app.post("/api/ai/emergency-triage", async (req, res) => {
    const { symptomsSelected, customDetails } = req.body;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are the chief Emergency Triage Coordinator at Pet Care Clinic Kothrud, Bhusari Colony, Pune.
Evaluate the sudden onset emergency markers:
- Markers: ${symptomsSelected ? symptomsSelected.join(", ") : "None entered"}
- Custom details: ${customDetails || "None provided"}

Determine emergency level and urgent first-response directions.
Response JSON must be:
- riskLevel: string. MUST be exactly one of: "LOW RISK" | "MEDIUM RISK" | "CRITICAL EMERGENCY"
- flashingUrgencyText: string (e.g. "IMMEDIATE ER VISIT REQUIRED" or "Monitor Closely & See Vet Tomorrow")
- criticalFirstStep: string (the single most important immediate action the owner should take)
- emergencyActions: array of strings of steps (maximum 3 steps)
- recommendedDoctor: string (expert clinician available for this)

Format strictly as a JSON object.`,
        config: {
          responseMimeType: "application/json",
        }
      });
      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Emergency triage error:", error);
      res.status(500).json({ error: "Failed to execute triage diagnostics. Place immediate direct cell call to +91 88888 88888." });
    }
  });

  // Serve static assets or compile dynamically in Development via Vite
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files from the dist directory in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FULL-STACK VET SERVER] Running securely on port ${PORT}`);
  });
}

startServer();
