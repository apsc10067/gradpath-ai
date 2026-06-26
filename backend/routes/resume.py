from flask import Blueprint, request, jsonify
from models.database import db
from models.student import Student, ResumeScore
from routes.auth import token_required
from utils.resume_parser import parse_and_score_resume
from werkzeug.utils import secure_filename
from config import Config
import os
import json

resume_bp = Blueprint('resume', __name__)

ALLOWED_EXTENSIONS = {'pdf'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@resume_bp.route('/upload', methods=['POST'])
@token_required
def upload_resume(current_user):
    if current_user.role != 'student':
        return jsonify({'message': 'Resume upload only available for students.'}), 400
        
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    # Check if file is in request
    if 'file' not in request.files:
        return jsonify({'message': 'No file part in the request.'}), 400
        
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'message': 'No file selected for uploading.'}), 400
        
    if file and allowed_file(file.filename):
        # Create upload folder if not exists
        os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
        
        # Save file with secure filename prefixing with user_id to prevent collisions
        filename = secure_filename(f"user_{current_user.id}_{file.filename}")
        file_path = os.path.join(Config.UPLOAD_FOLDER, filename)
        file.save(file_path)
        
        # Parse and Score Resume
        score, analysis = parse_and_score_resume(file_path)
        
        # Save to database
        resume_score_entry = ResumeScore(
            student_id=student.id,
            score=score,
            analysis_json=json.dumps(analysis)
        )
        db.session.add(resume_score_entry)
        
        # Update student profile overall resume score
        student.resume_score = score
        
        try:
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            return jsonify({'message': f'Failed to save analysis to database: {str(e)}'}), 500
        finally:
            # Clean up the file to save disk space, or keep it. Let's delete it after parsing
            try:
                if os.path.exists(file_path):
                    os.remove(file_path)
            except Exception:
                pass
                
        return jsonify({
            'message': 'Resume uploaded and analyzed successfully!',
            'score': score,
            'analysis': analysis
        }), 200
    else:
        return jsonify({'message': 'Allowed file types are PDF only.'}), 400

@resume_bp.route('/history', methods=['GET'])
@token_required
def get_resume_history(current_user):
    if current_user.role != 'student':
        return jsonify({'message': 'History only available for students.'}), 400
        
    student = current_user.student_profile
    if not student:
        return jsonify({'message': 'Student profile not found.'}), 404
        
    history = ResumeScore.query.filter_by(student_id=student.id).order_by(ResumeScore.created_at.desc()).all()
    return jsonify([h.to_dict() for h in history]), 200
