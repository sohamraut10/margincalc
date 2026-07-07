import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { profit, otherIncome } = await req.json();

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY not configured" },
      { status: 500 }
    );
  }

  const prompt = `You are an expert Indian tax advisor specializing in F&O traders.

A trader has:
- F&O business income/profit this year: ₹${profit}
- Other income (salary, etc.): ₹${otherIncome}

Provide:
1. Rough estimated total tax liability (use 30% slab + 4% cess for simplicity, but note it).
2. 4 specific, legal, actionable tax-saving recommendations for F&O traders before March 31.
3. Exact advance tax amount they should pay by 15 March.
4. ITR form recommendation and any audit risk.
5. A short checklist for their CA.

Keep it concise, practical, and use Indian Rupee format. Do not give generic advice.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(err);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate response.";

    const lines = text.split('\n').map((l: string) => l.trim()).filter(Boolean);
    const suggestions = lines
      .filter((line: string) => /^\d\./.test(line) || line.startsWith('-') || line.startsWith('•'))
      .slice(0, 4)
      .map((l: string) => l.replace(/^\d\.\s*|^[-•]\s*/, ''));

    return NextResponse.json({
      raw: text,
      taxLiability: Math.round((profit + otherIncome) * 0.31),
      suggestions: suggestions.length > 0 ? suggestions : lines.slice(0, 4),
      message: text,
    });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to generate AI plan. " + error.message },
      { status: 500 }
    );
  }
}
