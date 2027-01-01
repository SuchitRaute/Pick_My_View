import { type Preferences } from "../../../packages/cricket/model";
// Optional loopback-only Ollama adapter. Output is restricted to filter fields.
// The ranker, explanations and booking authority use catalogue facts exclusively.
export async function interpret(
  text: string,
  base: Preferences,
): Promise<Preferences | null> {
  const model = process.env.OLLAMA_MODEL;
  if (!text.trim() || !model) return null;
  try {
    const response = await fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(4000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        format: "json",
        options: { temperature: 0, num_predict: 96 },
        messages: [
          {
            role: "system",
            content:
              "Extract only explicit preferences. Return a JSON object with budget (integer INR per person), party (integer seat count), shade and access (booleans). Omit unspecified fields. Do not create facts or prices.",
          },
          { role: "user", content: text },
        ],
      }),
    });
    if (!response.ok) return null;
    const output = JSON.parse((await response.json()).message.content);
    if (
      !output ||
      Object.keys(output).some(
        (k) => !["budget", "party", "shade", "access"].includes(k),
      )
    )
      return null;
    const merged = { ...base, ...output };
    if (
      !Number.isInteger(merged.budget) ||
      merged.budget < 1 ||
      merged.budget > 100000 ||
      !Number.isInteger(merged.party) ||
      merged.party < 1 ||
      merged.party > 8 ||
      typeof merged.shade !== "boolean" ||
      typeof merged.access !== "boolean"
    )
      return null;
    return merged;
  } catch {
    return null;
  }
}
