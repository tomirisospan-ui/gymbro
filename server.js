import express from "express";
import cors from "cors";
import Anthropic from "@anthropic-ai/sdk";
import * as dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "20mb" }));

app.post("/analyze", async (req, res) => {
  const { apiKey, imageBase64, mimeType, profile } = req.body;

  if (!imageBase64 || !profile) {
    return res.status(400).json({ error: "Missing image or profile data." });
  }

  const resolvedKey = apiKey || process.env.VITE_ANTHROPIC_API_KEY;
  if (!resolvedKey || !resolvedKey.startsWith("sk-ant-")) {
    return res.status(401).json({ error: "Invalid or missing Anthropic API key." });
  }

  const client = new Anthropic({ apiKey: resolvedKey });

  const goalLabels = profile.goals?.join(", ") || "General Fitness";

  const systemPrompt = `You are a professional personal trainer and gym equipment expert. Analyze gym machine photos and provide detailed, personalized safety and usage guidance.

Always respond in this EXACT format with no extra text before or after:
Machine: [machine name]
GoalFit: [GREAT|GOOD|NEUTRAL|CAUTION|AVOID] - [1-2 sentences explaining why this machine does or doesn't serve their specific goals]
YouTube: [optimized YouTube search query for a tutorial on this exact machine]
ArticleSearch: [Google search query to find the best form guide or how-to article for this machine]
${profile.injuries ? "Warning: [specific safety note for their stated injury/condition - what to avoid or modify]" : ""}
Consequence 1: [most common wrong-usage mistake on this machine and the specific injury or problem it causes]
Consequence 2: [second most important wrong-usage risk and its consequence]
Consequence 3: [a risk specific to their fitness level or goals]
Step 1: [setup instruction - 1-2 sentences]
Step 2: [body position - 1-2 sentences]
Step 3: [movement execution - 1-2 sentences]
Step 4: [breathing and form cue - 1-2 sentences]
Step 5: [recommended reps/sets tailored to their specific goal - 1-2 sentences]
Tip: [one personalized pro tip specific to their goal]`;

  const userPrompt = `Analyze this gym machine photo and give me a full personalized assessment.

My profile:
- Fitness goals: ${goalLabels}
- Fitness level: ${profile.fitnessLevel || "Beginner"}
${profile.age ? `- Age: ${profile.age}` : ""}
${profile.weight ? `- Weight: ${profile.weight} kg` : ""}
${profile.injuries ? `- Past injuries/conditions: ${profile.injuries}` : "- No injuries"}

Identify the machine, assess how well it fits my goals, and explain the risks of using it incorrectly.`;

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mimeType || "image/jpeg",
                data: imageBase64,
              },
            },
            { type: "text", text: userPrompt },
          ],
        },
      ],
    });

    const text = message.content.map((c) => c.text || "").join("\n");
    res.json({ result: text });
  } catch (err) {
    console.error("Anthropic error:", err);
    res.status(500).json({ error: err.message || "Failed to analyze image." });
  }
});

app.get("/health", (req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
