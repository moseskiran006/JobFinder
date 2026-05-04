import os
import smtplib
import json
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication
from datetime import datetime
from dotenv import load_dotenv

LOG_FILE = "sent_log.json"
MAX_EMAILS_PER_DAY = 10

def load_sent_log():
    if not os.path.exists(LOG_FILE):
        return []
    with open(LOG_FILE, 'r') as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return []

def save_sent_log(log_data):
    with open(LOG_FILE, 'w') as f:
        json.dump(log_data, f, indent=4)

def check_limits_and_duplicates(recipient_email):
    logs = load_sent_log()
    
    # Check duplicates
    if any(log.get("recipient") == recipient_email for log in logs):
        return False, f"Email already sent to {recipient_email} previously."
        
    # Check daily limits
    today = datetime.now().strftime("%Y-%m-%d")
    sent_today = sum(1 for log in logs if log.get("date", "").startswith(today))
    
    if sent_today >= MAX_EMAILS_PER_DAY:
        return False, "Daily limit of 10 emails reached to avoid spam flagging."
        
    return True, ""

def send_email(to_email: str, subject: str, body: str, resume_path: str = "resume.pdf", attachment_data: tuple = None):
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    load_dotenv(dotenv_path=env_path, override=True)
    
    GMAIL_ADDRESS = os.getenv("GMAIL_ADDRESS")
    GMAIL_APP_PASSWORD = os.getenv("GMAIL_APP_PASSWORD")
    
    if not GMAIL_ADDRESS or not GMAIL_APP_PASSWORD:
        raise Exception("Gmail credentials not found in environment variables.")

    can_send, reason = check_limits_and_duplicates(to_email)
    if not can_send:
        raise Exception(reason)

    msg = MIMEMultipart()
    msg['From'] = GMAIL_ADDRESS
    msg['To'] = to_email
    msg['Subject'] = subject

    # Get resume path from env or use default argument
    env_resume_path = os.getenv("resume_path")
    actual_resume_path = env_resume_path.strip('"\'') if env_resume_path else resume_path
    
    # Get resume link from env
    resume_link = os.getenv("resume_link")
    if resume_link:
        body += f"\n\nHere is a link to my resume: {resume_link}"

    msg.attach(MIMEText(body, 'plain'))

    # Attach the uploaded file if provided
    if attachment_data:
        file_bytes, filename = attachment_data
        part = MIMEApplication(file_bytes, Name=filename)
        part['Content-Disposition'] = f'attachment; filename="{filename}"'
        msg.attach(part)
    # Otherwise try attaching local resume if it exists
    elif os.path.exists(actual_resume_path):
        with open(actual_resume_path, "rb") as f:
            part = MIMEApplication(f.read(), Name=os.path.basename(actual_resume_path))
            part['Content-Disposition'] = f'attachment; filename="{os.path.basename(actual_resume_path)}"'
            msg.attach(part)
    else:
        print(f"Warning: Resume not found at {actual_resume_path}. Sent with Drive link instead.")
    
    try:
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(GMAIL_ADDRESS, GMAIL_APP_PASSWORD)
        server.send_message(msg)
        server.quit()
        
        # Log successful send
        logs = load_sent_log()
        logs.append({
            "date": datetime.now().isoformat(),
            "recipient": to_email,
            "subject": subject
        })
        save_sent_log(logs)
        
        return True
    except Exception as e:
        raise Exception(f"Failed to send email: {str(e)}")
