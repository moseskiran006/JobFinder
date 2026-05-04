from fastapi import FastAPI, HTTPException, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from parser import parse_jd
from gemini import generate_email
from mailer import send_email, load_sent_log

app = FastAPI(title="Job Mailer AI Automation")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class JDRequest(BaseModel):
    jd_text: str

class EmailGenerateRequest(BaseModel):
    jd_text: str
    company: str
    role: str
    hr_name: str
    hr_email: str

@app.post("/api/parse-jd")
def api_parse_jd(request: JDRequest):
    if not request.jd_text.strip():
        raise HTTPException(status_code=400, detail="Job Description cannot be empty")
    
    parsed = parse_jd(request.jd_text)
    return parsed

from pdf_reader import extract_resume_text
import os
from dotenv import load_dotenv

@app.post("/api/generate-email")
def api_generate_email(request: EmailGenerateRequest):
    parsed_data = {
        "company": request.company,
        "role": request.role,
        "hr_name": request.hr_name,
        "hr_email": request.hr_email
    }
    
    # Load .env to get resume_path
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    load_dotenv(dotenv_path=env_path, override=True)
    
    env_resume_path = os.getenv("resume_path")
    actual_resume_path = env_resume_path.strip('"\'') if env_resume_path else "resume.pdf"
    
    resume_text = ""
    if os.path.exists(actual_resume_path):
        resume_text = extract_resume_text(actual_resume_path)
    else:
        print(f"Warning: Could not find resume at {actual_resume_path} for generation.")
        
    try:
        raw_output = generate_email(request.jd_text, parsed_data, resume_text=resume_text)
        
        # Split output into subject and body
        lines = raw_output.split('\n', 1)
        subject = lines[0].strip().replace("Subject:", "").strip()
        body = lines[1].strip() if len(lines) > 1 else ""
        
        return {"subject": subject, "body": body}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/send-email")
async def api_send_email(
    to_email: str = Form(...),
    subject: str = Form(...),
    body: str = Form(...),
    resume: UploadFile = File(None)
):
    if not to_email or not subject or not body:
        raise HTTPException(status_code=400, detail="Missing email details")
        
    attachment_data = None
    if resume and resume.filename:
        file_bytes = await resume.read()
        attachment_data = (file_bytes, resume.filename)
        
    try:
        send_email(to_email, subject, body, attachment_data=attachment_data)
        return {"status": "success", "message": "Email sent successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history")
def api_get_history():
    return load_sent_log()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
