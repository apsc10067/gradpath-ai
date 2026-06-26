import pandas as pd
import numpy as np
import pickle
import os
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix

def train_model():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(script_dir, 'student_placement_data.csv')
    
    if not os.path.exists(csv_path):
        print(f"Dataset not found at {csv_path}. Generating now...")
        from generator import generate_placement_dataset
        generate_placement_dataset(5500, csv_path)
        
    df = pd.read_csv(csv_path)
    
    # Split features and target
    X = df[['cgpa', 'projects', 'internships', 'skills_count', 'communication_score']]
    y = df['placed']
    
    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Feature Scaling (Important for some ML algorithms, but we'll train on scaled features and save the scaler)
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train Random Forest Classifier
    rf_model = RandomForestClassifier(
        n_estimators=150,
        max_depth=10,
        min_samples_split=5,
        random_state=42,
        class_weight='balanced'
    )
    rf_model.fit(X_train_scaled, y_train)
    
    # Evaluate
    y_pred = rf_model.predict(X_test_scaled)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model Training Completed.")
    print(f"Test Set Accuracy: {acc * 100:.2f}%")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    print("\nConfusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    
    # Feature Importances
    importances = rf_model.feature_importances_
    features = X.columns
    print("\nFeature Importances:")
    for feat, imp in zip(features, importances):
        print(f"  {feat}: {imp:.4f}")
        
    # Save the model and scaler
    model_path = os.path.join(script_dir, 'placement_model.pkl')
    scaler_path = os.path.join(script_dir, 'scaler.pkl')
    
    with open(model_path, 'wb') as f:
        pickle.dump(rf_model, f)
    with open(scaler_path, 'wb') as f:
        pickle.dump(scaler, f)
        
    print(f"\nModel saved to '{model_path}'")
    print(f"Scaler saved to '{scaler_path}'")

if __name__ == '__main__':
    train_model()
