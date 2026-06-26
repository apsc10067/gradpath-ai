from flask import Blueprint, request, jsonify
from models.database import db
from models.company import Company
from routes.auth import token_required, admin_required

company_bp = Blueprint('company', __name__)

@company_bp.route('', methods=['GET'])
@token_required
def get_companies(current_user):
    companies = Company.query.all()
    return jsonify([company.to_dict() for company in companies]), 200

@company_bp.route('', methods=['POST'])
@admin_required
def add_company(current_user):
    data = request.get_json()
    if not data or not data.get('name') or not data.get('job_role') or not data.get('package_offered'):
        return jsonify({'message': 'Missing required fields (name, job_role, package_offered).'}), 400
        
    new_company = Company(
        name=data.get('name'),
        industry=data.get('industry', 'Technology'),
        job_role=data.get('job_role'),
        min_cgpa=data.get('min_cgpa', 0.0),
        min_projects=data.get('min_projects', 0),
        min_internships=data.get('min_internships', 0),
        required_skills=data.get('required_skills', ''),
        package_offered=data.get('package_offered')
    )
    
    db.session.add(new_company)
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Company added successfully!', 'company': new_company.to_dict()}), 201

@company_bp.route('/<int:company_id>', methods=['PUT'])
@admin_required
def update_company(current_user, company_id):
    company = Company.query.get(company_id)
    if not company:
        return jsonify({'message': 'Company not found.'}), 404
        
    data = request.get_json()
    if not data:
        return jsonify({'message': 'No data provided.'}), 400
        
    if 'name' in data: company.name = data['name']
    if 'industry' in data: company.industry = data['industry']
    if 'job_role' in data: company.job_role = data['job_role']
    if 'min_cgpa' in data: company.min_cgpa = data['min_cgpa']
    if 'min_projects' in data: company.min_projects = data['min_projects']
    if 'min_internships' in data: company.min_internships = data['min_internships']
    if 'required_skills' in data: company.required_skills = data['required_skills']
    if 'package_offered' in data: company.package_offered = data['package_offered']
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Company updated successfully!', 'company': company.to_dict()}), 200

@company_bp.route('/<int:company_id>', methods=['DELETE'])
@admin_required
def delete_company(current_user, company_id):
    company = Company.query.get(company_id)
    if not company:
        return jsonify({'message': 'Company not found.'}), 404
        
    try:
        db.session.delete(company)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
        
    return jsonify({'message': 'Company deleted successfully!'}), 200

@company_bp.route('/eligibility', methods=['GET'])
@token_required
def check_eligibility(current_user):
    if current_user.role != 'student':
        return jsonify({'message': 'Eligibility evaluations are for students only.'}), 400
        
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    companies = Company.query.all()
    
    student_skills = {s.skill_name.lower().strip() for s in student.skills}
    student_cgpa = float(student.cgpa)
    student_projects = len(student.projects)
    student_internships = len(student.internships)
    
    results = []
    for company in companies:
        eligible = True
        missing = []
        
        # 1. CGPA Check
        comp_min_cgpa = float(company.min_cgpa)
        if student_cgpa < comp_min_cgpa:
            eligible = False
            missing.append(f"Minimum CGPA of {comp_min_cgpa} (Your CGPA: {student_cgpa})")
            
        # 2. Projects Check
        if student_projects < company.min_projects:
            eligible = False
            missing.append(f"Minimum of {company.min_projects} project(s) (You have: {student_projects})")
            
        # 3. Internships Check
        if student_internships < company.min_internships:
            eligible = False
            missing.append(f"Minimum of {company.min_internships} internship(s) (You have: {student_internships})")
            
        # 4. Skills Check
        req_skills = [s.strip() for s in company.required_skills.split(',') if s.strip()]
        missing_skills = []
        for r_skill in req_skills:
            if r_skill.lower().strip() not in student_skills:
                missing_skills.append(r_skill)
                
        if missing_skills:
            eligible = False
            missing.append(f"Required skills: {', '.join(missing_skills)}")
            
        results.append({
            'company': company.to_dict(),
            'eligible': eligible,
            'missing_requirements': missing
        })
        
    return jsonify(results), 200
