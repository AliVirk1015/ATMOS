from datetime import datetime
from app.core.database import fetch_all, fetch_one, execute

P_SLIP = 0.1
P_GUESS = 0.25
P_TRANSIT = 0.1

def _bkt_update(prior: float, correct: bool) -> float:
    if correct:
        posterior = (prior * (1 - P_SLIP)) / (
            prior * (1 - P_SLIP) + (1 - prior) * P_GUESS
        )
    else:
        posterior = (prior * P_SLIP) / (
            prior * P_SLIP + (1 - prior) * (1 - P_GUESS)
        )
    return posterior + (1 - posterior) * P_TRANSIT

async def get_knowledge_map(user_id: str, course_id: str) -> dict:
    concepts = await fetch_all(
        '''SELECT c.id, c.name, c.category, c."moduleId", m.title as "moduleName" 
           FROM concept c
           LEFT JOIN module m ON m.id = c."moduleId"
           WHERE c."courseId" = $1''', course_id
    )

    if not concepts:
        return {"nodes": [], "edges": [], "stats": {"totalConcepts": 0, "mastered": 0, "proficient": 0, "learning": 0, "notStarted": 0, "overallMastery": 0.0}}

    concept_ids = [c["id"] for c in concepts]
    placeholders = ",".join(f"${i+1}" for i in range(len(concept_ids)))

    edges = []
    if concept_ids:
        edges_rows = await fetch_all(
            f'SELECT "fromConceptId", "toConceptId", relationship, weight FROM concept_edge WHERE "fromConceptId" IN ({placeholders}) OR "toConceptId" IN ({placeholders})',
            *concept_ids
        )
        edges = [{"source": r["fromConceptId"], "target": r["toConceptId"], "relationship": r["relationship"], "weight": r["weight"]} for r in edges_rows]

    masteries = {}
    if concept_ids:
        mastery_rows = await fetch_all(
            f'SELECT "conceptId", mastery, attempts, correct, "lastTestedAt" FROM student_concept_mastery WHERE "userId" = ${len(concept_ids) + 1} AND "conceptId" IN ({placeholders})',
            *concept_ids, user_id
        )
        for row in mastery_rows:
            masteries[row["conceptId"]] = row

    nodes = []
    stats = {"totalConcepts": len(concepts), "mastered": 0, "proficient": 0, "learning": 0, "notStarted": 0, "sumMastery": 0.0}

    for c in concepts:
        m = masteries.get(c["id"], {})
        mastery_val = float(m.get("mastery", 0.0))
        
        if mastery_val > 0.8:
            mastery_level = "mastered"
            stats["mastered"] += 1
        elif mastery_val >= 0.5:
            mastery_level = "proficient"
            stats["proficient"] += 1
        elif mastery_val >= 0.1:
            mastery_level = "learning"
            stats["learning"] += 1
        else:
            mastery_level = "not_started"
            stats["notStarted"] += 1
            
        stats["sumMastery"] += mastery_val

        nodes.append({
            "id": c["id"],
            "name": c["name"],
            "category": c["category"],
            "moduleId": c["moduleId"],
            "moduleName": c["moduleName"],
            "mastery": mastery_val,
            "attempts": m.get("attempts", 0),
            "correct": m.get("correct", 0),
            "lastTestedAt": m.get("lastTestedAt", None),
            "masteryLevel": mastery_level
        })

    overall = stats["sumMastery"] / stats["totalConcepts"] if stats["totalConcepts"] > 0 else 0.0
    
    return {
        "nodes": nodes,
        "edges": edges,
        "stats": {
            "totalConcepts": stats["totalConcepts"],
            "mastered": stats["mastered"],
            "proficient": stats["proficient"],
            "learning": stats["learning"],
            "notStarted": stats["notStarted"],
            "overallMastery": overall
        }
    }

