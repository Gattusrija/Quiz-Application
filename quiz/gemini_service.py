import google.generativeai as genai
import json

GEMINI_API_KEY = "AIzaSyBrx_eTecYiQitnlW8jxVVTABCrJbnFwHI"

genai.configure(api_key=GEMINI_API_KEY)

def get_mcqs_from_gemini(topic, count=30):
    model = genai.GenerativeModel('gemini-3-flash-preview')
    
    prompt = f"""
    Generate exactly {count} multiple-choice questions on the topic: '{topic}'.
    Each question should have:
    1. The question text.
    2. Exactly 4 options (A, B, C, D).
    3. The correct answer (A, B, C, or D).

    Format the output as a JSON list of objects. Each object should have keys:
    'question', 'options' (which is a list of strings), 'correct_answer' (letter).
    
    Return ONLY the raw JSON list without any markdown formatting or extra text.
    """
    
    response = model.generate_content(prompt)
    try:
        # Clean up possible markdown artifacts
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:-3].strip()
        elif text.startswith("```"):
            text = text[3:-3].strip()
            
        questions = json.loads(text)
        return questions[:count]
    except Exception as e:
        print(f"Error parsing Gemini response: {e}")
        return []
