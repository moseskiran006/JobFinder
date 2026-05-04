import re
import spacy

try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    import spacy.cli
    spacy.cli.download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

def parse_jd(jd_text: str):
    parsed_data = {
        "company": "",
        "role": "",
        "hr_name": "",
        "hr_email": ""
    }
    
    # 1. Extract Email using Regex
    email_pattern = r'[\w\.-]+@[\w\.-]+\.\w+'
    emails = re.findall(email_pattern, jd_text)
    if emails:
        parsed_data["hr_email"] = emails[0]
        
    # Process text with spaCy
    doc = nlp(jd_text)
    
    # 2. Extract Company Name
    # We look for the first ORG entity that might be a company
    for ent in doc.ents:
        if ent.label_ == "ORG":
            parsed_data["company"] = ent.text
            break
            
    # 3. Extract Role/Title
    # Simple keyword matching for common roles, mostly AI/ML related
    role_keywords = [
        "AI Engineer", "ML Engineer", "Machine Learning Engineer", 
        "Data Scientist", "Data Engineer", "Software Engineer",
        "NLP Engineer", "Computer Vision Engineer", "Backend Engineer",
        "AI/ML Engineer", "Full Stack Engineer", "Python Developer"
    ]
    
    for role in role_keywords:
        if role.lower() in jd_text.lower():
            parsed_data["role"] = role
            break
            
    # Fallback if no specific keyword matched: look for "Title:" or "Role:"
    if not parsed_data["role"]:
        role_match = re.search(r'(?:Title|Role|Position)[\s:]+([A-Za-z\s]+)', jd_text, re.IGNORECASE)
        if role_match:
            parsed_data["role"] = role_match.group(1).strip()
            
    # 4. Extract HR Name
    # Look for names near "Hiring Manager", "Recruiter", "Contact", "HR"
    hr_keywords = ["hiring manager", "recruiter", "contact", "hr", "talent acquisition"]
    
    for keyword in hr_keywords:
        # Find index of keyword
        idx = jd_text.lower().find(keyword)
        if idx != -1:
            # Get a substring around the keyword to look for a PERSON entity
            context = jd_text[max(0, idx - 100):min(len(jd_text), idx + 100)]
            context_doc = nlp(context)
            for ent in context_doc.ents:
                if ent.label_ == "PERSON":
                    parsed_data["hr_name"] = ent.text
                    break
        if parsed_data["hr_name"]:
            break
            
    # If no HR name found near keywords, fallback to finding any person near the email
    if not parsed_data["hr_name"] and parsed_data["hr_email"]:
        idx = jd_text.find(parsed_data["hr_email"])
        if idx != -1:
            context = jd_text[max(0, idx - 100):min(len(jd_text), idx + 100)]
            context_doc = nlp(context)
            for ent in context_doc.ents:
                if ent.label_ == "PERSON":
                    parsed_data["hr_name"] = ent.text
                    break

    return parsed_data