async def update_mastery_from_assessment(user_id: str, module_id: str, questions: list[dict], responses: list[dict]) -> list[dict]:
    if not questions or not responses:
        return []
        
    module = await fetch_one('SELECT "courseId" FROM module WHERE id = $1', module_id)
    if not module:
        return []
    course_id = module["courseId"]
        
    # Group responses by concept slug (topic)
    concept_updates = {}
    for resp in responses:
        q_idx = resp.get("questionIndex")
        if q_idx is not None and q_idx < len(questions):
            q = questions[q_idx]
            topic = q.get("topic")
            if topic:
                is_correct = resp.get("isCorrect", False)
                if topic not in concept_updates:
                    concept_updates[topic] = {"attempts": 0, "correct": 0}
                concept_updates[topic]["attempts"] += 1
                if is_correct:
                    concept_updates[topic]["correct"] += 1

    if not concept_updates:
        return []

    updated_concepts = []
    now = datetime.utcnow()

    for topic_slug, stats in concept_updates.items():
        # Find the concept
        concept = await fetch_one('SELECT id FROM concept WHERE "courseId" = $1 AND slug = $2', course_id, topic_slug)
        if not concept:
            # Fallback: exact match might be off, could try to find similar or just ignore
            continue
            
        concept_id = concept["id"]
        mastery_record = await fetch_one('SELECT id, mastery, attempts, correct FROM student_concept_mastery WHERE "userId" = $1 AND "conceptId" = $2', user_id, concept_id)
        
        prior_mastery = 0.0
        if mastery_record:
            prior_mastery = float(mastery_record["mastery"])
            
        new_mastery = prior_mastery
        for _ in range(stats["correct"]):
            new_mastery = _bkt_update(new_mastery, True)
        for _ in range(stats["attempts"] - stats["correct"]):
            new_mastery = _bkt_update(new_mastery, False)
            
        if mastery_record:
            await execute(
                '''UPDATE student_concept_mastery 
                   SET mastery = $1, attempts = attempts + $2, correct = correct + $3, "lastTestedAt" = $4, "updatedAt" = $4
                   WHERE id = $5''',
                new_mastery, stats["attempts"], stats["correct"], now, mastery_record["id"]
            )
        else:
            await execute(
                '''INSERT INTO student_concept_mastery ("userId", "conceptId", mastery, attempts, correct, "lastTestedAt", "updatedAt")
                   VALUES ($1, $2, $3, $4, $5, $6, $6)''',
                user_id, concept_id, new_mastery, stats["attempts"], stats["correct"], now
            )
            
        updated_concepts.append({"conceptId": concept_id, "slug": topic_slug, "newMastery": new_mastery})
        
    return updated_concepts

async def get_concept_detail(user_id: str, concept_id: str) -> dict:
    concept = await fetch_one(
        '''SELECT c.id, c.name, c.category, c.description, c."moduleId", m.title as "moduleName", c."courseId" 
           FROM concept c
           LEFT JOIN module m ON m.id = c."moduleId"
           WHERE c.id = $1''', concept_id
    )
    if not concept:
        return {}

    mastery = await fetch_one(
        'SELECT mastery, attempts, correct, "lastTestedAt" FROM student_concept_mastery WHERE "userId" = $1 AND "conceptId" = $2',
        user_id, concept_id
    )
    
    mastery_val = float(mastery["mastery"]) if mastery else 0.0
    
    if mastery_val > 0.8:
        mastery_level = "mastered"
    elif mastery_val >= 0.5:
        mastery_level = "proficient"
    elif mastery_val >= 0.1:
        mastery_level = "learning"
    else:
        mastery_level = "not_started"

    prereqs_rows = await fetch_all(
        '''SELECT c.id, c.name, c.category, c."moduleId", m.title as "moduleName"
           FROM concept_edge e
           JOIN concept c ON c.id = e."fromConceptId"
           LEFT JOIN module m ON m.id = c."moduleId"
           WHERE e."toConceptId" = $1 AND e.relationship = 'prerequisite' ''', concept_id
    )
    
    leads_to_rows = await fetch_all(
        '''SELECT c.id, c.name, c.category, c."moduleId", m.title as "moduleName"
           FROM concept_edge e
           JOIN concept c ON c.id = e."toConceptId"
           LEFT JOIN module m ON m.id = c."moduleId"
           WHERE e."fromConceptId" = $1 AND e.relationship = 'prerequisite' ''', concept_id
    )
    
    def enrich_nodes(nodes):
        result = []
        for n in nodes:
            n_dict = dict(n)
            # just dummy mastery for the list to keep it simple, or we could join
            n_dict["masteryLevel"] = "learning"
            result.append(n_dict)
        return result
        
    lessons = []
    if concept["moduleId"]:
        lessons_rows = await fetch_all('SELECT id, title, "moduleId" FROM lesson WHERE "moduleId" = $1 LIMIT 5', concept["moduleId"])
        lessons = [dict(r) for r in lessons_rows]

    return {
        "id": concept["id"],
        "name": concept["name"],
        "category": concept["category"],
        "description": concept["description"],
        "moduleId": concept["moduleId"],
        "moduleName": concept["moduleName"],
        "mastery": mastery_val,
        "attempts": mastery["attempts"] if mastery else 0,
        "correct": mastery["correct"] if mastery else 0,
        "lastTestedAt": mastery["lastTestedAt"] if mastery else None,
        "masteryLevel": mastery_level,
        "prerequisites": enrich_nodes(prereqs_rows),
        "leadsTo": enrich_nodes(leads_to_rows),
        "relatedLessons": lessons
    }
