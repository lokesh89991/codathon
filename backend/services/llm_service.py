import json
import os
from typing import Dict, List
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def generate_questions(role: str, difficulty: str) -> List[Dict]:
    """
    Generate interview questions using OpenAI LLM
    
    Args:
        role: The job role (e.g., "Software Developer")
        difficulty: Difficulty level (Junior, Mid, Senior)
    
    Returns:
        List of question dictionaries with question, model_answer, and tags
    """
    # System prompt
    system_prompt = """You are an expert technical interviewer.
Generate structured interview questions with clear answers.
Return output strictly in JSON."""

    # User prompt template
    user_prompt = f"""Generate 10 interview questions for the role: {role}
Difficulty level: {difficulty}

For each question provide:
- question
- short model_answer (2–4 lines)
- tags (skills, topic, difficulty)

Return ONLY valid JSON in this format:
{{
  "questions": [
    {{
      "question": "",
      "model_answer": "",
      "tags": []
    }}
  ]
}}"""

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.7,
            max_tokens=2000
        )
        
        # Extract JSON from response
        content = response.choices[0].message.content.strip()
        
        # Remove markdown code blocks if present
        if content.startswith("```json"):
            content = content[7:]
        if content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()
        
        # Parse JSON
        data = json.loads(content)
        
        # Validate structure
        if "questions" not in data or not isinstance(data["questions"], list):
            raise ValueError("Invalid response structure from LLM")
        
        return data["questions"]
    
    except json.JSONDecodeError as e:
        raise ValueError(f"Failed to parse LLM response as JSON: {str(e)}")
    except Exception as e:
        raise Exception(f"LLM generation failed: {str(e)}")

