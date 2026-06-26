import json

# Knowledge base for Career Paths
CAREER_PATH_DB = {
    "Software Engineer": {
        "required_skills": ["Python", "Java", "JavaScript", "SQL", "Git", "HTML", "CSS", "React", "Node.js", "Docker", "REST API", "Data Structures"],
        "certifications": [
            "AWS Certified Developer - Associate",
            "Oracle Certified Professional: Java SE Developer",
            "Meta Front-End / Back-End Developer Certificate (Coursera)"
        ],
        "projects": [
            {
                "title": "E-Commerce Microservices Application",
                "description": "Build an online retail store backend using Flask or Node.js microservices. Dockerize each service, use Redis for caching, and implement JWT-based auth."
            },
            {
                "title": "Real-Time Collaborative Markdown Editor",
                "description": "Develop a web app using React and Socket.io that allows multiple users to edit the same markdown document concurrently with live preview."
            }
        ],
        "roadmap": [
            "Phase 1: Master a core programming language (Java, Python, or C++) along with Data Structures and Algorithms.",
            "Phase 2: Learn web development fundamentals (HTML, CSS, modern JavaScript) and a backend framework (Node.js/Express or Flask/Django).",
            "Phase 3: Connect databases (MySQL, PostgreSQL, or MongoDB) and implement secure RESTful APIs with authentication.",
            "Phase 4: Learn DevOps basics (Git/GitHub, Docker, CI/CD pipelines) and build a complete portfolio project."
        ]
    },
    "Data Analyst": {
        "required_skills": ["Python", "SQL", "Excel", "Tableau", "Power BI", "Pandas", "NumPy", "Statistics", "Data Cleaning", "Data Visualization"],
        "certifications": [
            "Google Data Analytics Professional Certificate (Coursera)",
            "Microsoft Certified: Power BI Data Analyst Associate",
            "Tableau Desktop Certified Associate"
        ],
        "projects": [
            {
                "title": "Interactive Sales Performance Dashboard",
                "description": "Load retail transaction data into SQL, clean it using pandas, and build a multi-page interactive dashboard in Power BI or Tableau to track key sales metrics, regional growth, and product margins."
            },
            {
                "title": "Exploratory Data Analysis (EDA) on World Housing Data",
                "description": "Perform comprehensive data cleaning, feature analysis, and visualization on a large real-estate dataset to identify core trends driving property pricing using Seaborn and Pandas."
            }
        ],
        "roadmap": [
            "Phase 1: Build advanced proficiency in Microsoft Excel (VLOOKUPs, pivot tables, and macros) and descriptive statistics.",
            "Phase 2: Master SQL for writing complex queries, joins, aggregates, and subqueries to query relational databases.",
            "Phase 3: Learn Python libraries for data analysis (Pandas, NumPy, Matplotlib, Seaborn) and data cleaning techniques.",
            "Phase 4: Gain hands-on expertise with visualization tools (Tableau or Power BI) and build a dataset dashboard portfolio."
        ]
    },
    "Data Scientist": {
        "required_skills": ["Python", "R", "SQL", "Pandas", "NumPy", "Scikit-Learn", "Statistics", "Linear Algebra", "Machine Learning", "Data Mining", "Data Visualization"],
        "certifications": [
            "IBM Data Science Professional Certificate (Coursera)",
            "Microsoft Certified: Azure Data Scientist Associate",
            "Google Professional Data Engineer"
        ],
        "projects": [
            {
                "title": "Customer Churn Prediction Engine",
                "description": "Develop and compare multiple classifiers (Random Forest, XGBoost, Logistic Regression) to predict telecom customer churn. Perform feature engineering, handle class imbalance using SMOTE, and evaluate using ROC-AUC."
            },
            {
                "title": "House Price Prediction Regression Pipeline",
                "description": "Build an end-to-end regression model using Scikit-Learn. Implement custom feature transformers, grid search hyperparameter tuning, and deploy the model using Flask."
            }
        ],
        "roadmap": [
            "Phase 1: Deepen your knowledge in Statistics, Probability, Linear Algebra, and Calculus.",
            "Phase 2: Learn data manipulation using Python (Pandas/SQL) and learn data scraping/API data gathering.",
            "Phase 3: Study machine learning theory and implement algorithms (Regression, Decision Trees, SVM, clustering) using Scikit-Learn.",
            "Phase 4: Understand model validation, hyperparameter tuning, pipelines, and deployment basics (Flask/Streamlit)."
        ]
    },
    "AI Engineer": {
        "required_skills": ["Python", "PyTorch", "TensorFlow", "Keras", "Deep Learning", "NLP", "Computer Vision", "Git", "SQL", "LLMs", "Hugging Face", "Generative AI"],
        "certifications": [
            "DeepLearning.AI Deep Learning Specialization",
            "AWS Certified Machine Learning - Specialty",
            "TensorFlow Developer Certificate"
        ],
        "projects": [
            {
                "title": "Fine-Tuning a Large Language Model for Medical Q&A",
                "description": "Leverage Hugging Face Transformers to fine-tune a small open-source LLM (like Llama-3 or Mistral) on a medical dataset. Implement LoRA/QLoRA for parameter-efficient tuning."
            },
            {
                "title": "Real-time Object Detection and Tracking",
                "description": "Train a YOLOv8 object detection model on a custom retail shelf dataset to detect and count product inventory in real-time video streams."
            }
        ],
        "roadmap": [
            "Phase 1: Build a strong foundation in Python programming and classic Machine Learning concepts.",
            "Phase 2: Learn Deep Learning architectures (Neural Networks, CNNs, RNNs, Transformers) and pick PyTorch or TensorFlow.",
            "Phase 3: Work with pre-trained models, embeddings, Vector Databases (Chroma/Pinecone), and APIs for LLMs.",
            "Phase 4: Learn to deploy AI applications as scalable REST APIs and monitor models for drift."
        ]
    },
    "Business Analyst": {
        "required_skills": ["SQL", "Excel", "Tableau", "Agile", "Scrum", "Requirements Gathering", "UML Diagrams", "Business Communication", "Jira", "Process Mapping"],
        "certifications": [
            "ECBA - Entry Certificate in Business Analysis (IIBA)",
            "Certified Scrum Product Owner (CSPO) / Scrum Master (PSM I)",
            "PMI-PBA (Project Management Institute - Business Analysis)"
        ],
        "projects": [
            {
                "title": "Software Product Requirement Document (PRD)",
                "description": "Draft a comprehensive PRD and functional specification document for a new mobile wallet app, containing user personas, wireframes, flowcharts, UML use cases, and a prioritized Jira product backlog."
            },
            {
                "title": "Business Process Optimization Case Study",
                "description": "Map an existing manual customer onboarding workflow using BPMN (Business Process Model and Notation) and design a streamlined, automated future-state workflow resulting in a 30% reduction in processing time."
            }
        ],
        "roadmap": [
            "Phase 1: Learn Business Analysis core concepts (IIBA BABOK Guide) and master business writing/presentation.",
            "Phase 2: Understand Software Development Life Cycle (SDLC) methodologies, particularly Agile, Scrum, and Kanban.",
            "Phase 3: Master tools like Jira, Confluence, and Lucidchart for writing user stories, backlog management, and process mapping.",
            "Phase 4: Develop technical literacy in SQL and basic data visualization (Tableau) to perform data-driven business analysis."
        ]
    },
    "Cloud Engineer": {
        "required_skills": ["AWS", "Linux", "Docker", "Kubernetes", "Git", "Terraform", "CI/CD", "Bash", "Python", "Networking", "IAM", "Cloud Security"],
        "certifications": [
            "AWS Certified Solutions Architect - Associate",
            "HashiCorp Certified: Terraform Associate",
            "Certified Kubernetes Administrator (CKA)"
        ],
        "projects": [
            {
                "title": "Infrastructure as Code (IaC) AWS Deployments",
                "description": "Write Terraform configurations to deploy a secure VPC with public and private subnets, an RDS database, and an Auto Scaling group of EC2 instances behind an Application Load Balancer."
            },
            {
                "title": "Kubernetes Web App Hosting with GitOps",
                "description": "Dockerize a React-Flask web app, write Kubernetes deployment manifests, set up an ingress controller, and automate deployments using ArgoCD or Jenkins pipelines."
            }
        ],
        "roadmap": [
            "Phase 1: Gain solid command over Linux Administration, Shell Scripting (Bash), and basic Networking concepts (TCP/IP, DNS, Subnets).",
            "Phase 2: Learn a major Cloud Provider (AWS is highly recommended) and its core services (EC2, S3, RDS, IAM, VPC).",
            "Phase 3: Master containerization (Docker) and orchestration (Kubernetes) for microservices packaging and scheduling.",
            "Phase 4: Implement Infrastructure as Code (Terraform) and configure automated CI/CD pipelines (GitHub Actions, Jenkins)."
        ]
    }
}

