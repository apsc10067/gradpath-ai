from .database import db
from datetime import datetime

class Company(db.Model):
    __tablename__ = 'companies'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    industry = db.Column(db.String(100), nullable=False)
    job_role = db.Column(db.String(100), nullable=False)
    min_cgpa = db.Column(db.Numeric(4, 2), nullable=False, default=0.00)
    min_projects = db.Column(db.Integer, nullable=False, default=0)
    min_internships = db.Column(db.Integer, nullable=False, default=0)
    required_skills = db.Column(db.Text, nullable=False) # Comma-separated list
    package_offered = db.Column(db.Numeric(5, 2), nullable=False) # in LPA
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    placements = db.relationship('Placement', backref='company', cascade='all, delete-orphan', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'industry': self.industry,
            'job_role': self.job_role,
            'min_cgpa': float(self.min_cgpa),
            'min_projects': self.min_projects,
            'min_internships': self.min_internships,
            'required_skills': [s.strip() for s in self.required_skills.split(',') if s.strip()],
            'package_offered': float(self.package_offered),
            'created_at': self.created_at.isoformat()
        }
