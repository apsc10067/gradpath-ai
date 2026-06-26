import unittest
import sys
import os

# Append parent directory to sys.path so we can import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.recommender import analyze_skill_gap, get_placement_insights
from utils.resume_parser import parse_and_score_resume
from routes.prediction import get_readiness_category, run_prediction_model

class TestRecommender(unittest.TestCase):
    def test_skill_gap_analysis(self):
        # Software Engineer requires Python, Java, SQL, Git, etc.
        student_skills = ["Python", "SQL", "Git"]
        result = analyze_skill_gap(student_skills, "Software Engineer")
        
        self.assertIn("target_path", result)
        self.assertEqual(result["target_path"], "Software Engineer")
        self.assertGreater(len(result["missing_skills"]), 0)
        self.assertIn("Java", result["missing_skills"])
        self.assertIn("Python", result["matching_skills"])
        self.assertGreater(result["match_percentage"], 0.0)

    def test_placement_insights(self):
        student_profile = {
            'cgpa': 6.0, # Low CGPA
            'projects': [], # No projects
            'internships': [], # No internships
            'skills': ["HTML"],
            'communication_score': 4,
            'resume_score': 50
        }
        insights = get_placement_insights(student_profile, 25.0)
        self.assertIn("readiness_summary", insights)
        self.assertGreater(len(insights["detailed_insights"]), 0)
        
        # Verify specific cutoffs trigger insights
        categories = [item['category'] for item in insights["detailed_insights"]]
        self.assertIn("Academic Status", categories)
        self.assertIn("Industry Experience", categories)

class TestMLPrediction(unittest.TestCase):
    def test_readiness_categories(self):
        self.assertEqual(get_readiness_category(90), 'Excellent')
        self.assertEqual(get_readiness_category(75), 'Good')
        self.assertEqual(get_readiness_category(60), 'Average')
        self.assertEqual(get_readiness_category(30), 'Needs Improvement')

    def test_prediction_fallbacks(self):
        # Even if pickle doesn't exist, prediction should run mathematically and output valid bounds
        prob, category = run_prediction_model(8.5, 3, 1, 8, 8)
        self.assertTrue(0 <= prob <= 100)
        self.assertIn(category, ['Excellent', 'Good', 'Average', 'Needs Improvement'])

if __name__ == '__main__':
    unittest.main()