def analyze_skill_gap(current_skills, target_path):
    """
    Compares the student's current skills against the target career path's required skills.
    Returns a dict containing matching skills, missing skills, suggested certifications, suggested projects, and roadmap.
    """
    if target_path not in CAREER_PATH_DB:
        return {
            'error': f"Target career path '{target_path}' not recognized. Available paths: {list(CAREER_PATH_DB.keys())}"
        }
        
    path_data = CAREER_PATH_DB[target_path]
    req_skills = path_data["required_skills"]
    
    # Normalize comparison (case-insensitive)
    normalized_current = {s.strip().lower() for s in current_skills}
    
    matching_skills = []
    missing_skills = []
    
    for skill in req_skills:
        if skill.lower() in normalized_current:
            matching_skills.append(skill)
        else:
            missing_skills.append(skill)
            
    match_percentage = (len(matching_skills) / len(req_skills)) * 100 if req_skills else 0
    
    return {
        'target_path': target_path,
        'match_percentage': round(match_percentage, 1),
        'matching_skills': matching_skills,
        'missing_skills': missing_skills,
        'suggested_certifications': path_data["certifications"],
        'suggested_projects': path_data["projects"],
        'roadmap': path_data["roadmap"]
    }

def get_placement_insights(student_profile, current_probability):
    """
    Generates strategic "Placement Insights" based on student statistics.
    """
    cgpa = float(student_profile.get('cgpa', 0.0))
    projects_count = len(student_profile.get('projects', []))
    internships_count = len(student_profile.get('internships', []))
    skills_count = len(student_profile.get('skills', []))
    comm_score = int(student_profile.get('communication_score', 0))
    resume_score = int(student_profile.get('resume_score', 0))
    
    recommendations = []
    
    # 1. CGPA recommendations
    if cgpa < 6.5:
        recommendations.append({
            'category': 'Academic Status',
            'severity': 'high',
            'insight': 'Your CGPA is below the typical cutoff (6.5) for tier-1/tier-2 recruitment companies.',
            'actionable': 'Prioritize lifting your GPA in upcoming semesters. Meanwhile, build strong, high-visibility technical projects on GitHub to demonstrate competence that offsets your CGPA.'
        })
    elif cgpa >= 8.5:
        recommendations.append({
            'category': 'Academic Status',
            'severity': 'low',
            'insight': 'Your CGPA is excellent (above 8.5) and meets criteria for almost all recruiter listings.',
            'actionable': 'Maintain this academic lead. Ensure your resume highlights your CGPA and certifications prominently.'
        })
        
    # 2. Internships check
    if internships_count == 0:
        boost = 15
        if cgpa >= 7.5: boost = 25
        recommendations.append({
            'category': 'Industry Experience',
            'severity': 'high',
            'insight': 'You have not listed any internships on your profile.',
            'actionable': f"Securing even one 2-3 month internship will boost your model-predicted placement probability by approximately {boost}%. Apply for virtual internships or open-source programs like GSoC."
        })
    else:
        recommendations.append({
            'category': 'Industry Experience',
            'severity': 'low',
            'insight': f"You have completed {internships_count} internship(s), which gives you a strong practical advantage.",
            'actionable': "Ensure your resume clearly quantifies your impact during internships (e.g., 'Optimized database queries, reducing load times by 25%')."
        })
        
    # 3. Project depth check
    if projects_count < 2:
        recommendations.append({
            'category': 'Hands-on Projects',
            'severity': 'medium',
            'insight': 'Having fewer than 2 projects makes your profile look thin to technical recruiters.',
            'actionable': 'Build 1-2 robust full-stack or data projects. Put their live deployment links and source code repositories directly on your profile.'
        })
        
    # 4. Resume score check
    if resume_score < 70:
        recommendations.append({
            'category': 'Resume Format',
            'severity': 'medium',
            'insight': f"Your resume score is currently {resume_score}/100, which might get filtered out by Applicant Tracking Systems (ATS).",
            'actionable': 'Go to the Resume Analyzer module. Fix formatting, add missing contact info, and align keywords with standard technical descriptions.'
        })
        
    # 5. Communication skills check
    if comm_score < 6:
        recommendations.append({
            'category': 'Soft Skills',
            'severity': 'medium',
            'insight': 'Your communication/interview score is lower than average.',
            'actionable': 'Practice mock interviews. Focus on technical explanation structured processes like the STAR method (Situation, Task, Action, Result).'
        })
        
    # 6. Overall readiness summary
    if current_probability >= 80:
        summary = "You are in the Excellent readiness category! Focus on mock interview practice and targeting high-paying dream companies."
    elif current_probability >= 60:
        summary = "You have a Good placement probability. Securing one more project/internship or adding 2-3 technical skills will lift you into the Excellent bracket."
    elif current_probability >= 40:
        summary = "Your readiness status is Average. You meet basic thresholds but are vulnerable to competitive cutoffs. Focus heavily on filling skill gaps."
    else:
        summary = "Your profile Needs Immediate Improvement. Work systematically on adding core programming skills, building projects, and preparing for mock tests."
        
    return {
        'readiness_summary': summary,
        'detailed_insights': recommendations
    }
