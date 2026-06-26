from flask import Blueprint, jsonify
from models.database import db
from models.student import Student, Skill, Internship
from models.company import Company
from models.placement import Placement
from routes.auth import token_required
from sqlalchemy import func

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/summary', methods=['GET'])
@token_required
def get_analytics_summary(current_user):
    """
    Returns summary statistics for dashboard cards.
    """
    total_students = Student.query.count()
    total_companies = Company.query.count()
    
    # Calculate placement rate
    placed_count = Placement.query.filter_by(status='Placed').count()
    placement_rate = round((placed_count / total_students * 100), 1) if total_students > 0 else 0.0
    
    # Packages
    avg_pkg_row = db.session.query(func.avg(Placement.package_lpa)).filter(Placement.status == 'Placed').first()
    avg_package = round(float(avg_pkg_row[0]), 2) if avg_pkg_row and avg_pkg_row[0] is not None else 0.0
    
    max_pkg_row = db.session.query(func.max(Placement.package_lpa)).filter(Placement.status == 'Placed').first()
    max_package = float(max_pkg_row[0]) if max_pkg_row and max_pkg_row[0] is not None else 0.0
    
    # Fallback to realistic mock statistics if database has no entries
    if total_students == 0:
        return jsonify({
            'total_students': 420,
            'total_companies': 38,
            'placement_rate': 82.4,
            'avg_package': 6.8,
            'highest_package': 32.5,
            'is_mock_data': True
        }), 200
        
    return jsonify({
        'total_students': total_students,
        'total_companies': total_companies,
        'placement_rate': placement_rate,
        'avg_package': avg_package,
        'highest_package': max_package,
        'is_mock_data': False
    }), 200

@analytics_bp.route('/charts', methods=['GET'])
@token_required
def get_charts_data(current_user):
    """
    Returns data for the 8 core Recharts visualizations.
    """
    # Check if we have data, otherwise fallback to seed dashboard data
    total_placements = Placement.query.count()
    
    if total_placements == 0:
        # Provide rich sample mock data for testing and immediate visuals
        return jsonify(get_fallback_chart_data()), 200
        
    # 1. Placement Rate (Placed vs Unplaced)
    placed = Placement.query.filter_by(status='Placed').count()
    unplaced = Student.query.count() - placed
    placement_rate_data = [
        {'name': 'Placed', 'value': placed},
        {'name': 'Not Placed', 'value': max(unplaced, 0)}
    ]
    
    # 2. Branch-wise Placement Rate
    branch_stats = db.session.query(
        Student.branch,
        func.count(Student.id).label('total'),
        func.sum(db.case((Placement.status == 'Placed', 1), else_=0)).label('placed')
    ).outerjoin(Placement, Student.id == Placement.student_id)\
     .group_by(Student.branch).all()
     
    branch_placement = []
    for branch, total, placed_cnt in branch_stats:
        placed_cnt = placed_cnt or 0
        rate = round((placed_cnt / total * 100), 1) if total > 0 else 0
        branch_placement.append({
            'branch': branch,
            'placement_rate': rate,
            'total_students': total,
            'placed_students': placed_cnt
        })
        
    # 3. Company-wise Hiring
    company_hiring_rows = db.session.query(
        Company.name,
        func.count(Placement.id).label('count')
    ).join(Placement, Company.id == Placement.company_id)\
     .filter(Placement.status == 'Placed')\
     .group_by(Company.name)\
     .order_by(func.count(Placement.id).desc())\
     .limit(8).all()
     
    company_hiring = [{'company': row[0], 'hired_count': row[1]} for row in company_hiring_rows]
    
    # 4. Average and Highest Package by Branch
    pkg_by_branch_rows = db.session.query(
        Student.branch,
        func.avg(Placement.package_lpa).label('avg_pkg'),
        func.max(Placement.package_lpa).label('max_pkg')
    ).join(Placement, Student.id == Placement.student_id)\
     .filter(Placement.status == 'Placed')\
     .group_by(Student.branch).all()
     
    package_by_branch = [{
        'branch': row[0],
        'average_package': round(float(row[1]), 2) if row[1] is not None else 0.0,
        'highest_package': float(row[2]) if row[2] is not None else 0.0
    } for row in pkg_by_branch_rows]
    
    # 5. CGPA vs Placement Probability (Correlation)
    correlation_rows = Student.query.all()
    cgpa_vs_placement = [{
        'name': s.name,
        'cgpa': float(s.cgpa),
        'placement_probability': float(s.placement_probability),
        'placed': 1 if any(p.status == 'Placed' for p in s.placements) else 0
    } for s in correlation_rows[:150]] # Limit to 150 points for rendering performance
    
    # 6. Skill Distribution
    skill_rows = db.session.query(
        Skill.skill_name,
        func.count(Skill.id).label('count')
    ).group_by(Skill.skill_name)\
     .order_by(func.count(Skill.id).desc())\
     .limit(10).all()
     
    skill_distribution = [{'skill': row[0], 'student_count': row[1]} for row in skill_rows]
    
    # 7. Internship Distribution
    intern_0 = Student.query.outerjoin(Internship).group_by(Student.id).having(func.count(Internship.id) == 0).count()
    intern_1 = Student.query.join(Internship).group_by(Student.id).having(func.count(Internship.id) == 1).count()
    intern_2 = Student.query.join(Internship).group_by(Student.id).having(func.count(Internship.id) == 2).count()
    intern_3plus = Student.query.join(Internship).group_by(Student.id).having(func.count(Internship.id) >= 3).count()
    
    internship_distribution = [
        {'internships': '0 Internships', 'count': intern_0},
        {'internships': '1 Internship', 'count': intern_1},
        {'internships': '2 Internships', 'count': intern_2},
        {'internships': '3+ Internships', 'count': intern_3plus}
    ]
    
    # 8. Placements over Time (Year-wise)
    year_rows = db.session.query(
        Placement.placed_year,
        func.count(Placement.id).label('placed_count'),
        func.avg(Placement.package_lpa).label('avg_package')
    ).filter(Placement.status == 'Placed')\
     .group_by(Placement.placed_year)\
     .order_by(Placement.placed_year).all()
     
    placement_trends = [{
        'year': row[0],
        'placed_count': row[1],
        'average_package': round(float(row[2]), 2) if row[2] is not None else 0.0
    } for row in year_rows]
    
    return jsonify({
        'placement_rate': placement_rate_data,
        'branch_placement': branch_placement,
        'company_hiring': company_hiring,
        'package_by_branch': package_by_branch,
        'cgpa_vs_placement': cgpa_vs_placement,
        'skill_distribution': skill_distribution,
        'internship_distribution': internship_distribution,
        'placement_trends': placement_trends,
        'is_mock_data': False
    }), 200

