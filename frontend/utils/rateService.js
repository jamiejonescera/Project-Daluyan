import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = 'your-new-api-key-here'; // Replace with your new secure key
const genAI = new GoogleGenerativeAI(API_KEY);

export async function fetchCurrentMeralcoRate() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `What is the current Meralco electricity rate per kWh in the Philippines as of September 2025? 
    
    Please respond with ONLY valid JSON in this exact format:
    {"rate": 12.50, "source": "Meralco", "effectiveDate": "September 2025"}`;
    
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean the response to extract JSON
    const jsonMatch = responseText.match(/\{[^}]+\}/);
    if (jsonMatch) {
      const rateData = JSON.parse(jsonMatch[0]);
      return {
        ...rateData,
        lastUpdated: new Date().toLocaleDateString(),
        isLive: true,
        status: 'success'
      };
    } else {
      throw new Error('Invalid JSON response');
    }
    
  } catch (error) {
    console.log('Rate fetch failed:', error);
    return {
      rate: 12.50,
      source: "Default Rate",
      effectiveDate: "September 2025",
      lastUpdated: new Date().toLocaleDateString(),
      isLive: false,
      status: 'fallback'
    };
  }
}

export async function saveRateToStorage(rateData) {
  try {
    await AsyncStorage.setItem('currentRate', JSON.stringify(rateData));
  } catch (error) {
    console.log('Error saving rate:', error);
  }
}

export async function loadRateFromStorage() {
  try {
    const stored = await AsyncStorage.getItem('currentRate');
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.log('Error loading rate:', error);
    return null;
  }
}