import PyPDF2
import os

def extract_resume_text(pdf_path: str) -> str:
    """Extracts text from a given PDF file."""
    if not os.path.exists(pdf_path):
        return ""
    text = ""
    try:
        with open(pdf_path, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
    except Exception as e:
        print(f"Failed to read PDF: {e}")
    return text.strip()
