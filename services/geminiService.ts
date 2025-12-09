import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Lead } from "../types";

// Schema for structured output
const leadSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      username: { type: Type.STRING },
      gender: { type: Type.STRING, enum: ["male", "female"] },
      role: { type: Type.STRING },
      businessName: { type: Type.STRING },
      companyDomain: { type: Type.STRING, description: "The website domain of the business, e.g. 'google.com', 'nike.com'" },
      businessDuration: { type: Type.STRING },
      location: { type: Type.STRING },
      source: { type: Type.STRING },
    },
    required: ["name", "username", "gender", "role", "businessName", "companyDomain", "businessDuration", "location", "source"],
  },
};

export class GeminiService {
  private ai: GoogleGenAI;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  /**
   * Translates a natural language user prompt into a specific LinkedIn boolean search string.
   */
  async generateSearchKeywords(userPrompt: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Convert this user request into a highly optimized boolean search string (keywords only). 
        User Request: "${userPrompt}".
        Return ONLY the boolean string, nothing else.`,
      });
      return response.text?.trim() || userPrompt;
    } catch (error) {
      console.error("Gemini Keyword Error:", error);
      throw new Error("Failed to generate keywords via Gemini.");
    }
  }

  /**
   * Simulates the scraping process by asking Gemini to generate realistic profiles.
   * Uses Clearbit API to fetch REAL company logos based on the generated domain.
   */
  async generateSyntheticLeads(keywords: string, platform: string, count: number = 5): Promise<Lead[]> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Generate ${count} profile data for **REAL-WORLD** companies/agencies/people that would appear on **${platform}** for the query: "${keywords}".
        
        Prioritize finding actual, existing companies or public figures if possible.
        
        For each profile:
        1. 'businessName': The name of a real company.
        2. 'companyDomain': The actual domain (e.g., 'ogilvy.com', 'vaynermedia.com'). 
        3. 'name': A realistic name for an employee/owner there.
        4. 'businessDuration': Est. time in business.
        5. 'username': A plausible handle.
        6. 'source': Set to "${platform}".
        `,
        config: {
          responseMimeType: "application/json",
          responseSchema: leadSchema,
        },
      });

      const rawLeads = JSON.parse(response.text || "[]");
      
      return rawLeads.map((l: any) => {
        const randomId = Math.floor(Math.random() * 99);
        const genderPath = l.gender === 'female' ? 'women' : 'men';
        
        // 1. Try to get REAL Company Logo via Clearbit
        let avatarUrl = '';
        if (l.companyDomain && !l.companyDomain.includes('example')) {
          avatarUrl = `https://logo.clearbit.com/${l.companyDomain}`;
        } else {
          // Fallback to realistic synthetic face
          avatarUrl = `https://randomuser.me/api/portraits/${genderPath}/${randomId}.jpg`;
        }

        // 2. Construct Working Search URL
        let validUrl = '#';
        const encodedName = encodeURIComponent(l.name);
        const p = platform.toLowerCase();
        
        if (p.includes('linkedin')) {
          validUrl = `https://www.linkedin.com/search/results/people/?keywords=${encodedName}`;
        } else if (p.includes('facebook')) {
          validUrl = `https://www.facebook.com/search/people/?q=${encodedName}`;
        } else if (p.includes('twitter') || p.includes('x.com')) {
          validUrl = `https://x.com/search?q=${encodedName}`;
        } else if (p.includes('instagram')) {
          validUrl = `https://www.google.com/search?q=site:instagram.com+${encodedName}`;
        } else if (p.includes('threads')) {
          validUrl = `https://www.threads.net/search?q=${encodedName}`;
        } else {
          validUrl = `https://www.google.com/search?q=${encodedName}`;
        }
        
        return {
          ...l,
          id: crypto.randomUUID(),
          status: 'new',
          avatarUrl: avatarUrl,
          profileUrl: validUrl
        };
      });

    } catch (error) {
      console.error("Gemini Generation Error:", error);
      throw new Error("Failed to generate leads via Gemini.");
    }
  }
}