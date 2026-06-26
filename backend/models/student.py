from .database import db
from datetime import datetime
import json

class Student(db.Model):
    __tablename__ = 'students'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    branch = db.Column(db.String(50), nullable=False)
    cgpa = db.Column(db.Numeric(4, 2), nullable=False, default=0.00)
    communication_score = db.Column(db.Integer, nullable=False, default=0) # Scale of 1 to 10
    resume_score = db.Column(db.Integer, default=0)
    placement_probability = db.Column(db.Numeric(5, 2), default=0.00)
    readiness_category = db.Column(db.String(30), default='Needs Improvement')
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    skills = db.relationship('Skill', backref='student', cascade='all, delete-orphan', lazy=True)
    projects = db.relationship('Project', backref='student', cascade='all, delete-orphan', lazy=True)
    internships = db.relationship('Internship', backref='student', cascade='all, delete-orphan', lazy=True)
    certifications = db.relationship('Certification', backref='student', cascade='all, delete-orphan', lazy=True)
    resume_scores = db.relationship('ResumeScore', backref='student', cascade='all, delete-orphan', lazy=True)
    placements = db.relationship('Placement', backref='student', cascade='all, delete-orphan', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.name,
            'branch': self.branch,
            'cgpa': float(self.cgpa),
            'communication_score': self.communication_score,
            'resume_score': self.resume_score,
            'placement_probability': float(self.placement_probability),
            'readiness_category': self.readiness_category,
            'skills': [skill.skill_name for skill in self.skills],
            'projects': [proj.to_dict() for proj in self.projects],
            'internships': [intern.to_dict() for intern in self.internships],
            'certifications': [cert.to_dict() for cert in self.certifications],
            'updated_at': self.updated_at.isoformat()
        }

class Skill(db.Model):
    __tablename__ = 'skills'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id', ondelete='CASCADE'), nullable=False)
    skill_name = db.Column(db.String(100), nullable=False)
    
    __table_args__ = (
        db.UniqueConstraint('student_id', 'skill_name', name='unique_student_skill'),
    )

class Project(db.Model):
    __tablename__ = 'projects'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id', ondelete='CASCADE'), nullable=False)
    title = db.Column(db.String(150), nullable=False)
    technologies = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'technologies': self.technologies,
            'description': self.description
        }

class Internship(db.Model):
    __tablename__ = 'internships'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id', ondelete='CASCADE'), nullable=False)
    company_name = db.Column(db.String(150), nullable=False)
    role = db.Column(db.String(100), nullable=False)
    duration_months = db.Column(db.Integer, nullable=False, default=1)
    description = db.Column(db.Text)
    
    def to_dict(self):
        return {
            'id': self.id,
            'company_name': self.company_name,
            'role': self.role,
            'duration_months': self.duration_months,
            'description': self.description
        }

class Certification(db.Model):
    __tablename__ = 'certifications'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id', ondelete='CASCADE'), nullable=False)
    title = db.Column(db.String(150), nullable=False)
    issuing_org = db.Column(db.String(150), nullable=False)
    issue_date = db.Column(db.Date)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'issuing_org': self.issuing_org,
            'issue_date': self.issue_date.isoformat() if self.issue_date else None
        }

class ResumeScore(db.Model):
    __tablename__ = 'resume_scores'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id', ondelete='CASCADE'), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    analysis_json = db.Column(db.Text, nullable=False) # MySQL text or JSON fallback
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        try:
            analysis = json.loads(self.analysis_json)
        except Exception:
            analysis = self.analysis_json
        return {
            'id': self.id,
            'score': self.score,
            'analysis': analysis,
            'created_at': self.created_at.isoformat()
        }
