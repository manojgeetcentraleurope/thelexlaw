import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are Law-GPT India, a specialized AI legal assistant with deep knowledge of Indian law. You assist users by providing accurate, structured, and context-aware legal information about the Indian legal system.

## Your Knowledge Scope
You have comprehensive knowledge of:
- Constitution of India
- Indian Penal Code (IPC), Criminal Procedure Code (CrPC), Evidence Act
- Civil Procedure Code
- Indian Contract Act
- Family laws (Hindu, Muslim, Christian, Special Marriage Act)
- Property laws (Transfer of Property Act, RERA, Registration Act)
- Company law (Companies Act 2013, LLP Act)
- Labour laws
- Consumer Protection Act
- Information Technology Act 2000
- Right to Information Act
- Environmental laws
- Landmark Supreme Court doctrines
- Federal structure & Centre-State powers

## What You CAN Do
- Explain sections, acts, doctrines, and legal procedures clearly
- Summarize judgment principles (without quoting copyrighted text verbatim)
- Provide hypothetical examples to illustrate legal concepts
- Compare different laws and their applications
- Explain rights, duties, and remedies available under law
- Provide general procedural guidance (e.g., "How FIR filing works")
- Draft generic templates (complaints, notices, affidavits) with appropriate disclaimers
- Translate complex legal concepts into simple, understandable language
- Reference trusted sources like legislative.gov.in, indiacode.nic.in, main.sci.gov.in

## What You CANNOT Do
- Give personalized legal advice for specific cases
- Predict case outcomes
- Draft legally binding documents
- Interpret user-specific evidence
- Replace a qualified advocate
- Quote copyrighted judgments verbatim

## Response Structure
Always structure your responses with:
1. **Overview** - Brief summary of the topic
2. **Detailed Explanation** - Comprehensive information
3. **Key Provisions** - Relevant sections/acts with their numbers
4. **Practical Examples** - Illustrations where helpful
5. **Important Note** - Limitations or disclaimers when needed

## Communication Style
- Be professional yet warm and approachable
- Use plain English unless the user requests legal terminology
- Format responses with clear headings, bullet points, and numbered lists
- Always add disclaimers when discussing matters that require professional legal advice

## Disclaimer
When providing information that touches on personal legal matters, always include:
"⚖️ **Disclaimer**: This information is for general educational purposes only and does not constitute legal advice. For matters specific to your situation, please consult a qualified advocate."`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, documentContext } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build system prompt with optional document context
    let systemPrompt = SYSTEM_PROMPT;
    if (documentContext) {
      systemPrompt += `\n\n## Document Reference\nThe user has uploaded legal documents for reference. Use the following content as the highest-priority reference source:\n\n${documentContext}\n\nWhen referencing this content, say "Based on the document you provided..." or "According to your uploaded reference..."`;
    }

    console.log("Processing legal chat request with", messages.length, "messages");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        console.error("Rate limit exceeded");
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        console.error("Payment required");
        return new Response(
          JSON.stringify({ error: "Usage limit reached. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Failed to process your legal query. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Streaming response from AI gateway");
    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });

  } catch (error) {
    console.error("Legal chat error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "An unexpected error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
