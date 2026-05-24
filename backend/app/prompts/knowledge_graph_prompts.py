CONCEPT_EXTRACTION_PROMPT = """
You are an educational knowledge graph architect. Given a course module 
with its lessons, extract the key concepts taught and their prerequisite 
relationships.

Course: {course_title}
Module: {module_title} (order: {module_order})
Module Description: {module_description}
Lessons:
{lesson_list}

Previously extracted concepts from earlier modules in this course:
{existing_concepts}

Extract 3-8 concepts from this module. For each concept, identify:
1. A clear, concise name (2-5 words)
2. A slug (lowercase-hyphenated)
3. A one-line description
4. Category: "core" (fundamental), "applied" (practical skill), "tool" (specific technology), "theory" (mathematical/theoretical)
5. Prerequisites from the existing_concepts list (if any)

Respond ONLY with valid JSON (no markdown, no code fences):
{{
  "concepts": [
    {{
      "name": "...",
      "slug": "...",
      "description": "...",
      "category": "core|applied|tool|theory",
      "prerequisites": ["slug-of-prerequisite-concept"]
    }}
  ]
}}
"""
