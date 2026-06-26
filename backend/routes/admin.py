from flask import Blueprint, request, jsonify, Response
from models.database import db
from models.user import User
from models.student import Student, Skill
from models.company import Company
from models.placement import Placement
from routes.auth import admin_required
from werkzeug.security import generate_password_hash
import csv
import io

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/students', methods=['GET'])
@admin_required
def get_all_students(current_user):
    students = Student.query.all()
    return jsonify([s.to_dict() for s in students]), 200

@admin_bp.route('/students', methods=['POST'])
@admin_required
def create_student(current_user):
    data = request.get_json()
    if not data or not data.get('username') or not data.get('password') or not data.get('email') or not data.get('name'):
        return jsonify({'message': 'Missing required fields for student registration.'}), 400
        
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')
    branch = data.get('branch', 'CSE')
    cgpa = data.get('cgpa', 0.0)
    comm_score = data.get('communication_score', 5)
    
    if User.query.filter((User.username == username) | (User.email == email)).first():
        return jsonify({'message': 'Username or Email already registered.'}), 400
        
    user = User(username=username, email=email, role='student')
    user.set_password(password)
    db.session.add(user)
    db.session.flush()
    
    student = Student(
        user_id=user.id,
        name=name,
        branch=branch,
        cgpa=cgpa,
        communication_score=comm_score
    )
    db.session.add(student)
    
    # Optional: Initial skills
    if data.get('skills'):
        skills = data.get('skills')
        if isinstance(skills, str):
            skills = [s.strip() for s in skills.split(',') if s.strip()]
        for skill_name in skills:
            db.session.add(Skill(student=student, skill_name=skill_name))
            
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to create student: {str(e)}'}), 500
        
    return jsonify({'message': 'Student created successfully!', 'student': student.to_dict()}), 201

@admin_bp.route('/students/<int:student_id>', methods=['PUT'])
@admin_required
def update_student_admin(current_user, student_id):
    student = Student.query.get(student_id)
    if not student:
        return jsonify({'message': 'Student not found.'}), 404
        
    data = request.get_json()
    if not data:
        return jsonify({'message': 'No data provided.'}), 400
        
    if 'name' in data: student.name = data['name']
    if 'branch' in data: student.branch = data['branch']
    if 'cgpa' in data: student.cgpa = data['cgpa']
    if 'communication_score' in data: student.communication_score = data['communication_score']
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Student updated successfully!', 'student': student.to_dict()}), 200

@admin_bp.route('/students/<int:student_id>', methods=['DELETE'])
@admin_required
def delete_student_admin(current_user, student_id):
    student = Student.query.get(student_id)
    if not student:
        return jsonify({'message': 'Student not found.'}), 404
        
    user = User.query.get(student.user_id)
    try:
        if user:
            db.session.delete(user) # Will cascade delete student due to relationship
        else:
            db.session.delete(student)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Student record deleted successfully!'}), 200

# ----------------- PLACEMENT UPLOADS -----------------
@admin_bp.route('/placements', methods=['GET'])
@admin_required
def get_all_placements(current_user):
    placements = Placement.query.all()
    return jsonify([p.to_dict() for p in placements]), 200

@admin_bp.route('/placements', methods=['POST'])
@admin_required
def record_placement(current_user):
    data = request.get_json()
    if not data or not data.get('student_id') or not data.get('company_id') or not data.get('package_lpa') or not data.get('placed_year'):
        return jsonify({'message': 'Missing required fields (student_id, company_id, package_lpa, placed_year).'}), 400
        
    student_id = int(data.get('student_id'))
    company_id = int(data.get('company_id'))
    package_lpa = float(data.get('package_lpa'))
    placed_year = int(data.get('placed_year'))
    status = data.get('status', 'Placed')
    
    # Check if student and company exist
    student = Student.query.get(student_id)
    company = Company.query.get(company_id)
    if not student or not company:
        return jsonify({'message': 'Student or Company record not found.'}), 404
        
    # Check if student is already placed
    existing = Placement.query.filter_by(student_id=student_id, status='Placed').first()
    if existing and status == 'Placed':
         return jsonify({'message': f'Student is already recorded as placed at company ID {existing.company_id}.'}), 400
         
    new_placement = Placement(
        student_id=student_id,
        company_id=company_id,
        package_lpa=package_lpa,
        status=status,
        placed_year=placed_year
    )
    db.session.add(new_placement)
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to record placement: {str(e)}'}), 500
        
    return jsonify({'message': 'Placement record uploaded successfully!', 'placement': new_placement.to_dict()}), 201

# ----------------- EXPORT REPORT (CSV) -----------------
@admin_bp.route('/export', methods=['GET'])
@admin_required
def export_placements_report(current_user):
    students = Student.query.all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow([
        'Student ID', 'Name', 'Email', 'Branch', 'CGPA', 
        'Communication Score', 'Skills Count', 'Resume Score', 
        'Placement Probability %', 'Readiness Category', 'Placement Status', 
        'Placed Company', 'Package offered (LPA)', 'Placed Year'
    ])
    
    for s in students:
        user = User.query.get(s.user_id)
        email = user.email if user else ''
        skills_count = len(s.skills)
        
        # Check placement details
        placement = Placement.query.filter_by(student_id=s.id).first()
        status = 'Not Placed'
        company_name = 'N/A'
        package = 'N/A'
        year = 'N/A'
        
        if placement:
            status = placement.status
            if placement.company:
                company_name = placement.company.name
            package = float(placement.package_lpa)
            year = placement.placed_year
            
        writer.writerow([
            s.id, s.name, email, s.branch, float(s.cgpa),
            s.communication_score, skills_count, s.resume_score,
            float(s.placement_probability), s.readiness_category, status,
            company_name, package, year
        ])
        
    response = Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-disposition": "attachment; filename=placement_records_report.csv"}
    )
    return response
