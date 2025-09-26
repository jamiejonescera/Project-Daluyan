import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = 'your-api-key-here';
const genAI = new GoogleGenerativeAI(API_KEY);

export async function fetchCommonAppliances() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
    List 10 common household appliances in the Philippines with their typical wattage consumption.
    
    Respond with ONLY valid JSON in this exact format:
    {
      "appliances": [
        {"id": "aircon_1hp", "name": "Air Conditioner 1HP", "wattage": 1200},
        {"id": "refrigerator", "name": "Refrigerator", "wattage": 150}
      ]
    }
    `;
    
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);
      return data.appliances;
    } else {
      throw new Error('Invalid JSON response');
    }
    
  } catch (error) {
    console.log('Appliance fetch failed:', error);
    // Minimal fallback - just a few basic appliances
    return [
      {id: "aircon_1hp", name: "Air Conditioner 1HP", wattage: 1200},
      {id: "refrigerator", name: "Refrigerator", wattage: 150},
      {id: "electric_fan", name: "Electric Fan", wattage: 75}
    ];
  }
}