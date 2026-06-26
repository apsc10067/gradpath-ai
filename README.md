# AI-Powered Placement Analytics Dashboard

A production-ready full-stack web application designed for engineering colleges. It enables students to evaluate their placement readiness, predict recruitment probability using machine learning, detect resume formatting/ATS gaps, matching career path roadmaps, and checks company eligibility. It also empowers Training & Placement Cells with comprehensive charts and tools.

---

## 🚀 Key Features

### 1. Student Dashboard
* Track CGPA, skills, projects, internships, and certifications.
* **Placement Insights**: AI-generated actionable recommendations indicating priority checks (e.g. academic status, lacking experience, resume formats).
* Dynamic technical skills catalog additions/removals.

### 2. Machine Learning Predictor
* Random Forest Classifier model trained on 5500+ student profiles.
* Predicts probability of placement (%) along with a readiness category: *Excellent*, *Good*, *Average*, or *Needs Improvement*.
* Evaluates features: CGPA, project count, internships count, technical skills count, and interview communication score.

### 3. ATS Resume Analyzer
* PDF text extraction engine.
* Scores resumes out of 100 based on core ATS standards (skill density, project description quality, internships presence, certification verification, and formatting/contact integrity).
* Returns specific missing contact details, section checkmarks, and structured improvement recommendations.

### 4. Company Eligibility Checker
* Evaluates active student profiles against registered corporate eligibility criteria (minimum CGPA, project count, internships, and matching skills).
* Instantly filters companies into "Eligible" or "Not Eligible" showing detailed requirement checklists for missing items.

### 5. Career Skill Gap Analyzer & Roadmaps
* Selectable career paths: *Software Engineer*, *Data Analyst*, *Data Scientist*, *AI Engineer*, *Business Analyst*, *Cloud Engineer*.
* Color-coded tag comparisons showing present vs missing skills.
* Suggests custom portfolio projects, industry-standard certifications, and a step-by-step phased learning roadmap.

### 6. Training & Placement Cell Analytics
Interactive dashboard displaying 8 core charts powered by Recharts:
* **Placement Rate** (Placed vs Active)
* **Branch-wise Placement Rate** (%)
* **Company-wise Hiring counts**
* **Salary Packages (Average vs Maximum)** by branch
* **CGPA vs Placement Correlation** (Scatter plot)
* **Popular Skills Distribution**
* **Internship counts Distribution**
* **Year-over-Year Placement trends**

### 7. Administrative Panel
* Complete Student Profiles CRUD (create, update, delete).
* Company Listing Registry management.
* Placement Registry logs to mark students as placed in companies.
* **Report Exporter**: Direct generation and download of Excel-compatible CSV student placement summaries.

---

## 🛠️ Tech Stack

* **Frontend**: React.js (Vite configuration), Tailwind CSS (curated light/dark mode UI), Recharts.
* **Backend**: Python Flask, Flask-SQLAlchemy (ORM model).
* **Database**: MySQL (production-ready) with dynamic SQLite file fallback for zero-configuration local sandboxed test runs.
* **Machine Learning**: Scikit-Learn (Random Forest Classifier), Pandas, NumPy, Pickle.
* **Resume Parser**: PyPDF2 (PDF parsing).

---

## 📁 Project Structure

```text
├── backend/
│   ├── app.py                  # Flask entrypoint & DB seed logic
│   ├── config.py               # Database and upload configuration
│   ├── requirements.txt        # Backend python dependencies
│   ├── schema.sql              # MySQL schema creation script
│   ├── models/
│   │   ├── database.py         # SQLAlchemy instance
│   │   ├── user.py             # User DB model
│   │   ├── student.py          # Student profile, skills, projects models
│   │   ├── company.py          # Company DB model
│   │   └── placement.py        # Placement logs DB model
│   ├── routes/
│   │   ├── auth.py             # JWT registration/login routes
│   │   ├── student.py          # Skills & profile CRUD routes
│   │   ├── company.py          # Company & eligibility evaluation routes
│   │   ├── prediction.py       # ML Random Forest inference endpoint
│   │   ├── resume.py           # PDF resume parser and history routes
│   │   ├── analytics.py        # Aggregated statistics for Recharts
│   │   └── admin.py            # Admin student management & CSV exporter
│   ├── ml/
│   │   ├── generator.py        # Mock dataset generator (5500 records)
│   │   ├── train.py            # Random Forest trainer script
│   │   ├── placement_model.pkl # Pickled classifier model
│   │   └── scaler.pkl          # Pickled feature scaler
│   └── utils/
│       ├── resume_parser.py    # PyPDF2 parsing and scoring logic
│       └── recommender.py      # Career roadmaps & insights knowledge base
│
└── frontend/
    ├── package.json            # Frontend node packages
    ├── vite.config.js          # Vite web server proxy configs
    ├── tailwind.config.js      # Tailwind style tokens
    ├── postcss.config.js       # PostCSS plugins config
    ├── index.html              # HTML core shell template
    └── src/
        ├── index.css           # Tailwind CSS index directives
        ├── main.jsx            # React root component render
        ├── App.jsx             # React router and layout definitions
        ├── context/
        │   └── AppContext.jsx  # JWT handling & API fetch helper context
        ├── pages/
        │   ├── Login.jsx       # Auth login and reviewer fast-pass
        │   ├── Register.jsx    # Student register form
        │   ├── StudentDashboard.jsx  # Student details, skills, insights
        │   ├── Predictor.jsx   # Model probability and sliders
        │   ├── EligibilityChecker.jsx # Company criteria lists
        │   ├── SkillGapAnalyzer.jsx  # Career roadmaps selector
        │   ├── ResumeAnalyzer.jsx # Resume upload & score details
        │   ├── PlacementAnalytics.jsx # Dashboard charts (Recharts)
        │   └── AdminPanel.jsx  # Tabbed admin panels & registry
```

