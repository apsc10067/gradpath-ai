from flask import Blueprint, request, jsonify
from models.database import db
from models.student import Student, Skill, Project, Internship, Certification
from routes.auth import token_required
from utils.recommender import analyze_skill_gap, get_placement_insights
from datetime import datetime

student_bp = Blueprint('student', __name__)

@student_bp.route('/profile', methods=['GET'])
@token_required
def get_profile(current_user):
    if current_user.role != 'student':
        return jsonify({'message': 'Profile only available for students.'}), 400
        
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    return jsonify(student.to_dict()), 200

@student_bp.route('/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    if current_user.role != 'student':
        return jsonify({'message': 'Admin cannot update student profile.'}), 400
        
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    data = request.get_json()
    if not data:
        return jsonify({'message': 'No input data provided.'}), 400
        
    if 'name' in data:
        student.name = data['name']
    if 'branch' in data:
        student.branch = data['branch']
    if 'cgpa' in data:
        student.cgpa = data['cgpa']
    if 'communication_score' in data:
        student.communication_score = data['communication_score']
        
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Profile updated successfully!', 'student': student.to_dict()}), 200

# ----------------- SKILLS MANAGEMENT -----------------
@student_bp.route('/skills', methods=['POST'])
@token_required
def add_skills(current_user):
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    data = request.get_json()
    if not data or 'skills' not in data:
        return jsonify({'message': 'Skills array is required.'}), 400
        
    input_skills = data['skills']
    if isinstance(input_skills, str):
        input_skills = [s.strip() for s in input_skills.split(',') if s.strip()]
        
    added = 0
    for skill_name in input_skills:
        skill_name_clean = skill_name.strip()
        if not skill_name_clean:
            continue
        # Check if already exists
        exists = Skill.query.filter_by(student_id=student.id, skill_name=skill_name_clean).first()
        if not exists:
            new_skill = Skill(student_id=student.id, skill_name=skill_name_clean)
            db.session.add(new_skill)
            added += 1
            
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': f'Successfully added {added} skills!', 'skills': [s.skill_name for s in student.skills]}), 200

@student_bp.route('/skills/<string:skill_name>', methods=['DELETE'])
@token_required
def delete_skill(current_user, skill_name):
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    skill = Skill.query.filter_by(student_id=student.id, skill_name=skill_name).first()
    if not skill:
        return jsonify({'message': 'Skill not found in profile.'}), 404
        
    try:
        db.session.delete(skill)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': f"Deleted skill '{skill_name}' successfully!", 'skills': [s.skill_name for s in student.skills]}), 200

# ----------------- PROJECTS MANAGEMENT -----------------
@student_bp.route('/projects', methods=['POST'])
@token_required
def add_project(current_user):
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    data = request.get_json()
    if not data or not data.get('title') or not data.get('technologies'):
        return jsonify({'message': 'Title and technologies are required fields.'}), 400
        
    new_project = Project(
        student_id=student.id,
        title=data.get('title'),
        technologies=data.get('technologies'),
        description=data.get('description', '')
    )
    db.session.add(new_project)
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Project added successfully!', 'project': new_project.to_dict()}), 201

@student_bp.route('/projects/<int:proj_id>', methods=['PUT'])
@token_required
def update_project(current_user, proj_id):
    student = current_user.student_profile
    project = Project.query.filter_by(id=proj_id, student_id=student.id).first()
    if not project:
        return jsonify({'message': 'Project not found.'}), 404
        
    data = request.get_json()
    if not data:
        return jsonify({'message': 'No input data provided.'}), 400
        
    if 'title' in data:
        project.title = data['title']
    if 'technologies' in data:
        project.technologies = data['technologies']
    if 'description' in data:
        project.description = data['description']
        
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Project updated successfully!', 'project': project.to_dict()}), 200

@student_bp.route('/projects/<int:proj_id>', methods=['DELETE'])
@token_required
def delete_project(current_user, proj_id):
    student = current_user.student_profile
    project = Project.query.filter_by(id=proj_id, student_id=student.id).first()
    if not project:
        return jsonify({'message': 'Project not found.'}), 404
        
    try:
        db.session.delete(project)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Project deleted successfully!'}), 200

# ----------------- INTERNSHIPS MANAGEMENT -----------------
@student_bp.route('/internships', methods=['POST'])
@token_required
def add_internship(current_user):
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    data = request.get_json()
    if not data or not data.get('company_name') or not data.get('role'):
        return jsonify({'message': 'Company name and role are required fields.'}), 400
        
    new_internship = Internship(
        student_id=student.id,
        company_name=data.get('company_name'),
        role=data.get('role'),
        duration_months=data.get('duration_months', 1),
        description=data.get('description', '')
    )
    db.session.add(new_internship)
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Internship added successfully!', 'internship': new_internship.to_dict()}), 201

@student_bp.route('/internships/<int:intern_id>', methods=['PUT'])
@token_required
def update_internship(current_user, intern_id):
    student = current_user.student_profile
    internship = Internship.query.filter_by(id=intern_id, student_id=student.id).first()
    if not internship:
        return jsonify({'message': 'Internship not found.'}), 404
        
    data = request.get_json()
    if not data:
        return jsonify({'message': 'No input data provided.'}), 400
        
    if 'company_name' in data:
        internship.company_name = data['company_name']
    if 'role' in data:
        internship.role = data['role']
    if 'duration_months' in data:
        internship.duration_months = data['duration_months']
    if 'description' in data:
        internship.description = data['description']
        
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Internship updated successfully!', 'internship': internship.to_dict()}), 200

@student_bp.route('/internships/<int:intern_id>', methods=['DELETE'])
@token_required
def delete_internship(current_user, intern_id):
    student = current_user.student_profile
    internship = Internship.query.filter_by(id=intern_id, student_id=student.id).first()
    if not internship:
        return jsonify({'message': 'Internship not found.'}), 404
        
    try:
        db.session.delete(internship)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Internship deleted successfully!'}), 200

# ----------------- CERTIFICATIONS MANAGEMENT -----------------
@student_bp.route('/certifications', methods=['POST'])
@token_required
def add_certification(current_user):
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    data = request.get_json()
    if not data or not data.get('title') or not data.get('issuing_org'):
        return jsonify({'message': 'Title and issuing organization are required fields.'}), 400
        
    issue_date = None
    if data.get('issue_date'):
        try:
            issue_date = datetime.strptime(data.get('issue_date'), '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'message': 'Date format must be YYYY-MM-DD.'}), 400
            
    new_cert = Certification(
        student_id=student.id,
        title=data.get('title'),
        issuing_org=data.get('issuing_org'),
        issue_date=issue_date
    )
    db.session.add(new_cert)
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Certification added successfully!', 'certification': new_cert.to_dict()}), 201

@student_bp.route('/certifications/<int:cert_id>', methods=['PUT'])
@token_required
def update_certification(current_user, cert_id):
    student = current_user.student_profile
    cert = Certification.query.filter_by(id=cert_id, student_id=student.id).first()
    if not cert:
        return jsonify({'message': 'Certification not found.'}), 404
        
    data = request.get_json()
    if not data:
        return jsonify({'message': 'No input data provided.'}), 400
        
    if 'title' in data:
        cert.title = data['title']
    if 'issuing_org' in data:
        cert.issuing_org = data['issuing_org']
    if 'issue_date' in data and data['issue_date']:
        try:
            cert.issue_date = datetime.strptime(data['issue_date'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'message': 'Date format must be YYYY-MM-DD.'}), 400
            
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Certification updated successfully!', 'certification': cert.to_dict()}), 200

@student_bp.route('/certifications/<int:cert_id>', methods=['DELETE'])
@token_required
def delete_certification(current_user, cert_id):
    student = current_user.student_profile
    cert = Certification.query.filter_by(id=cert_id, student_id=student.id).first()
    if not cert:
        return jsonify({'message': 'Certification not found.'}), 404
        
    try:
        db.session.delete(cert)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Certification deleted successfully!'}), 200

# ----------------- CAREER ROADMAP & SKILL GAP ANALYZER -----------------
@student_bp.route('/skill-gap/<string:target_path>', methods=['GET'])
@token_required
def get_skill_gap(current_user, target_path):
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    student_skills = [s.skill_name for s in student.skills]
    analysis = analyze_skill_gap(student_skills, target_path)
    
    if 'error' in analysis:
        return jsonify({'message': analysis['error']}), 400
        
    return jsonify(analysis), 200

# ----------------- PLACEMENT INSIGHTS -----------------
@student_bp.route('/insights', methods=['GET'])
@token_required
def get_insights(current_user):
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    profile_dict = student.to_dict()
    probability = float(student.placement_probability)
    
    insights = get_placement_insights(profile_dict, probability)
    return jsonify(insights), 200
