import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "prisma_client"))
from prisma_client import Prisma

from app.core.config import settings
from app.core.database import asyncpg_pool, connect_db, disconnect_db


LESSON_CONTENT: dict[str, list[dict]] = {
    "Python Fundamentals": [
        {
            "title": "Introduction to Python",
            "content": """Python is a high-level, interpreted programming language created by Guido van Rossum and first released in 1991. It emphasizes code readability with its notable use of significant whitespace. Python's design philosophy supports multiple programming paradigms, including structured, object-oriented, and functional programming.

Python is widely used in web development, data science, artificial intelligence, scientific computing, and automation. Its comprehensive standard library provides modules for file I/O, system calls, sockets, and even web servers.

One of Python's key strengths is its ecosystem of third-party packages, available through the Python Package Index (PyPI). Popular packages include NumPy for numerical computing, pandas for data analysis, Django for web development, and TensorFlow for machine learning.""",
        },
        {
            "title": "Variables and Data Types",
            "content": """Python supports several built-in data types. Numbers include integers (int), floating-point numbers (float), and complex numbers (complex). Strings (str) represent text and support Unicode. Boolean values (True/False) are of type bool.

Python is dynamically typed, meaning you don't need to declare variable types explicitly. The interpreter infers the type at runtime. However, Python 3.6+ supports optional type hints for better code documentation and static analysis.

Common data structures include lists (mutable ordered sequences), tuples (immutable ordered sequences), dictionaries (key-value mappings), and sets (unordered collections of unique elements). Each has specific use cases and performance characteristics.""",
        },
        {
            "title": "Control Flow and Functions",
            "content": """Python uses indentation to define code blocks. The if-elif-else statement handles conditional execution. Loops come in two forms: for loops iterate over sequences, while while loops continue until a condition becomes false.

Functions are defined using the def keyword. They can accept positional arguments, keyword arguments, default values, *args for variable positional arguments, and **kwargs for variable keyword arguments. Lambda functions provide anonymous function creation for simple operations.

List comprehensions offer a concise way to create lists based on existing iterables. Generator expressions work similarly but produce values lazily, making them memory-efficient for large datasets.""",
        },
    ],
    "Machine Learning": [
        {
            "title": "What is Machine Learning?",
            "content": """Machine Learning (ML) is a subset of artificial intelligence that enables systems to learn and improve from experience without being explicitly programmed. ML algorithms build mathematical models based on training data to make predictions or decisions.

The three main types of ML are: supervised learning (trained on labeled data), unsupervised learning (finds patterns in unlabeled data), and reinforcement learning (learns through trial and error using rewards).

Common supervised learning tasks include regression (predicting continuous values) and classification (predicting categorical labels). Unsupervised learning tasks include clustering (grouping similar data points) and dimensionality reduction (simplifying data while preserving structure).""",
        },
    ],
}


async def seed_lesson_content() -> None:
    await connect_db()
    prisma = Prisma(auto_register=True)
    await prisma.connect()

    try:
        modules = await prisma.module.find_many(
            where={"title": {"in": list(LESSON_CONTENT.keys())}},
        )
        module_map = {m.title: m.id for m in modules}

        for module_title, lessons in LESSON_CONTENT.items():
            module_id = module_map.get(module_title)
            if not module_id:
                continue

            existing = await prisma.lesson.find_many(
                where={"moduleId": module_id},
            )
            existing_titles = {l.title for l in existing}

            for lesson in lessons:
                if lesson["title"] not in existing_titles:
                    await prisma.lesson.create(
                        data={
                            "moduleId": module_id,
                            "title": lesson["title"],
                            "content": lesson["content"],
                            "contentType": "TEXT",
                            "order": await prisma.lesson.count(
                                where={"moduleId": module_id},
                            )
                            + 1,
                            "duration": 15,
                        },
                    )
                    print(f"  Created lesson: {lesson['title']}")
    finally:
        await prisma.disconnect()
        await disconnect_db()


if __name__ == "__main__":
    import asyncio

    asyncio.run(seed_lesson_content())