---

## 🛢️ Database Schema (MySQL)

Refer to [schema.sql](file:///backend/schema.sql) for full configurations. It is fully normalized into 9 tables:
1. `users`: Credentials, password hashes, email, and user role (`student`/`admin`).
2. `students`: Academic metrics (CGPA, branch, communication score) and predictions.
3. `skills`: Student technical catalog list.
4. `projects`: Student academic/personal projects.
5. `internships`: Corporate internship durations and roles.
6. `certifications`: Industry certifications and dates.
7. `companies`: Corporate cutoffs and packages offered.
8. `placements`: Registered successful student hires.
9. `resume_scores`: History of parsed scores and JSON ATS recommendations.

---

## 📡 REST API Documentation

All endpoints require JWT authorization header format: `Authorization: Bearer <JWT_TOKEN>` (except `/api/auth/login` and `/api/auth/register`).

### Authentication API
* `POST /api/auth/register`: Create a new user profile.
* `POST /api/auth/login`: Validate credentials, return user objects and JWT.
* `GET /api/auth/me`: Validate JWT token, return details.

### Student Profile API
* `GET /api/student/profile`: Retrieve student academic profile details.
* `PUT /api/student/profile`: Update name, branch, CGPA, and interview scores.
* `POST /api/student/skills`: Add skills list.
* `DELETE /api/student/skills/<skill_name>`: Remove a skill.
* `POST /api/student/projects`: Add portfolio project details.
* `PUT /api/student/projects/<proj_id>`: Edit project details.
* `DELETE /api/student/projects/<proj_id>`: Remove project.
* `POST /api/student/internships`: Add internship experience.
* `DELETE /api/student/internships/<intern_id>`: Delete internship.
* `POST /api/student/certifications`: Add certification.
* `DELETE /api/student/certifications/<cert_id>`: Delete certificate.
* `GET /api/student/skill-gap/<target_path>`: Retrieve roadmaps and match percentage.
* `GET /api/student/insights`: Retrieve dynamic placement recommendations.

### Machine Learning Prediction API
* `POST /api/prediction/predict`: Process CGPA, projects, internships, skills, and communication. Returns probability (%) and readiness category.

### ATS Resume Analyzer API
* `POST /api/resume/upload`: Upload PDF resume, extract text, return ATS score and improvements.
* `GET /api/resume/history`: Retrieve history of uploaded resume scores.

### Company Eligibility API
* `GET /api/companies`: List all company criteria.
* `POST /api/companies` *(Admin only)*: Create new company cutoff listing.
* `PUT /api/companies/<comp_id>` *(Admin only)*: Edit company cutoffs.
* `DELETE /api/companies/<comp_id>` *(Admin only)*: Delete company record.
* `GET /api/companies/eligibility`: Evaluate logged-in student eligibility against all companies.

### Analytics & Admin API
* `GET /api/analytics/summary`: Aggregate numbers for stats cards.
* `GET /api/analytics/charts`: Retrieve data structures for 8 charts.
* `GET /api/admin/students` *(Admin only)*: List all student metrics.
* `POST /api/admin/students` *(Admin only)*: Directly create a student profile.
* `DELETE /api/admin/students/<id>` *(Admin only)*: Delete student.
* `GET /api/admin/placements` *(Admin only)*: List placement success records.
* `POST /api/admin/placements` *(Admin only)*: Mark a student as placed.
* `GET /api/admin/export` *(Admin only)*: Download CSV report.

---

## 🏃 Setup & Execution Guide

### Prerequisites
* Python 3.8+
* Node.js 16+

### Step 1: Running the Backend
1. Open a terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Verify virtual environment activation:
   * **Windows (cmd/powershell)**:
     ```powershell
     venv\Scripts\activate
     ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the model training script (which generates the model `.pkl` and feature scaler files):
   ```bash
   python ml/train.py
   ```
5. Run the Flask development server:
   ```bash
   python app.py
   ```
   *The backend will run on `http://localhost:5000` creating an autogenerated `placement.db` sqlite file locally for testing.*

### Step 2: Running the Frontend
1. Open a new terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the application link `http://localhost:5173` in your browser.

---

## 🔑 Test Credentials (Reviewers Fast-Pass)
* **Administrator Panel Access**:
  * Username: `admin`
  * Password: `admin123`
* **Student Dashboard Access**: Register a new student using the registration form.