def get_fallback_chart_data():
    """
    Standard mock dataset matching actual university statistics.
    """
    return {
        'placement_rate': [
            {'name': 'Placed', 'value': 310},
            {'name': 'Not Placed', 'value': 70}
        ],
        'branch_placement': [
            {'branch': 'Computer Science', 'placement_rate': 92.5, 'total_students': 150, 'placed_students': 138},
            {'branch': 'Information Technology', 'placement_rate': 88.0, 'total_students': 100, 'placed_students': 88},
            {'branch': 'Electronics & Comm', 'placement_rate': 78.4, 'total_students': 80, 'placed_students': 62},
            {'branch': 'Electrical Eng', 'placement_rate': 62.0, 'total_students': 50, 'placed_students': 31},
            {'branch': 'Mechanical Eng', 'placement_rate': 55.0, 'total_students': 40, 'placed_students': 22}
        ],
        'company_hiring': [
            {'company': 'TCS', 'hired_count': 45},
            {'company': 'Infosys', 'hired_count': 38},
            {'company': 'Accenture', 'hired_count': 32},
            {'company': 'Cognizant', 'hired_count': 28},
            {'company': 'Amazon', 'hired_count': 12},
            {'company': 'Capgemini', 'hired_count': 20},
            {'company': 'Wipro', 'hired_count': 25},
            {'company': 'Google', 'hired_count': 4}
        ],
        'package_by_branch': [
            {'branch': 'Computer Science', 'average_package': 8.5, 'highest_package': 32.0},
            {'branch': 'Information Technology', 'average_package': 7.2, 'highest_package': 24.5},
            {'branch': 'Electronics & Comm', 'average_package': 5.8, 'highest_package': 16.0},
            {'branch': 'Electrical Eng', 'average_package': 4.8, 'highest_package': 9.5},
            {'branch': 'Mechanical Eng', 'average_package': 4.5, 'highest_package': 8.0}
        ],
        'cgpa_vs_placement': [
            {'name': 'Student A', 'cgpa': 9.2, 'placement_probability': 95.0, 'placed': 1},
            {'name': 'Student B', 'cgpa': 8.8, 'placement_probability': 88.0, 'placed': 1},
            {'name': 'Student C', 'cgpa': 7.5, 'placement_probability': 68.0, 'placed': 1},
            {'name': 'Student D', 'cgpa': 6.2, 'placement_probability': 40.0, 'placed': 0},
            {'name': 'Student E', 'cgpa': 9.8, 'placement_probability': 98.0, 'placed': 1},
            {'name': 'Student F', 'cgpa': 8.1, 'placement_probability': 75.0, 'placed': 1},
            {'name': 'Student G', 'cgpa': 5.5, 'placement_probability': 15.0, 'placed': 0},
            {'name': 'Student H', 'cgpa': 7.0, 'placement_probability': 52.0, 'placed': 0},
            {'name': 'Student I', 'cgpa': 8.4, 'placement_probability': 82.0, 'placed': 1},
            {'name': 'Student J', 'cgpa': 6.8, 'placement_probability': 48.0, 'placed': 1}
        ],
        'skill_distribution': [
            {'skill': 'Python', 'student_count': 180},
            {'skill': 'SQL', 'student_count': 165},
            {'skill': 'Java', 'student_count': 140},
            {'skill': 'JavaScript', 'student_count': 132},
            {'skill': 'React', 'student_count': 110},
            {'skill': 'C++', 'student_count': 95},
            {'skill': 'HTML/CSS', 'student_count': 150},
            {'skill': 'Docker', 'student_count': 45},
            {'skill': 'Git', 'student_count': 120},
            {'skill': 'AWS', 'student_count': 55}
        ],
        'internship_distribution': [
            {'internships': '0 Internships', 'count': 120},
            {'internships': '1 Internship', 'count': 160},
            {'internships': '2 Internships', 'count': 75},
            {'internships': '3+ Internships', 'count': 25}
        ],
        'placement_trends': [
            {'year': 2022, 'placed_count': 210, 'average_package': 5.2},
            {'year': 2023, 'placed_count': 245, 'average_package': 5.8},
            {'year': 2024, 'placed_count': 280, 'average_package': 6.2},
            {'year': 2025, 'placed_count': 310, 'average_package': 6.8}
        ],
        'is_mock_data': True
    }
