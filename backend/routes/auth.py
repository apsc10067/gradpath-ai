from flask import Blueprint, request, jsonify
from models.database import db
from models.user import User
from models.student import Student
import jwt
from datetime import datetime, timedelta
from functools import wraps
from config import Config

auth_bp = Blueprint('auth', __name__)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        # Check authorization header
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(" ")[1] # Bearer <token>
            except IndexError:
                return jsonify({'message': 'Token format is invalid!'}), 401
                
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
            
        try:
            data = jwt.decode(token, Config.SECRET_KEY, algorithms=["HS256"])
            current_user = User.query.get(data['user_id'])
            if not current_user:
                return jsonify({'message': 'User not found!'}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Token has expired!'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Token is invalid!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(" ")[1]
            except IndexError:
                return jsonify({'message': 'Token format is invalid!'}), 401
                
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
            
        try:
            data = jwt.decode(token, Config.SECRET_KEY, algorithms=["HS256"])
            current_user = User.query.get(data['user_id'])
            if not current_user or current_user.role != 'admin':
                return jsonify({'message': 'Admin privilege required!'}), 403
        except Exception:
            return jsonify({'message': 'Unauthorized!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data or not data.get('username') or not data.get('password') or not data.get('email'):
        return jsonify({'message': 'Missing required fields!'}), 400
        
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'student') # Default to student
    
    # Check if user already exists
    if User.query.filter((User.username == username) | (User.email == email)).first():
        return jsonify({'message': 'Username or Email already registered!'}), 400
        
    new_user = User(username=username, email=email, role=role)
    new_user.set_password(password)
    
    db.session.add(new_user)
    db.session.flush() # Flush to get new_user.id
    
    # If the user is a student, create their student profile
    if role == 'student':
        name = data.get('name', username)
        branch = data.get('branch', 'General')
        cgpa = data.get('cgpa', 0.0)
        comm_score = data.get('communication_score', 0)
        
        student = Student(
            user_id=new_user.id,
            name=name,
            branch=branch,
            cgpa=cgpa,
            communication_score=comm_score
        )
        db.session.add(student)
        
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Error registering user: {str(e)}'}), 500
        
    return jsonify({'message': 'User registered successfully!'}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data or not data.get('username') or not data.get('password'):
        return jsonify({'message': 'Missing username or password!'}), 400
        
    user = User.query.filter_by(username=data.get('username')).first()
    
    if not user or not user.check_password(data.get('password')):
        return jsonify({'message': 'Invalid username or password!'}), 401
        
    # Generate JWT Token
    token = jwt.encode({
        'user_id': user.id,
        'username': user.username,
        'role': user.role,
        'exp': datetime.utcnow() + timedelta(hours=Config.JWT_ACCESS_TOKEN_EXPIRES)
    }, Config.SECRET_KEY, algorithm="HS256")
    
    response_data = {
        'token': token,
        'user': user.to_dict()
    }
    
    if user.role == 'student' and user.student_profile:
        response_data['student'] = user.student_profile.to_dict()
        
    return jsonify(response_data), 200

@auth_bp.route('/me', methods=['GET'])
@token_required
def get_me(current_user):
    user_data = current_user.to_dict()
    response_data = {
        'user': user_data
    }
    if current_user.role == 'student' and current_user.student_profile:
        response_data['student'] = current_user.student_profile.to_dict()
    return jsonify(response_data), 200
