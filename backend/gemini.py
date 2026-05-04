import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# Define base system prompt rules
SYSTEM_RULES = """
You are writing a cold outreach email on behalf of a job candidate. 
Given a Job Description and the candidate's parsed Resume Text, write a concise (150-200 words), highly personalized email that:
- Opens with the specific role and company name.
- Explicitly references 2-3 of the most relevant skills or projects from the CANDIDATE'S RESUME that match the Job Description. You MUST deeply analyze the resume text to pull exact related words and keywords.
- MUST explicitly mention the candidate's present/most recent company from the resume, and briefly highlight the impactful work they have done there.
- Mentions a specific achievement with a metric from the resume (if available).
- MUST explicitly mention that the candidate is from "IIITDM KURNOOL", a top-tier college specialized in AI and Data Science.
- ONLY IF the Job Description explicitly asks for CTC or notice period, then neatly include: Current CTC: 8 LPA, Expected CTC: 11 LPA, Notice Period: 30 days. Otherwise, do NOT mention them.
- Ends with a clear CTA to check portfolio/GitHub or schedule a call.
- Always include the candidate's LinkedIn, GitHub, and Portfolio links neatly at the bottom (you should find or infer these from the resume, or just provide placeholders if completely missing).
- Also mention that the resume is attached to this email.
- Tone: highly professional, confident, direct, and skillful.
- FORMATTING RULES: Do NOT use markdown bolding/asterisks (**). Do NOT use any dashed lines (like "---" or "--"). Ensure the email is formatted neatly into standard paragraphs.
- Return ONLY: Subject line on line 1, blank line, then email body. Do not include any prefix like 'Subject:'. Just the raw subject.
"""

def generate_email(jd_text: str, parsed_data: dict, resume_text: str = "") -> str:
    if not GEMINI_API_KEY:
        raise Exception("Gemini API Key not found in environment variables.")
        
    model = genai.GenerativeModel('gemini-flash-latest')
    
    prompt = f"{SYSTEM_RULES}\n\n" \
             f"Candidate's Full Resume Text:\n{resume_text}\n\n" \
             f"Job Description:\n{jd_text}\n\n" \
             f"Target Role: {parsed_data.get('role', 'Unknown')}\n" \
             f"Target Company: {parsed_data.get('company', 'Unknown')}\n" \
             f"Hiring Manager: {parsed_data.get('hr_name', 'Hiring Team')}\n\n" \
             "Please generate the personalized cold email."
             
    response = model.generate_content(prompt)
    
    return response.text
