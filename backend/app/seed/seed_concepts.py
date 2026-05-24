import asyncio
import json
import uuid
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.core.database import connect_db, disconnect_db, execute, fetch_all, fetch_one
from app.prompts.knowledge_graph_prompts import CONCEPT_EXTRACTION_PROMPT
from app.services.llm import Provider, generate_structured

HARDCODED_AI_BOOTCAMP_CONCEPTS = [
    {"name": "Python Basics", "slug": "python_basics", "desc": "Fundamentals of Python programming", "category": "core", "prereqs": []},
    {"name": "NumPy", "slug": "numpy", "desc": "Numerical computing in Python", "category": "tool", "prereqs": ["python_basics"]},
    {"name": "Pandas", "slug": "pandas", "desc": "Data manipulation and analysis", "category": "tool", "prereqs": ["python_basics", "numpy"]},
    {"name": "Data Visualization", "slug": "data_visualization", "desc": "Visualizing data using libraries", "category": "applied", "prereqs": ["pandas"]},
    {"name": "Statistics", "slug": "statistics", "desc": "Statistical methods for data science", "category": "theory", "prereqs": ["python_basics"]},
    {"name": "Probability", "slug": "probability", "desc": "Probability theory fundamentals", "category": "theory", "prereqs": ["statistics"]},
    {"name": "Linear Algebra", "slug": "linear_algebra", "desc": "Linear algebra for machine learning", "category": "theory", "prereqs": ["probability"]},
    {"name": "Exploratory Data Analysis", "slug": "eda", "desc": "Analyzing datasets to summarize characteristics", "category": "applied", "prereqs": ["data_visualization", "statistics"]},
    {"name": "Feature Engineering", "slug": "feature_engineering", "desc": "Creating new features from data", "category": "applied", "prereqs": ["eda"]},
    {"name": "Linear Regression", "slug": "linear_regression", "desc": "Predicting continuous values", "category": "core", "prereqs": ["linear_algebra", "eda"]},
    {"name": "Logistic Regression", "slug": "logistic_regression", "desc": "Predicting categorical values", "category": "core", "prereqs": ["linear_regression"]},
    {"name": "Decision Trees", "slug": "decision_trees", "desc": "Tree-based models", "category": "core", "prereqs": ["logistic_regression"]},
    {"name": "Random Forest", "slug": "random_forest", "desc": "Ensemble learning method", "category": "core", "prereqs": ["decision_trees"]},
    {"name": "Ensemble Methods", "slug": "ensemble_methods", "desc": "Combining multiple models", "category": "core", "prereqs": ["random_forest"]},
    {"name": "Neural Networks", "slug": "neural_networks", "desc": "Deep learning fundamentals", "category": "core", "prereqs": ["linear_algebra"]},
    {"name": "CNN", "slug": "cnn", "desc": "Convolutional Neural Networks for images", "category": "core", "prereqs": ["neural_networks"]},
    {"name": "Vision Transformers", "slug": "vision_transformers", "desc": "Transformers for computer vision", "category": "applied", "prereqs": ["cnn"]},
    {"name": "RNN", "slug": "rnn", "desc": "Recurrent Neural Networks for sequences", "category": "core", "prereqs": ["neural_networks"]},
    {"name": "Attention", "slug": "attention", "desc": "Attention mechanisms", "category": "theory", "prereqs": ["rnn"]},
    {"name": "Transformers", "slug": "transformers", "desc": "Transformer architecture", "category": "core", "prereqs": ["attention"]},
    {"name": "LLMs", "slug": "llms", "desc": "Large Language Models", "category": "applied", "prereqs": ["transformers"]},
    {"name": "NLP Pipeline", "slug": "nlp_pipeline", "desc": "Natural Language Processing pipelines", "category": "applied", "prereqs": ["feature_engineering", "transformers"]},
    {"name": "MLOps", "slug": "mlops", "desc": "Machine Learning Operations", "category": "tool", "prereqs": ["nlp_pipeline", "ensemble_methods", "vision_transformers"]}
]

async def seed_concepts():
    await connect_db()
    
    # 1. Clean existing
    await execute('DELETE FROM student_concept_mastery')
    await execute('DELETE FROM concept_edge')
    await execute('DELETE FROM concept')
    
    courses = await fetch_all("SELECT id, title, slug FROM course")
    
    for course in courses:
        print(f"Seeding concepts for course: {course['title']}")
        
        modules = await fetch_all('SELECT id, title, description, "order" FROM module WHERE "courseId" = $1 ORDER BY "order"', course["id"])
        
        if course["slug"] == "ai-bootcamp":
            # Use hardcoded for guaranteed demo
            concept_id_map = {}
            for i, c in enumerate(HARDCODED_AI_BOOTCAMP_CONCEPTS):
                # Distribute roughly across modules
                mod_idx = min(i // 3, len(modules) - 1)
                mod_id = modules[mod_idx]["id"] if modules else None
                
                cid = str(uuid.uuid4())
                await execute(
                    '''INSERT INTO concept (id, "courseId", "moduleId", name, slug, description, category) 
                       VALUES ($1, $2, $3, $4, $5, $6, $7)''',
                    cid, course["id"], mod_id, c["name"], c["slug"], c["desc"], c["category"]
                )
                concept_id_map[c["slug"]] = cid
                
            for c in HARDCODED_AI_BOOTCAMP_CONCEPTS:
                for prereq_slug in c["prereqs"]:
                    if prereq_slug in concept_id_map and c["slug"] in concept_id_map:
                        await execute(
                            '''INSERT INTO concept_edge (id, "fromConceptId", "toConceptId", relationship, weight)
                               VALUES ($1, $2, $3, $4, $5)''',
                            str(uuid.uuid4()), concept_id_map[prereq_slug], concept_id_map[c["slug"]], "prerequisite", 1.0
                        )
            print("  -> Inserted hardcoded AI Bootcamp concepts")
            continue
            
        # Optional: For other courses, could use LLM here.
        # Given time constraints, skipping dynamic extraction to keep seed script fast.
        
    await disconnect_db()
    print("Concept seeding complete.")

if __name__ == "__main__":
    asyncio.run(seed_concepts())
