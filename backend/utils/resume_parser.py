import PyPDF2
import re
import json

# Predefined skills dictionary grouped by category
SKILL_KEYWORDS = {
    'programming': ['python', 'java', 'javascript', 'typescript', 'c\\+\\+', 'c\\#', 'ruby', 'php', 'golang', 'rust', 'swift', 'kotlin', 'c ', 'sql'],
    'frontend': ['react', 'angular', 'vue', 'html', 'css', 'tailwind', 'bootstrap', 'jquery', 'next.js', 'svelte'],
    'backend': ['node.js', 'express', 'flask', 'django', 'spring boot', 'laravel', 'fastapi', 'graphql', 'rest api'],
    'database': ['mysql', 'postgresql', 'mongodb', 'sqlite', 'redis', 'oracle', 'dynamodb', 'cassandra'],
    'cloud_devops': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'github', 'terraform', 'ci/cd', 'linux'],
    'data_ml': ['pandas', 'numpy', 'scikit-learn', 'tensorflow', 'keras', 'pytorch', 'tableau', 'power bi', 'spark', 'hadoop', 'machine learning', 'deep learning', 'nlp', 'data analysis']
}

# Compile regex for performance
SKILL_PATTERNS = {}
for category, skills in SKILL_KEYWORDS.items():
    SKILL_PATTERNS[category] = [re.compile(r'\b' + skill + r'\b', re.IGNORECASE) for skill in skills]

def extract_text_from_pdf(file_path):
    """
    Extracts text content from a PDF file.
    """
    text = ""
    try:
        with open(file_path, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        print(f"Error reading PDF: {e}")
    return text

def parse_and_score_resume(pdf_path):
    """
    Parses resume text and scores it based on key sections, formatting, and skills.
    Returns: (score, analysis_dict)
    """
    text = extract_text_from_pdf(pdf_path)
    if not text.strip():
        return 0, {
            'error': 'Could not extract text from the resume. Please ensure it is a text-based PDF.',
            'score_breakdown': {'skills': 0, 'projects': 0, 'certifications': 0, 'experience': 0, 'formatting': 0},
            'skills_found': [],
            'suggestions': ['Upload a clean, text-searchable PDF instead of scanned images of text.']
        }
    
    suggestions = []
    
    # 1. Contact Information Check
    has_email = bool(re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text))
    has_phone = bool(re.search(r'\b\d{10}\b|\+\d{1,2}\s?\d{10}|\b\d{3}[-.]?\d{3}[-.]?\d{4}\b', text))
    has_linkedin = bool(re.search(r'linkedin\.com', text, re.IGNORECASE))
    has_github = bool(re.search(r'github\.com', text, re.IGNORECASE))
    
    formatting_score = 0
    if has_email: formatting_score += 3
    else: suggestions.append("Add a professional email address to the header.")
        
    if has_phone: formatting_score += 3
    else: suggestions.append("Add your phone number for recruiters to contact you directly.")
        
    if has_linkedin: formatting_score += 2
    else: suggestions.append("Add your LinkedIn profile URL to showcase your professional network.")
        
    if has_github: formatting_score += 2
    else: suggestions.append("Add your GitHub profile URL to showcase your code repositories.")
    
    # 2. Section Detection
    has_skills_sec = bool(re.search(r'skills|technologies|technical expertise', text, re.IGNORECASE))
    has_projects_sec = bool(re.search(r'projects|academic work|personal projects', text, re.IGNORECASE))
    has_experience_sec = bool(re.search(r'experience|internship|work history|employment', text, re.IGNORECASE))
    has_education_sec = bool(re.search(r'education|academic qualification|university', text, re.IGNORECASE))
    has_certs_sec = bool(re.search(r'certifications|certificates|courses', text, re.IGNORECASE))
    has_achieve_sec = bool(re.search(r'achievements|awards|accomplishments|extra-curricular', text, re.IGNORECASE))
    
    # 3. Skills Analysis
    skills_found = []
    category_matches = {}
    for category, patterns in SKILL_PATTERNS.items():
        category_matches[category] = []
        for i, pattern in enumerate(patterns):
            orig_keyword = SKILL_KEYWORDS[category][i].replace('\\', '')
            if pattern.search(text):
                skills_found.append(orig_keyword)
                category_matches[category].append(orig_keyword)
                
    skills_score = min(len(skills_found) * 3, 30) # Max 30 points (10 skills)
    if len(skills_found) < 5:
        suggestions.append("Increase your skills list. Aim to list at least 5-8 relevant technical skills.")
    if not has_skills_sec:
        suggestions.append("Create a dedicated 'Skills' or 'Technical Skills' section for better readability.")
        
    # 4. Projects Score (Max 20 points)
    projects_score = 0
    if has_projects_sec:
        projects_score += 10
        # Check text length in projects section to estimate details
        words = len(text.split())
        if words > 150: # Basic length check
            projects_score += 10
        else:
            projects_score += 5
            suggestions.append("Elaborate on your projects. Describe the technologies used, your role, and the outcomes.")
    else:
        suggestions.append("Add a 'Projects' section describing 2-3 key technical projects you have built.")
        
    # 5. Experience / Internships Score (Max 20 points)
    experience_score = 0
    if has_experience_sec:
        experience_score += 12
        # Check if they mention duration or company names
        if re.search(r'month|year|\b202\d\b|intern', text, re.IGNORECASE):
            experience_score += 8
        else:
            experience_score += 4
            suggestions.append("Add specific dates, durations, and details for your internships or experiences.")
    else:
        suggestions.append("Add an 'Internships' or 'Work Experience' section. If you don't have corporate internships, list freelance work or open-source contributions.")
        
    # 6. Certifications Score (Max 10 points)
    certs_score = 0
    if has_certs_sec:
        certs_score += 7
        if re.search(r'aws|google|microsoft|coursera|udemy|oracle|certified', text, re.IGNORECASE):
            certs_score += 3
    else:
        suggestions.append("Add a 'Certifications' section listing relevant certificates from AWS, Google, Coursera, etc.")
        
    # 7. Achievements Score (Max 10 points)
    achieve_score = 0
    if has_achieve_sec:
        achieve_score += 10
    else:
        suggestions.append("Add an 'Achievements' or 'Extracurricular Activities' section to show leadership and competitive coding status.")
        
    # Total Score Calculation (max 100)
    total_score = skills_score + projects_score + experience_score + certs_score + achieve_score + formatting_score
    total_score = min(max(total_score, 10), 100) # clip between 10 and 100
    
    # Sort suggestions
    # We want to return a well-formatted analysis object
    analysis = {
        'score_breakdown': {
            'skills': skills_score,
            'projects': projects_score,
            'experience': experience_score,
            'certifications': certs_score,
            'achievements': achieve_score,
            'formatting': formatting_score
        },
        'skills_found': skills_found,
        'category_breakdown': category_matches,
        'contact_details': {
            'email_found': has_email,
            'phone_found': has_phone,
            'linkedin_found': has_linkedin,
            'github_found': has_github
        },
        'sections_detected': {
            'skills': has_skills_sec,
            'projects': has_projects_sec,
            'experience': has_experience_sec,
            'education': has_education_sec,
            'certifications': has_certs_sec,
            'achievements': has_achieve_sec
        },
        'suggestions': suggestions
    }
    
    return int(total_score), analysis
