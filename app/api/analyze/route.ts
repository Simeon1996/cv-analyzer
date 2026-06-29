import OpenAI from 'openai';
import type { ResponseInput } from 'openai/resources/responses/responses';
import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;

const MODEL = process.env.OPENAI_MODEL ?? 'gpt-5.5';
let client: OpenAI | null = null;

function getClient() {
  client ??= new OpenAI();
  return client;
}

const SYSTEM_PROMPT = `You are a world-class CV/resume expert with 20+ years of experience in recruitment, talent acquisition, and career coaching across all industries. You evaluate CVs against the highest professional standards.`;

const ANALYSIS_PROMPT = `Analyze this CV against the highest professional standards. Return ONLY valid JSON — no markdown, no explanation, just the raw JSON object.

Required JSON structure:
{
  "score": <integer 0-100, overall quality score>,
  "strengths": [<array of 5-7 specific, actionable strengths>],
  "improvements": [<array of 5-7 specific, actionable improvements>],
  "components": {
    "contactInfo": {
      "score": <integer 0-100>,
      "status": <"excellent"|"good"|"fair"|"poor"|"missing">,
      "feedback": "<2-3 sentence specific feedback>"
    },
    "professionalSummary": {
      "score": <integer 0-100>,
      "status": <"excellent"|"good"|"fair"|"poor"|"missing">,
      "feedback": "<2-3 sentence specific feedback>"
    },
    "workExperience": {
      "score": <integer 0-100>,
      "status": <"excellent"|"good"|"fair"|"poor"|"missing">,
      "feedback": "<2-3 sentence specific feedback>"
    },
    "education": {
      "score": <integer 0-100>,
      "status": <"excellent"|"good"|"fair"|"poor"|"missing">,
      "feedback": "<2-3 sentence specific feedback>"
    },
    "skills": {
      "score": <integer 0-100>,
      "status": <"excellent"|"good"|"fair"|"poor"|"missing">,
      "feedback": "<2-3 sentence specific feedback>"
    },
    "formatting": {
      "score": <integer 0-100>,
      "status": <"excellent"|"good"|"fair"|"poor">,
      "feedback": "<2-3 sentence specific feedback>"
    },
    "atsOptimization": {
      "score": <integer 0-100>,
      "status": <"excellent"|"good"|"fair"|"poor">,
      "feedback": "<2-3 sentence specific feedback>"
    }
  }
}

Evaluation criteria:
- Contact Info: full name, professional email, phone, LinkedIn URL, location (city/country)
- Professional Summary: compelling 3-5 line overview with value proposition and key differentiators
- Work Experience: reverse chronological, quantified achievements, strong action verbs, relevant responsibilities
- Education: institutions, degrees, dates, GPA if strong (>3.5), relevant coursework/honors
- Skills: relevant technical and soft skills, organized by category, appropriate depth
- Formatting: consistent layout, readable fonts, 1-2 page length, proper white space, no typos
- ATS Optimization: standard section headers, keyword density, no graphics/tables that confuse parsers, clean formatting`;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isTXT = file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');

    if (!isPDF && !isTXT) {
      return NextResponse.json({ error: 'Only PDF and TXT files are supported' }, { status: 400 });
    }

    let input: ResponseInput;

    if (isPDF) {
      const base64 = Buffer.from(bytes).toString('base64');
      input = [
        {
          role: 'user',
          content: [
            {
              type: 'input_file',
              filename: file.name,
              file_data: `data:application/pdf;base64,${base64}`,
            },
            {
              type: 'input_text',
              text: ANALYSIS_PROMPT,
            },
          ],
        },
      ];
    } else {
      const text = Buffer.from(bytes).toString('utf-8');
      input = [
        {
          role: 'user',
          content: `${ANALYSIS_PROMPT}\n\nCV CONTENT:\n${text}`,
        },
      ];
    }

    const response = await getClient().responses.create({
      model: MODEL,
      max_output_tokens: 4096,
      instructions: SYSTEM_PROMPT,
      input,
      text: {
        format: { type: 'json_object' },
      },
    });

    if (!response.output_text) {
      throw new Error('No text response from OpenAI');
    }

    let jsonText = response.output_text.trim();
    // Strip markdown code blocks if present
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) jsonText = jsonMatch[1].trim();

    const analysis = JSON.parse(jsonText);
    return NextResponse.json(analysis);
  } catch (error) {
    console.error('CV analysis error:', error);
    const message = error instanceof Error ? error.message : 'Analysis failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
