from .database import db
from datetime import datetime

class Placement(db.Model):
    __tablename__ = 'placements'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id', ondelete='CASCADE'), nullable=False)
    company_id = db.Column(db.Integer, db.ForeignKey('companies.id', ondelete='CASCADE'), nullable=False)
    package_lpa = db.Column(db.Numeric(5, 2), nullable=False)
    status = db.Column(db.Enum('Placed', 'Not Placed'), default='Placed', nullable=False)
    placed_year = db.Column(db.Integer, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        # We can safely reference self.student and self.company due to backref
        return {
            'id': self.id,
            'student_id': self.student_id,
            'student_name': self.student.name if self.student else None,
            'student_branch': self.student.branch if self.student else None,
            'company_id': self.company_id,
            'company_name': self.company.name if self.company else None,
            'package_lpa': float(self.package_lpa),
            'status': self.status,
            'placed_year': self.placed_year,
            'created_at': self.created_at.isoformat()
        }
