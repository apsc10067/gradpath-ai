from flask import Blueprint, request, jsonify
from models.database import db
from models.student import Student
from routes.auth import token_required
import pickle
import numpy as np
import os

prediction_bp = Blueprint('prediction', __name__)

MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ml', 'placement_model.pkl')
SCALER_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ml', 'scaler.pkl')

def get_readiness_category(prob):
    if prob >= 85:
        return 'Excellent'
    elif prob >= 70:
        return 'Good'
    elif prob >= 50:
        return 'Average'
    else:
        return 'Needs Improvement'

def run_prediction_model(cgpa, projects, internships, skills_count, communication):
    """
    Helper function to load the model and predict placement chance.
    Returns: (probability_pct, category)
    """
    try:
        # Check if pickled model exists
        if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
            # Fallback mathematical formula if pickle isn't generated yet
            # Center and scale: CGPA (5-10), projects (0-5), internships (0-3), skills (0-15), comm (1-10)
            cgpa_n = np.clip((cgpa - 5.0) / 5.0, 0, 1)
            proj_n = np.clip(projects / 5.0, 0, 1)
            intern_n = np.clip(internships / 3.0, 0, 1)
            skills_n = np.clip(skills_count / 15.0, 0, 1)
            comm_n = np.clip((communication - 1.0) / 9.0, 0, 1)
            
            score = 0.35 * cgpa_n + 0.20 * proj_n + 0.25 * intern_n + 0.12 * skills_n + 0.08 * comm_n
            prob = int(np.clip(score * 100, 5, 95))
            
            # CGPA filter fallbacks
            if cgpa < 6.0:
                prob = min(prob, 25)
            elif cgpa >= 9.0:
                prob = max(prob, 90)
                
            return prob, get_readiness_category(prob)
            
        with open(MODEL_PATH, 'rb') as f:
            model = pickle.load(f)
        with open(SCALER_PATH, 'rb') as f:
            scaler = pickle.load(f)
            
        features = np.array([[cgpa, projects, internships, skills_count, communication]])
        features_scaled = scaler.transform(features)
        
        # Predict probability of class 1 (Placed)
        prob_arr = model.predict_proba(features_scaled)
        prob_placed = prob_arr[0][1] # Probability of being placed
        prob_pct = int(round(prob_placed * 100))
        
        return prob_pct, get_readiness_category(prob_pct)
        
    except Exception as e:
        print(f"Prediction Error: {e}")
        # Default safety fallback
        return 50, 'Average'

@prediction_bp.route('/predict', methods=['POST'])
@token_required
def predict(current_user):
    data = request.get_json()
    
    # We can either accept input parameters directly OR pull them from the logged-in student's profile
    if data and all(k in data for k in ['cgpa', 'projects', 'internships', 'skills_count', 'communication_score']):
        cgpa = float(data['cgpa'])
        projects = int(data['projects'])
        internships = int(data['internships'])
        skills_count = int(data['skills_count'])
        communication = int(data['communication_score'])
    else:
        # Pull from student profile
        if current_user.role != 'student' or not current_user.student_profile:
            return jsonify({'message': 'Please provide the required features for prediction.'}), 400
            
        student = current_user.student_profile
        cgpa = float(student.cgpa)
        projects = len(student.projects)
        internships = len(student.internships)
        skills_count = len(student.skills)
        communication = student.communication_score
        
    # Perform ML prediction
    probability, category = run_prediction_model(cgpa, projects, internships, skills_count, communication)
    
    # If the student profile was used, update their DB record with results
    if current_user.role == 'student' and current_user.student_profile:
        student = current_user.student_profile
        student.placement_probability = probability
        student.readiness_category = category
        try:
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            return jsonify({'message': f'Failed to update student profile: {str(e)}'}), 500
            
    return jsonify({
        'cgpa': cgpa,
        'projects': projects,
        'internships': internships,
        'skills_count': skills_count,
        'communication_score': communication,
        'placement_probability': probability,
        'readiness_category': category
    }), 200
