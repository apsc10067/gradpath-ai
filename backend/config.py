import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'placement-analytics-super-secret-key-12345')
    
    # Database Configuration: Use MySQL database URL if present, otherwise fallback to SQLite local database
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Try to load MySQL credentials from environment, else fallback to SQLite
    MYSQL_USER = os.environ.get('MYSQL_USER', 'root')
    MYSQL_PASSWORD = os.environ.get('MYSQL_PASSWORD', '')
    MYSQL_HOST = os.environ.get('MYSQL_HOST', 'localhost')
    MYSQL_PORT = os.environ.get('MYSQL_PORT', '3306')
    MYSQL_DB = os.environ.get('MYSQL_DB', 'placement_db')
    
    # Connection URL construction
    if os.environ.get('DATABASE_URL'):
        # E.g. Railway MySQL or Render Postgres/MySQL URL
        SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL')
    elif os.environ.get('MYSQL_HOST') and os.environ.get('MYSQL_PASSWORD') is not None:
        # Check if we should use MySQL or SQLite
        # If running locally, you can specify USE_SQLITE=True
        if os.environ.get('USE_SQLITE', 'True').lower() == 'true':
            base_dir = os.path.abspath(os.path.dirname(__file__))
            SQLALCHEMY_DATABASE_URI = f"sqlite:///{os.path.join(base_dir, 'placement.db')}"
        else:
            SQLALCHEMY_DATABASE_URI = f"mysql+mysqlconnector://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DB}"
    else:
        base_dir = os.path.abspath(os.path.dirname(__file__))
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{os.path.join(base_dir, 'placement.db')}"
        
    UPLOAD_FOLDER = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'uploads')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB limit
    
    # JWT expiration time (in hours)
    JWT_ACCESS_TOKEN_EXPIRES = 24
