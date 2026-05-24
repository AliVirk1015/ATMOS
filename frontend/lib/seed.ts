import prisma from './prisma';

async function main() {
    console.log('🌱 Seeding atomlearn database with real atomcamp.com data...\n');

    // ─── Clean existing data (reverse FK order) ─────────────────────────────
    console.log('Cleaning existing data...');
    await prisma.notification.deleteMany();
    await prisma.instructorInsight.deleteMany();
    await prisma.studyGroup.deleteMany();
    await prisma.riskAssessment.deleteMany();
    await prisma.chatMessage.deleteMany();
    await prisma.learningPath.deleteMany();
    await prisma.assessment.deleteMany();
    await prisma.progress.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.badge.deleteMany();
    await prisma.userProfile.deleteMany();
    await prisma.lesson.deleteMany();
    await prisma.module.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();
    console.log('Done.\n');

    // ─── Instructors ─────────────────────────────────────────────────────────
    const instructors: {
        id: string; name: string; email: string; slug: string;
        image: string | null; bio: string; courseCount: number;
    }[] = [
        {
            id: 'inst-1', name: 'Naveed Iftikhar', email: 'naveed@atomcamp.com',
            slug: 'naveed-iftikhar', image: null,
            bio: 'AI & Data Science Lead at atomcamp with 10+ years experience in machine learning.',
            courseCount: 3,
        },
        {
            id: 'inst-2', name: 'Sidra Cheema', email: 'sidra@atomcamp.com',
            slug: 'sidra-cheema', image: null,
            bio: 'Data Analytics specialist with expertise in SQL, Excel, and business intelligence.',
            courseCount: 1,
        },
        {
            id: 'inst-3', name: 'Jehangir Amjad', email: 'jehangir@atomcamp.com',
            slug: 'jehangir-amjad', image: null,
            bio: 'Agentic AI researcher and practitioner. Building autonomous AI systems.',
            courseCount: 1,
        },
        {
            id: 'inst-4', name: 'Hussain Shahbaz', email: 'hussain@atomcamp.com',
            slug: 'hussain-shahbaz', image: null,
            bio: 'Robotic Process Automation expert. Leading automation courses at atomcamp.',
            courseCount: 1,
        },
        {
            id: 'inst-5', name: 'Muhammad Umair', email: 'umair@atomcamp.com',
            slug: 'muhammad-umair', image: null,
            bio: 'Microsoft Excel specialist with corporate training experience.',
            courseCount: 1,
        },
        {
            id: 'inst-6', name: 'Berjees Shaikh', email: 'berjees@atomcamp.com',
            slug: 'berjees-shaikh', image: null,
            bio: 'Python programming instructor focused on beginners and practical coding.',
            courseCount: 1,
        },
    ];

    for (const inst of instructors) {
        const now = new Date();
        await prisma.user.create({
            data: {
                id: inst.id,
                name: inst.name,
                email: inst.email,
                emailVerified: true,
                createdAt: now,
                updatedAt: now,
            },
        });
        await prisma.userProfile.create({
            data: {
                userId: inst.id,
                role: 'INSTRUCTOR',
                background: inst.bio,
                goals: [],
                onboarded: true,
            },
        });
    }
    console.log(`✅ ${instructors.length} instructors created`);

    // ─── Courses ─────────────────────────────────────────────────────────────
    interface CourseDef {
        id: string; title: string; slug: string; description: string;
        type: 'BOOTCAMP' | 'RECORDED_COURSE' | 'SELF_PACED';
        price: number; duration: string; language: string;
        instructorId: string; tags: string[];
    }

    const courses: CourseDef[] = [
        {
            id: 'course-ai-bootcamp', title: 'AI Bootcamp', slug: 'ai-bootcamp',
            description: 'Master Artificial Intelligence from fundamentals to advanced topics. Covers machine learning, deep learning, NLP, computer vision, and deployment. Build real-world AI applications.',
            type: 'BOOTCAMP', price: 75000, duration: '16 weeks', language: 'en',
            instructorId: 'inst-1', tags: ['AI', 'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision'],
        },
        {
            id: 'course-data-analytics', title: 'Data Analytics', slug: 'data-analytics',
            description: 'Become a data-driven decision maker. Learn data collection, cleaning, analysis, visualization, and storytelling using industry-standard tools.',
            type: 'BOOTCAMP', price: 50000, duration: '12 weeks', language: 'en',
            instructorId: 'inst-2', tags: ['Data', 'Analytics', 'SQL', 'Visualization'],
        },
        {
            id: 'course-agentic-ai', title: 'Agentic AI', slug: 'agentic-ai',
            description: 'Explore the cutting-edge field of Agentic AI. Design and build autonomous AI agents that perceive, reason, and act in complex environments.',
            type: 'BOOTCAMP', price: 50000, duration: '12 weeks', language: 'en',
            instructorId: 'inst-3', tags: ['AI', 'Agents', 'Autonomous', 'Reasoning'],
        },
        {
            id: 'course-automation', title: 'Automation', slug: 'automation',
            description: 'Automate workflows, processes, and repetitive tasks. Learn RPA, scripting, workflow automation, and integration techniques.',
            type: 'BOOTCAMP', price: 30000, duration: '8 weeks', language: 'en',
            instructorId: 'inst-4', tags: ['Automation', 'RPA', 'Scripting', 'Workflow'],
        },
        {
            id: 'course-excel', title: 'Excel', slug: 'excel',
            description: 'From basics to advanced: master Microsoft Excel for data analysis, financial modeling, dashboards, and automation with VBA.',
            type: 'RECORDED_COURSE', price: 5000, duration: '4 weeks', language: 'en',
            instructorId: 'inst-5', tags: ['Excel', 'Spreadsheets', 'Data Analysis', 'VBA'],
        },
        {
            id: 'course-python', title: 'Python', slug: 'python',
            description: 'Learn Python programming from scratch. Covers fundamentals, data structures, OOP, file handling, and real-world projects.',
            type: 'RECORDED_COURSE', price: 5000, duration: '6 weeks', language: 'en',
            instructorId: 'inst-6', tags: ['Python', 'Programming', 'Beginners'],
        },
    ];

    for (const c of courses) {
        await prisma.course.create({
            data: { ...c, status: 'PUBLISHED', thumbnailUrl: null },
        });
    }
    console.log(`✅ ${courses.length} courses created`);

    // ─── Modules ──────────────────────────────────────────────────────────────
    interface ModuleDef {
        id: string; title: string; description: string;
        courseId: string; order: number; estimatedMinutes: number;
    }

    const modules: ModuleDef[] = [
        // AI Bootcamp (9 modules)
        { id: 'mod-ai-1', courseId: 'course-ai-bootcamp', title: 'Introduction to AI & ML', description: 'Overview of artificial intelligence, machine learning types, and the AI development lifecycle.', order: 1, estimatedMinutes: 180 },
        { id: 'mod-ai-2', courseId: 'course-ai-bootcamp', title: 'Python for AI & Data Science', description: 'Python programming essentials for AI: NumPy, Pandas, Matplotlib, and scientific computing.', order: 2, estimatedMinutes: 240 },
        { id: 'mod-ai-3', courseId: 'course-ai-bootcamp', title: 'Mathematics for Machine Learning', description: 'Linear algebra, calculus, probability, and statistics fundamentals for ML.', order: 3, estimatedMinutes: 300 },
        { id: 'mod-ai-4', courseId: 'course-ai-bootcamp', title: 'Supervised Learning', description: 'Regression, classification, decision trees, random forests, SVM, and ensemble methods.', order: 4, estimatedMinutes: 360 },
        { id: 'mod-ai-5', courseId: 'course-ai-bootcamp', title: 'Unsupervised Learning', description: 'Clustering, dimensionality reduction, PCA, t-SNE, and anomaly detection.', order: 5, estimatedMinutes: 240 },
        { id: 'mod-ai-6', courseId: 'course-ai-bootcamp', title: 'Deep Learning & Neural Networks', description: 'ANN, CNN, RNN, LSTM, transformers, and frameworks like TensorFlow and PyTorch.', order: 6, estimatedMinutes: 360 },
        { id: 'mod-ai-7', courseId: 'course-ai-bootcamp', title: 'Natural Language Processing', description: 'Text preprocessing, embeddings, sequence models, attention, and LLMs.', order: 7, estimatedMinutes: 300 },
        { id: 'mod-ai-8', courseId: 'course-ai-bootcamp', title: 'Computer Vision', description: 'Image processing, object detection, segmentation, and generative models.', order: 8, estimatedMinutes: 240 },
        { id: 'mod-ai-9', courseId: 'course-ai-bootcamp', title: 'MLOps & Deployment', description: 'Model deployment, APIs, monitoring, CI/CD for ML, and cloud platforms.', order: 9, estimatedMinutes: 180 },

        // Data Analytics (6 modules)
        { id: 'mod-da-1', courseId: 'course-data-analytics', title: 'Foundations of Data Analytics', description: 'Data lifecycle, types of analytics, and analytical thinking.', order: 1, estimatedMinutes: 120 },
        { id: 'mod-da-2', courseId: 'course-data-analytics', title: 'SQL for Data Analysis', description: 'Advanced SQL queries, joins, subqueries, window functions, and query optimization.', order: 2, estimatedMinutes: 240 },
        { id: 'mod-da-3', courseId: 'course-data-analytics', title: 'Data Cleaning & Preparation', description: 'Handling missing data, outliers, data transformation, and feature engineering.', order: 3, estimatedMinutes: 180 },
        { id: 'mod-da-4', courseId: 'course-data-analytics', title: 'Exploratory Data Analysis', description: 'Statistical summaries, distributions, correlations, and hypothesis testing.', order: 4, estimatedMinutes: 180 },
        { id: 'mod-da-5', courseId: 'course-data-analytics', title: 'Data Visualization & Storytelling', description: 'Creating compelling visuals with tools like Tableau, Power BI, and Python.', order: 5, estimatedMinutes: 240 },
        { id: 'mod-da-6', courseId: 'course-data-analytics', title: 'Capstone Project', description: 'End-to-end analytics project from raw data to actionable insights.', order: 6, estimatedMinutes: 360 },

        // Agentic AI (6 modules)
        { id: 'mod-aai-1', courseId: 'course-agentic-ai', title: 'Foundations of Agentic AI', description: 'Core concepts: agents, environments, perception, and action.', order: 1, estimatedMinutes: 180 },
        { id: 'mod-aai-2', courseId: 'course-agentic-ai', title: 'Reasoning & Planning', description: 'Symbolic reasoning, planning algorithms, and decision-making frameworks.', order: 2, estimatedMinutes: 240 },
        { id: 'mod-aai-3', courseId: 'course-agentic-ai', title: 'Multi-Agent Systems', description: 'Coordination, communication, and collaboration between AI agents.', order: 3, estimatedMinutes: 240 },
        { id: 'mod-aai-4', courseId: 'course-agentic-ai', title: 'Tool Use & APIs', description: 'Equipping agents with tools, function calling, and API integration.', order: 4, estimatedMinutes: 200 },
        { id: 'mod-aai-5', courseId: 'course-agentic-ai', title: 'Memory & State Management', description: 'Short-term and long-term memory, state persistence, and context management.', order: 5, estimatedMinutes: 180 },
        { id: 'mod-aai-6', courseId: 'course-agentic-ai', title: 'Building Production Agents', description: 'Deploying, monitoring, and scaling autonomous agents in production.', order: 6, estimatedMinutes: 300 },

        // Automation (5 modules)
        { id: 'mod-auto-1', courseId: 'course-automation', title: 'Introduction to Automation', description: 'Automation concepts, benefits, and identifying automation opportunities.', order: 1, estimatedMinutes: 120 },
        { id: 'mod-auto-2', courseId: 'course-automation', title: 'Scripting for Automation', description: 'Python and shell scripting for automating repetitive tasks.', order: 2, estimatedMinutes: 240 },
        { id: 'mod-auto-3', courseId: 'course-automation', title: 'RPA with UiPath', description: 'Robotic Process Automation using UiPath: bots, orchestrators, and workflows.', order: 3, estimatedMinutes: 240 },
        { id: 'mod-auto-4', courseId: 'course-automation', title: 'Workflow Automation', description: 'Automating business workflows with tools like Zapier, n8n, and custom pipelines.', order: 4, estimatedMinutes: 180 },
        { id: 'mod-auto-5', courseId: 'course-automation', title: 'Automation Capstone', description: 'Build a complete automation solution for a real-world scenario.', order: 5, estimatedMinutes: 300 },

        // Excel (4 modules)
        { id: 'mod-excel-1', courseId: 'course-excel', title: 'Excel Fundamentals', description: 'Interface, basic formulas, cell references, and spreadsheet best practices.', order: 1, estimatedMinutes: 120 },
        { id: 'mod-excel-2', courseId: 'course-excel', title: 'Functions & Formulas', description: 'Lookup functions, logical functions, text functions, and array formulas.', order: 2, estimatedMinutes: 180 },
        { id: 'mod-excel-3', courseId: 'course-excel', title: 'Data Analysis with Excel', description: 'PivotTables, charts, what-if analysis, and solver.', order: 3, estimatedMinutes: 180 },
        { id: 'mod-excel-4', courseId: 'course-excel', title: 'VBA & Macros', description: 'Automating Excel with VBA: macros, user forms, and custom functions.', order: 4, estimatedMinutes: 240 },

        // Python (5 modules)
        { id: 'mod-py-1', courseId: 'course-python', title: 'Getting Started with Python', description: 'Installation, IDE setup, variables, data types, and basic I/O.', order: 1, estimatedMinutes: 120 },
        { id: 'mod-py-2', courseId: 'course-python', title: 'Control Flow & Functions', description: 'Conditionals, loops, functions, scope, and lambda expressions.', order: 2, estimatedMinutes: 180 },
        { id: 'mod-py-3', courseId: 'course-python', title: 'Data Structures', description: 'Lists, tuples, dictionaries, sets, comprehensions, and generators.', order: 3, estimatedMinutes: 180 },
        { id: 'mod-py-4', courseId: 'course-python', title: 'Object-Oriented Programming', description: 'Classes, inheritance, polymorphism, magic methods, and decorators.', order: 4, estimatedMinutes: 240 },
        { id: 'mod-py-5', courseId: 'course-python', title: 'File Handling & Modules', description: 'File I/O, context managers, packages, and standard library overview.', order: 5, estimatedMinutes: 180 },
    ];

    for (const m of modules) {
        await prisma.module.create({ data: m });
    }
    console.log(`✅ ${modules.length} modules created`);

    // ─── Lessons ──────────────────────────────────────────────────────────────
    interface LessonDef {
        id: string; title: string; moduleId: string;
        contentType: 'VIDEO' | 'TEXT' | 'INTERACTIVE' | 'QUIZ';
        duration: number; order: number;
    }

    function generateLessons(moduleId: string, baseId: string, titles: string[], contentType: LessonDef['contentType'] = 'VIDEO'): LessonDef[] {
        return titles.map((title, i) => ({
            id: `${baseId}-${i + 1}`,
            title,
            moduleId,
            contentType: i === titles.length - 1 ? 'QUIZ' : contentType,
            duration: Math.floor(Math.random() * 20 + 10),
            order: i + 1,
        }));
    }

    const allLessons: LessonDef[] = [
        // AI Bootcamp Module 1
        ...generateLessons('mod-ai-1', 'less-ai-1', [
            'What is Artificial Intelligence?', 'History & Evolution of AI',
            'Types of Machine Learning', 'The AI Development Lifecycle',
            'AI Ethics & Responsible AI', 'Module 1 Quiz',
        ]),
        // Module 2
        ...generateLessons('mod-ai-2', 'less-ai-2', [
            'Python Setup & Environment', 'NumPy Fundamentals',
            'Data Manipulation with Pandas', 'Data Visualization with Matplotlib',
            'Scientific Computing with SciPy', 'Module 2 Quiz',
        ]),
        // Module 3
        ...generateLessons('mod-ai-3', 'less-ai-3', [
            'Linear Algebra for ML', 'Calculus Essentials',
            'Probability Theory', 'Statistical Inference',
            'Information Theory Basics', 'Module 3 Quiz',
        ]),
        // Module 4
        ...generateLessons('mod-ai-4', 'less-ai-4', [
            'Linear Regression', 'Logistic Regression',
            'Decision Trees & Random Forests', 'Support Vector Machines',
            'Ensemble Methods', 'Module 4 Quiz',
        ]),
        // Module 5
        ...generateLessons('mod-ai-5', 'less-ai-5', [
            'K-Means Clustering', 'Hierarchical Clustering',
            'Principal Component Analysis', 't-SNE Visualization',
            'Anomaly Detection Techniques', 'Module 5 Quiz',
        ]),
        // Module 6
        ...generateLessons('mod-ai-6', 'less-ai-6', [
            'Neural Network Fundamentals', 'Convolutional Neural Networks',
            'Recurrent Neural Networks', 'Transformers & Attention',
            'TensorFlow & PyTorch', 'Module 6 Quiz',
        ]),
        // Module 7
        ...generateLessons('mod-ai-7', 'less-ai-7', [
            'Text Preprocessing', 'Word Embeddings',
            'Sequence Models', 'Attention Mechanisms',
            'Large Language Models', 'Module 7 Quiz',
        ]),
        // Module 8
        ...generateLessons('mod-ai-8', 'less-ai-8', [
            'Image Processing Basics', 'Object Detection',
            'Image Segmentation', 'Generative Adversarial Networks',
            'Vision Transformers', 'Module 8 Quiz',
        ]),
        // Module 9
        ...generateLessons('mod-ai-9', 'less-ai-9', [
            'Model Export & Serialization', 'Building ML APIs',
            'Docker for ML', 'CI/CD for ML Pipelines',
            'Cloud Deployment (AWS/GCP/Azure)', 'Module 9 Quiz',
        ]),

        // Data Analytics Module 1
        ...generateLessons('mod-da-1', 'less-da-1', [
            'What is Data Analytics?', 'Types of Analytics: Descriptive, Diagnostic, Predictive, Prescriptive',
            'The Data Analytics Lifecycle', 'Analytical Thinking & Problem Solving',
            'Tools of the Trade', 'Module 1 Quiz',
        ]),
        // Module 2
        ...generateLessons('mod-da-2', 'less-da-2', [
            'SQL Basics: SELECT, WHERE, FROM', 'Joins: INNER, LEFT, RIGHT, FULL',
            'Subqueries & CTEs', 'Window Functions',
            'Query Optimization', 'Module 2 Quiz',
        ]),
        // Module 3
        ...generateLessons('mod-da-3', 'less-da-3', [
            'Identifying Data Quality Issues', 'Handling Missing Values',
            'Outlier Detection & Treatment', 'Data Transformation Techniques',
            'Feature Engineering Basics', 'Module 3 Quiz',
        ]),
        // Module 4
        ...generateLessons('mod-da-4', 'less-da-4', [
            'Descriptive Statistics', 'Data Distributions',
            'Correlation Analysis', 'Hypothesis Testing',
            'Statistical Significance', 'Module 4 Quiz',
        ]),
        // Module 5
        ...generateLessons('mod-da-5', 'less-da-5', [
            'Principles of Data Visualization', 'Chart Types & When to Use Them',
            'Dashboard Design with Tableau', 'Interactive Visualizations with Power BI',
            'Storytelling with Data', 'Module 5 Quiz',
        ]),
        // Module 6
        ...generateLessons('mod-da-6', 'less-da-6', [
            'Project Scoping & Requirements', 'Data Collection & Preparation',
            'Analysis & Insights Generation', 'Visualization & Presentation',
            'Final Project Submission', 'Module 6 Quiz',
        ]),

        // Agentic AI Module 1
        ...generateLessons('mod-aai-1', 'less-aai-1', [
            'What are AI Agents?', 'Agent Architectures',
            'Environments & Perception', 'Action & Feedback Loops',
            'Types of AI Agents', 'Module 1 Quiz',
        ]),
        // Module 2
        ...generateLessons('mod-aai-2', 'less-aai-2', [
            'Symbolic Reasoning', 'Planning Algorithms',
            'Decision Trees & MDPs', 'Reinforcement Learning for Planning',
            'Probabilistic Reasoning', 'Module 2 Quiz',
        ]),
        // Module 3
        ...generateLessons('mod-aai-3', 'less-aai-3', [
            'Multi-Agent Coordination', 'Communication Protocols',
            'Negotiation & Collaboration', 'Distributed Problem Solving',
            'Swarm Intelligence', 'Module 3 Quiz',
        ]),
        // Module 4
        ...generateLessons('mod-aai-4', 'less-aai-4', [
            'Tool-Using Agents', 'Function Calling with LLMs',
            'API Integration Patterns', 'Building Custom Tools',
            'Tool Selection & Orchestration', 'Module 4 Quiz',
        ]),
        // Module 5
        ...generateLessons('mod-aai-5', 'less-aai-5', [
            'Memory Types: Short-term & Long-term', 'Vector Databases for Agent Memory',
            'State Management Patterns', 'Context Window Management',
            'Persistent Agent State', 'Module 5 Quiz',
        ]),
        // Module 6
        ...generateLessons('mod-aai-6', 'less-aai-6', [
            'Agent Deployment Strategies', 'Monitoring & Observability',
            'Error Handling & Recovery', 'Scaling Multi-Agent Systems',
            'Production Case Studies', 'Module 6 Quiz',
        ]),

        // Automation Module 1
        ...generateLessons('mod-auto-1', 'less-auto-1', [
            'What is Automation?', 'Identifying Automation Opportunities',
            'ROI of Automation', 'Automation Tools Landscape',
            'Getting Started with Automation', 'Module 1 Quiz',
        ]),
        // Module 2
        ...generateLessons('mod-auto-2', 'less-auto-2', [
            'Python for Automation', 'File & Directory Automation',
            'Web Scraping Basics', 'API Automation',
            'Scheduling Scripts', 'Module 2 Quiz',
        ]),
        // Module 3
        ...generateLessons('mod-auto-3', 'less-auto-3', [
            'Introduction to UiPath', 'Building Your First Bot',
            'UI Automation & Selectors', 'Orchestrator Management',
            'Advanced RPA Patterns', 'Module 3 Quiz',
        ]),
        // Module 4
        ...generateLessons('mod-auto-4', 'less-auto-4', [
            'Introduction to Workflow Automation', 'Building Workflows with n8n',
            'Zapier for Business Automation', 'Custom Workflow Pipelines',
            'Workflow Monitoring & Alerts', 'Module 4 Quiz',
        ]),
        // Module 5
        ...generateLessons('mod-auto-5', 'less-auto-5', [
            'Project Planning & Design', 'Implementation & Testing',
            'Deployment & Monitoring', 'Documentation & Handover',
            'Final Presentation', 'Module 5 Quiz',
        ]),

        // Excel Module 1
        ...generateLessons('mod-excel-1', 'less-excel-1', [
            'Excel Interface & Navigation', 'Basic Formulas & Functions',
            'Cell References: Relative vs Absolute', 'Working with Ranges',
            'Best Practices', 'Module 1 Quiz',
        ]),
        // Module 2
        ...generateLessons('mod-excel-2', 'less-excel-2', [
            'VLOOKUP, INDEX, MATCH', 'IF, AND, OR, NOT Functions',
            'Text Functions: LEFT, RIGHT, MID, CONCAT', 'Array Formulas',
            'Nested Functions', 'Module 2 Quiz',
        ]),
        // Module 3
        ...generateLessons('mod-excel-3', 'less-excel-3', [
            'Creating PivotTables', 'PivotTable Analysis',
            'Charts & Sparklines', 'What-If Analysis',
            'Solver & Goal Seek', 'Module 3 Quiz',
        ]),
        // Module 4
        ...generateLessons('mod-excel-4', 'less-excel-4', [
            'Introduction to VBA', 'Writing Macros',
            'User Forms & Controls', 'Custom Functions',
            'Error Handling in VBA', 'Module 4 Quiz',
        ]),

        // Python Module 1
        ...generateLessons('mod-py-1', 'less-py-1', [
            'Installing Python & VS Code', 'Your First Python Program',
            'Variables & Data Types', 'Basic Input/Output',
            'Comments & Best Practices', 'Module 1 Quiz',
        ]),
        // Module 2
        ...generateLessons('mod-py-2', 'less-py-2', [
            'If/Else Statements', 'For & While Loops',
            'Defining Functions', 'Function Arguments & Return Values',
            'Lambda Functions', 'Module 2 Quiz',
        ]),
        // Module 3
        ...generateLessons('mod-py-3', 'less-py-3', [
            'Lists & List Operations', 'Tuples & Sets',
            'Dictionaries', 'List Comprehensions',
            'Generators', 'Module 3 Quiz',
        ]),
        // Module 4
        ...generateLessons('mod-py-4', 'less-py-4', [
            'Classes & Objects', 'Inheritance & Polymorphism',
            'Magic Methods', 'Properties & Decorators',
            'Abstract Classes', 'Module 4 Quiz',
        ]),
        // Module 5
        ...generateLessons('mod-py-5', 'less-py-5', [
            'Reading & Writing Files', 'Context Managers',
            'Creating Modules & Packages', 'Standard Library Overview',
            'Virtual Environments', 'Module 5 Quiz',
        ]),
    ];

    for (const lesson of allLessons) {
        await prisma.lesson.create({
            data: {
                ...lesson,
                content: `Content for ${lesson.title} — Detailed educational material covering key concepts, examples, and exercises.`,
                contentUrl: null,
            },
        });

        if (lesson.id === 'less-ai-6-2') {
             await prisma.lessonChunk.create({
                 data: { lessonId: lesson.id, chunkIndex: 0, difficultyTier: 'BEGINNER', content: "## Beginner: Convolutional Neural Networks\n\nImagine you are looking at a picture through a small magnifying glass. You scan it section by section. A CNN does the same thing! It uses 'filters' to look at small parts of an image to find patterns like edges or colors. \n\n### Step-by-Step\n1. **Input**: An image\n2. **Convolution**: Scanning the image with filters to detect features.\n3. **Pooling**: Shrinking the image to save space while keeping important features.\n4. **Fully Connected Layer**: Making the final decision (e.g., 'This is a cat')." }
             });
             await prisma.lessonChunk.create({
                 data: { lessonId: lesson.id, chunkIndex: 0, difficultyTier: 'INTERMEDIATE', content: "## Intermediate: Convolutional Neural Networks\n\nCNNs are specialized neural networks for processing structured grid data such as images. The core building block is the convolutional layer, which applies mathematical convolution operations.\n\n### Key Layers\n- **Conv Layer**: Applies a set of learnable kernels to extract feature maps.\n- **ReLU**: Introduces non-linearity.\n- **Pooling**: Performs down-sampling to reduce spatial dimensions.\n- **Dense Layer**: Maps the extracted features to class scores." }
             });
             await prisma.lessonChunk.create({
                 data: { lessonId: lesson.id, chunkIndex: 0, difficultyTier: 'ADVANCED', content: "## Advanced: Convolutional Neural Networks\n\nCNNs leverage spatial hierarchies and translation invariance. The convolution operation $S(i, j) = (I * K)(i, j)$ computes the dot product between the kernel and the input field.\n\n### Modern Architectures\n- **ResNet**: Introduces skip connections to solve the vanishing gradient problem, enabling ultra-deep networks. [Read the ResNet Paper (He et al., 2015)](https://arxiv.org/abs/1512.03385)\n- **AlexNet**: Pioneered deep CNNs with ReLU and Dropout on GPUs. [Read the AlexNet Paper (Krizhevsky et al., 2012)](https://papers.nips.cc/paper/4824-imagenet-classification-with-deep-convolutional-neural-networks.pdf)\n\n### Challenge\nImplement a custom ResBlock in PyTorch and visualize its activation maps." }
             });
        } else {
             await prisma.lessonChunk.create({
                 data: { lessonId: lesson.id, chunkIndex: 0, difficultyTier: 'INTERMEDIATE', content: `Standard chunk content for ${lesson.title}.` }
             });
        }
    }
    console.log(`✅ ${allLessons.length} lessons created`);

    // ─── Demo Student & Concept Mastery ───────────────────────────────────────
    const demoStudentId = 'student-demo';
    const now2 = new Date();
    await prisma.user.create({
        data: {
            id: demoStudentId,
            name: 'Demo Student',
            email: 'student@atomcamp.com',
            emailVerified: true,
            createdAt: now2,
            updatedAt: now2,
        },
    });
    await prisma.userProfile.create({
        data: {
            userId: demoStudentId,
            role: 'STUDENT',
            background: 'Demo student for testing',
            goals: [],
            onboarded: true,
            xp: 1500,
        },
    });
    await prisma.enrollment.create({
        data: {
            userId: demoStudentId,
            courseId: 'course-ai-bootcamp',
            status: 'ACTIVE',
        }
    });

    const cnnConcept = await prisma.concept.create({
        data: {
            courseId: 'course-ai-bootcamp',
            moduleId: 'mod-ai-6',
            name: 'Convolutional Neural Networks',
            slug: 'cnns',
            category: 'core'
        }
    });

    await prisma.studentConceptMastery.create({
        data: {
            userId: demoStudentId,
            conceptId: cnnConcept.id,
            mastery: 0.85, // Set to High mastery for the demo by default
            attempts: 5,
            correct: 4
        }
    });
    console.log(`✅ Demo student and concept mastery created`);

    console.log('\n🎉 Seed complete!');
    console.log(`📊 Summary: ${courses.length} courses, ${modules.length} modules, ${allLessons.length} lessons\n`);
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
