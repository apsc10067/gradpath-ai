from flask import Flask
from flask_cors import CORS
from models.database import db
from models.user import User
from models.company import Company
from config import Config

# Blueprints
from routes.auth import auth_bp
from routes.student import student_bp
from routes.company import company_bp
from routes.prediction import prediction_bp
from routes.resume import resume_bp
from routes.analytics import analytics_bp
from routes.admin import admin_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Configure CORS - Allow frontend local development origin
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Initialize SQLAlchemy database helper
    db.init_app(app)
    
    # Register Route Blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(student_bp, url_prefix='/api/student')
    app.register_blueprint(company_bp, url_prefix='/api/companies')
    app.register_blueprint(prediction_bp, url_prefix='/api/prediction')
    app.register_blueprint(resume_bp, url_prefix='/api/resume')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    
    # Auto-create tables and seed default admin/companies on start
    with app.app_context():
        db.create_all()
        seed_database()
        
    return app

def seed_database():
    """
    Seeds initial admin account and default companies if the database is empty.
    """
    # 1. Seed Admin User
    admin_exists = User.query.filter_by(username='admin').first()
    if not admin_exists:
        print("Seeding default admin user...")
        admin = User(username='admin', email='admin@college.edu', role='admin')
        admin.set_password('admin123')
        db.session.add(admin)
        
    # 2. Seed Default Companies
    if Company.query.count() == 0:
        print("Seeding default company profiles...")
        default_companies = [
            Company(
                name="Google",
                industry="Technology",
                job_role="Software Engineer",
                min_cgpa=8.50,
                min_projects=2,
                min_internships=1,
                required_skills="Python, Java, Data Structures, SQL, Git",
                package_offered=32.50
            ),
            Company(
                name="Amazon",
                industry="E-Commerce/Tech",
                job_role="Cloud Engineer",
                min_cgpa=8.00,
                min_projects=2,
                min_internships=1,
                required_skills="AWS, Docker, Linux, Python, Git",
                package_offered=24.00
            ),
            Company(
                name="Microsoft",
                industry="Technology",
                job_role="AI Engineer",
                min_cgpa=8.50,
                min_projects=3,
                min_internships=1,
                required_skills="Python, TensorFlow, PyTorch, SQL, Machine Learning",
                package_offered=28.00
            ),
            Company(
                name="TCS",
                industry="IT Services",
                job_role="Associate Software Engineer",
                min_cgpa=6.00,
                min_projects=1,
                min_internships=0,
                required_skills="Java, HTML, CSS, SQL",
                package_offered=3.60
            ),
            Company(
                name="Infosys",
                industry="IT Services",
                job_role="Systems Engineer",
                min_cgpa=6.00,
                min_projects=1,
                min_internships=0,
                required_skills="Python, SQL, HTML, CSS",
                package_offered=4.00
            ),
            Company(
                name="Accenture",
                industry="Consulting/IT",
                job_role="Business Analyst",
                min_cgpa=6.50,
                min_projects=1,
                min_internships=0,
                required_skills="Excel, SQL, Tableau, Agile",
                package_offered=6.50
            ),
            Company(
                name="Deloitte",
                industry="Consulting",
                job_role="Data Analyst",
                min_cgpa=7.00,
                min_projects=2,
                min_internships=0,
                required_skills="SQL, Python, Excel, Power BI, Statistics",
                package_offered=8.20
            )
        ]
        db.session.add_all(default_companies)
        
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Error seeding database: {e}")

if __name__ == '__main__':
    app = create_app()
    # Runs the Flask application locally on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
