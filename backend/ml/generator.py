import pandas as pd
import numpy as np
import os

def generate_placement_dataset(num_records=5000, output_path='student_placement_data.csv'):
    np.random.seed(42)
    
    # 1. CGPA: normal distribution centered around 7.5, clipped between 5.0 and 10.0
    cgpa = np.random.normal(7.5, 1.2, num_records)
    cgpa = np.clip(cgpa, 5.0, 10.0)
    cgpa = np.round(cgpa, 2)
    
    # 2. Number of Projects: 0 to 5, skewed towards 1-3
    projects = np.random.choice([0, 1, 2, 3, 4, 5], num_records, p=[0.1, 0.2, 0.35, 0.2, 0.1, 0.05])
    
    # 3. Number of Internships: 0 to 3
    internships = np.random.choice([0, 1, 2, 3], num_records, p=[0.5, 0.3, 0.15, 0.05])
    
    # 4. Technical Skills Count: 0 to 15, centered around 5
    skills_count = np.random.poisson(5, num_records)
    skills_count = np.clip(skills_count, 0, 15)
    
    # 5. Communication Score: 1 to 10
    communication_score = np.random.normal(7.0, 1.8, num_records)
    communication_score = np.clip(communication_score, 1.0, 10.0)
    communication_score = np.round(communication_score, 0).astype(int)
    
    # 6. Target Variable: Placed (0 or 1)
    # Define a logical function to compute placement probability with some noise
    # Standardize factors: CGPA (5 to 10), projects (0 to 5), internships (0 to 3), skills (0 to 15), comm (1 to 10)
    cgpa_norm = (cgpa - 5.0) / 5.0
    projects_norm = projects / 5.0
    internships_norm = internships / 3.0
    skills_norm = skills_count / 15.0
    comm_norm = (communication_score - 1.0) / 9.0
    
    # Calculate a score out of 1.0
    score = (
        0.35 * cgpa_norm + 
        0.20 * projects_norm + 
        0.25 * internships_norm + 
        0.12 * skills_norm + 
        0.08 * comm_norm
    )
    
    # Add random noise to simulate real-world variance
    noise = np.random.normal(0, 0.12, num_records)
    total_score = score + noise
    
    # Determine placement status (threshold = 0.45)
    placed = (total_score >= 0.42).astype(int)
    
    # Let's ensure students with CGPA < 6.0 have low placement probability
    for i in range(num_records):
        if cgpa[i] < 6.0:
            if np.random.rand() > 0.15: # 85% chance they are not placed
                placed[i] = 0
        if cgpa[i] >= 9.0: # Very high CGPA students have 95% placement chance
            if np.random.rand() < 0.95:
                placed[i] = 1
                
    df = pd.DataFrame({
        'cgpa': cgpa,
        'projects': projects,
        'internships': internships,
        'skills_count': skills_count,
        'communication_score': communication_score,
        'placed': placed
    })
    
    df.to_csv(output_path, index=False)
    print(f"Dataset containing {num_records} records generated and saved to '{output_path}'.")
    
    # Print statistics
    placement_rate = df['placed'].mean() * 100
    print(f"Placement Rate: {placement_rate:.2f}%")
    print(df.groupby('placed').mean())

if __name__ == '__main__':
    # Make sure we write the dataset relative to this script directory
    script_dir = os.path.dirname(os.path.abspath(__file__))
    output = os.path.join(script_dir, 'student_placement_data.csv')
    generate_placement_dataset(5500, output)
