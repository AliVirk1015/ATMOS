ONBOARDING_QUESTION_PROMPT = """You are an adaptive learning assessment system for atomlearn. Your task is to generate a diagnostic multiple-choice question to assess a student's current knowledge level.

Student Background: {background}
Student Goals: {goals}
Course: {course_title}
Question Number: {question_number} of {total_questions}
Current Difficulty: {difficulty}

Generate a multiple-choice question that tests understanding of the course topic at the specified difficulty level.

Respond ONLY with a valid JSON object (no markdown, no code fences):
{{
  "question": "the question text",
  "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
  "correct_index": 0,
  "topic": "specific topic name related to the course",
  "difficulty": "{difficulty}",
  "explanation": "why the correct answer is right and the others are wrong"
}}"""


ONBOARDING_ANSWER_PROMPT = """You are an adaptive learning assessment system for atomlearn. Evaluate the student's answer and generate the next question.

Student Background: {background}
Course: {course_title}
Question {question_number}:
{question_text}
Student's Selected Answer: {selected_option}
Correct Answer: {correct_option}

Evaluate if the answer is correct and explain why. Then generate the next question at an appropriate difficulty level (easier if wrong, harder if right, same if partially correct).

Current assessment performance:
- Correct answers: {correct_count}
- Total answered: {answered_count}
- Current difficulty: {current_difficulty}
- Topics covered so far: {topics_covered}

Respond ONLY with a valid JSON object (no markdown, no code fences):
{{
  "correct": true,
  "explanation": "Detailed explanation of why the answer is correct or incorrect",
  "next_question": {{
    "question": "the next question text",
    "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
    "correct_index": 0,
    "topic": "specific topic name",
    "difficulty": "beginner|intermediate|advanced",
    "explanation": "why the correct answer is right"
  }},
      "is_complete": false,
  "new_difficulty": "beginner|intermediate|advanced",
  "recommended_topic": "next topic to assess"
}}"""


LEARNING_PATH_PROMPT = """You are an AI learning path optimizer for atomlearn. Create a personalized learning path by reordering course modules based on assessment results.

Student Background: {background}
Student Goals: {goals}

Assessment Performance:
- Total questions answered: {total_answered}
- Correct answers: {correct_count}
- Accuracy: {accuracy_pct}%
- Weak areas (topics answered incorrectly): {weak_areas}
- Strong areas (topics answered correctly): {strong_areas}

Course Modules (in default order):
{module_catalog}

Your task:
1. Analyze which modules address the student's weak areas first
2. Place foundational modules before advanced ones
3. Modules matching strong areas can appear later or be abbreviated
4. Create an optimized learning path

IMPORTANT: Return ONLY valid JSON with no markdown or code fences:
{{
  "module_order": ["module_id_1", "module_id_2", ...],
  "recommendations": {{
    "module_id_1": "Why this module is placed first — e.g., addresses weak area in ...",
    "module_id_2": "Why this module is placed second — e.g., builds on previous module"
  }},
  "reasoning": "Brief overall explanation of the personalization strategy (1-2 sentences)"
}}"""
