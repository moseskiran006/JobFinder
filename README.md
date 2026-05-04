# 🚀 JobPilot AI Mailer

![JobPilot Banner](https://img.shields.io/badge/JobPilot-AI_Email_Automation-6366f1?style=for-the-badge&logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=google)

JobPilot AI Mailer is a powerful, full-stack automated job application tool. It takes a raw Job Description, extracts key contact information using NLP, deeply analyzes your personal resume PDF, and generates a highly personalized cold outreach email using Google's Gemini AI. Finally, it sends the email directly to the recruiter using Gmail SMTP.

---

## ✨ Key Features

- **🧠 Smart NLP Extraction**: Uses `spaCy` to automatically extract the Company Name, Job Role, HR Name, and HR Email directly from pasted job descriptions.
- **📄 Resume PDF Parsing**: Reads your actual resume PDF and extracts the raw text to ensure the AI knows exactly what you've done.
- **✨ AI Personalization**: Leverages Google Gemini (`gemini-flash-latest`) to draft hyper-personalized emails. The AI dynamically highlights your present company, relevant skills, and specific metrics that match the job description.
- **✉️ Automated Gmail SMTP**: Automatically attaches your resume (or Google Drive link) and sends the email straight from your Gmail account securely.
- **🛑 Spam Protection**: Built-in daily limits (10 emails/day) and duplicate-send protection so you never accidentally email the same recruiter twice.
- **🎨 Stunning UI**: A gorgeous, dark-themed React + Tailwind CSS frontend with a glassmorphic design and real-time status indicators.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS v4, Lucide Icons
- **Backend**: FastAPI, Uvicorn, Python 3.10
- **AI & NLP**: Google Generative AI (Gemini), spaCy, PyPDF2
- **Email Delivery**: Python `smtplib` (Gmail App Passwords)
- **Containerization**: Docker & Docker Compose

---

## 🚀 Quick Start (Local Setup)

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/job-mailer.git
cd job-mailer
```

### 2. Environment Variables
Create a `.env` file inside the `backend` directory:
```bash
cd backend
touch .env
```
Populate it with the following:
```env
GEMINI_API_KEY=your_google_gemini_api_key
GMAIL_ADDRESS=your.email@gmail.com
GMAIL_APP_PASSWORD=your_16_digit_app_password
resume_path="C:\path\to\your\resume.pdf"
resume_link="https://drive.google.com/your-resume-link"
```
*(Note: To get a Gmail App Password, enable 2FA on your Google Account and generate an App Password in your security settings).*

### 3. Run Backend (FastAPI)
Open a terminal in the `backend` folder:
```bash
pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn main:app --reload --port 8000
```

### 4. Run Frontend (Vite/React)
Open a terminal in the `frontend` folder:
```bash
npm install
npm run dev
```

### 5. Open Application
Navigate to `http://localhost:5173` in your browser!

---

## 🐳 Running with Docker

Alternatively, you can run the entire stack using Docker Compose:

```bash
docker-compose up --build
```
The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:8000`.

---

## 💡 How it works

1. **Paste Job Description**: Paste the raw text of a job posting into the UI.
2. **Auto-Extract**: The backend parses the text and finds the recruiter's email, name, role, and company.
3. **Generate Email**: The backend reads your `.env` configured `resume_path` PDF, sends it along with the JD to Gemini AI, and returns a tailored cold email.
4. **Send**: Review the generated subject and body, upload an optional specific resume (or let the app attach the default one/drive link), and hit send!

---

## 📝 License
This project is open-source and available under the [MIT License](LICENSE).
