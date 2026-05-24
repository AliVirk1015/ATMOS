"use client"

import { motion } from "motion/react"
import { Quotes } from "@phosphor-icons/react"

const gradients = [
    "from-violet-600 to-purple-400",
    "from-emerald-600 to-teal-400",
    "from-blue-600 to-cyan-400",
    "from-amber-600 to-orange-400",
]

const teamGradients = [
    "from-rose-500 to-pink-400",
    "from-sky-500 to-indigo-400",
    "from-teal-500 to-green-400",
    "from-purple-500 to-fuchsia-400",
    "from-orange-500 to-red-400",
    "from-cyan-500 to-blue-400",
    "from-emerald-500 to-lime-400",
    "from-violet-500 to-purple-400",
]

const leadership = [
    { name: "Dr Naveed Iftikhar", role: "Co-founder", gradient: gradients[0] },
    { name: "Fizza Amjad", role: "Co-founder & CEO", gradient: gradients[1] },
    { name: "Fareeha Amjad", role: "CTO atomcamp Arabia", gradient: gradients[2] },
    { name: "Berjees Shaikh", role: "CTO atomcamp", gradient: gradients[3] },
]

const team = [
    { name: "Ramsha Naseem", role: "Project Manager Associate" },
    { name: "Rahat Ali", role: "Office Manager" },
    { name: "Iqra Jannat", role: "Director Learning" },
    { name: "Nida Mahmood", role: "Director (UK Office)" },
    { name: "Sarmad Bilal", role: "Senior Software Engineer" },
    { name: "Nazia Cheema", role: "Director Admissions" },
    { name: "Rida Mughees", role: "Director Marketing" },
    { name: "Manahil Kashif", role: "Program Manager" },
]

const testimonials = [
    {
        quote: "After completing data science bootcamp, I joined Invest2Innovate as a Product and Research Analyst. One of my early projects included working on sentiment analysis, which strengthened my practical skills in data science.",
        name: "Farwa Zahid",
        role: "Data Science Trainee",
        gradient: gradients[0],
    },
    {
        quote: "The invaluable skills I acquired from the bootcamp gave me a competitive edge during job searches and interviews. I got a job as a Marketing Strategist in a UK-based company.",
        name: "Mehroz Masood",
        role: "Data Science Trainee",
        gradient: gradients[2],
    },
    {
        quote: "atomcamp supported my transition from Finance to Data Analytics, providing essential coding skills and industry expertise. I gained practical experience through portfolio projects that mirrored real-world challenges.",
        name: "Khansa Abdul Ghafoor",
        role: "Data Science Trainee",
        gradient: gradients[3],
    },
    {
        quote: "Coming from an engineering role in the Pakistan Navy, I found the transition to data overwhelming until I joined atomcamp's Data Analyst Bootcamp. Today, I'm proud to be working as a Data Analyst at PTCL.",
        name: "Hashim Naeem",
        role: "Data Analyst Trainee",
        gradient: gradients[1],
    },
]

function GradientAvatar({
    name,
    gradient,
    size = "md",
}: {
    name: string
    gradient: string
    size?: "sm" | "md" | "lg"
}) {
    const initials = name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
    const sizeClasses = {
        sm: "h-12 w-12 text-sm",
        md: "h-20 w-20 text-lg",
        lg: "h-28 w-28 text-2xl",
    }
    return (
        <div
            className={`rounded-full bg-gradient-to-br ${gradient} ${sizeClasses[size]} flex items-center justify-center font-semibold text-white shadow-lg`}
        >
            {initials}
        </div>
    )
}

export default function AboutPage() {
    return (
        <main>
            {/* Hero */}
            <section className="relative w-full overflow-hidden px-6 py-20 md:py-32">
                <div className="pointer-events-none absolute inset-0 opacity-[0.025]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
                        backgroundSize: "80px 80px",
                    }}
                />
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="mx-auto max-w-4xl text-center"
                >
                    <p className="mb-4 text-xs tracking-[0.2em] text-text-faint uppercase">
                        About Us
                    </p>
                    <h1 className="font-heading text-4xl font-light tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                        Shaping the Future of
                        <br />
                        <span className="text-text-ghost">AI Education</span>
                    </h1>
                    <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base md:text-lg">
                        atomcamp is an AI training and implementation company formed in 2021. We have trained over 6,000 youth
                        and professionals worldwide, with a focus on empowering more women in tech — our cohorts are 65% women.
                    </p>
                </motion.div>
            </section>

            {/* Stats */}
            <section className="w-full border-y border-light">
                <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-light md:grid-cols-4">
                    {[
                        { value: "6,000+", label: "Trained Worldwide" },
                        { value: "26", label: "Cohorts Delivered" },
                        { value: "65%", label: "Women in Cohorts" },
                        { value: "70%", label: "Graduation Rate" },
                    ].map((stat) => (
                        <div key={stat.label} className="flex flex-col items-center justify-center bg-surface-page px-6 py-12 md:py-16">
                            <span className="font-heading text-3xl font-semibold text-white sm:text-4xl">{stat.value}</span>
                            <span className="mt-1 text-xs tracking-widest text-text-muted uppercase">{stat.label}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Mission */}
            <section className="w-full px-6 py-20 md:py-28">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mx-auto max-w-3xl text-center"
                >
                    <p className="mb-4 text-xs tracking-[0.2em] text-emerald-400/80 uppercase">Our Mission</p>
                    <h2 className="font-heading text-2xl font-semibold tracking-tight text-white sm:text-3xl md:text-4xl">
                        A gateway to unlocking opportunities with
                        <br />
                        <span className="text-text-ghost">Artificial Intelligence &amp; Data Science.</span>
                    </h2>
                    <p className="mt-6 text-sm leading-relaxed text-text-muted sm:text-base">
                        By providing accessible education in data science and AI, we aspire to cultivate a community of lifelong
                        learners who not only embrace the digital age but also shape its trajectory. Through immersive learning
                        experiences, real-world projects, and personalized mentorship, atomcamp is building a global community
                        in data-driven excellence.
                    </p>
                </motion.div>
            </section>

            {/* Leadership */}
            <section className="w-full px-6 py-20 md:py-28 bg-surface-sidebar/50">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mx-auto max-w-5xl"
                >
                    <p className="mb-2 text-center text-xs tracking-[0.2em] text-text-faint uppercase">Leadership</p>
                    <h2 className="mb-16 text-center font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        Shaping the Future of AI
                    </h2>
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {leadership.map((person) => (
                            <div key={person.name} className="flex flex-col items-center text-center">
                                <GradientAvatar name={person.name} gradient={person.gradient} size="lg" />
                                <h3 className="mt-4 text-base font-semibold text-white">{person.name}</h3>
                                <p className="mt-1 text-xs text-text-muted">{person.role}</p>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* Testimonials */}
            <section className="w-full px-6 py-20 md:py-28">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mx-auto max-w-5xl"
                >
                    <p className="mb-2 text-center text-xs tracking-[0.2em] text-text-faint uppercase">Success Stories</p>
                    <h2 className="mb-16 text-center font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        Words are cool, but have you met our results?
                    </h2>
                    <div className="grid gap-6 md:grid-cols-2">
                        {testimonials.map((t) => (
                            <div
                                key={t.name}
                                className="rounded-xl border border-default bg-surface-card p-6 transition-all hover:border-hover"
                            >
                                <Quotes size={20} className="mb-3 text-emerald-400/40" weight="fill" />
                                <p className="text-sm leading-relaxed text-text-muted">&ldquo;{t.quote}&rdquo;</p>
                                <div className="mt-4 flex items-center gap-3">
                                    <GradientAvatar name={t.name} gradient={t.gradient} size="sm" />
                                    <div>
                                        <p className="text-sm font-medium text-white">{t.name}</p>
                                        <p className="text-xs text-text-muted">{t.role}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* Team */}
            <section className="w-full px-6 py-20 md:py-28 bg-surface-sidebar/50">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mx-auto max-w-5xl"
                >
                    <p className="mb-2 text-center text-xs tracking-[0.2em] text-text-faint uppercase">Our Team</p>
                    <h2 className="mb-4 text-center font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        Meet our incredible team
                    </h2>
                    <p className="mb-16 text-center text-sm text-text-muted">
                        A team of over 40 employees, with 75% being women.
                    </p>
                    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4">
                        {team.map((member, i) => (
                            <div key={member.name} className="flex flex-col items-center text-center">
                                <GradientAvatar
                                    name={member.name}
                                    gradient={teamGradients[i % teamGradients.length]}
                                    size="md"
                                />
                                <h3 className="mt-3 text-sm font-semibold text-white">{member.name}</h3>
                                <p className="mt-0.5 text-xs text-text-muted">{member.role}</p>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* Partners */}
            <section className="w-full px-6 py-20 md:py-28">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mx-auto max-w-5xl text-center"
                >
                    <p className="mb-2 text-xs tracking-[0.2em] text-text-faint uppercase">Our Partners</p>
                    <h2 className="mb-12 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        Educational &amp; Corporate Partners
                    </h2>
                    <div className="flex flex-wrap items-center justify-center gap-8">
                        {[
                            "LUMS", "NUST", "FAST", "ITU",
                            "KFUPM", "Microsoft", "Meta", "HEC Pakistan",
                        ].map((partner) => (
                            <div
                                key={partner}
                                className="flex h-16 w-32 items-center justify-center rounded-xl border border-default bg-surface-card px-4 text-sm font-medium tracking-wide text-text-muted"
                            >
                                {partner}
                            </div>
                        ))}
                    </div>
                    <p className="mt-12 text-xs leading-relaxed text-text-muted">
                        Partnered with Ministry of IT and Communication, Civil Service Academy, and leading universities worldwide.
                    </p>
                </motion.div>
            </section>

            {/* Global Reach */}
            <section className="w-full border-t border-light px-6 py-16">
                <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
                    <p className="text-xs tracking-[0.2em] text-text-faint uppercase">
                        Islamabad &middot; London &middot; Riyadh &middot; San Francisco
                    </p>
                    <p className="text-xs text-text-muted">
                        For admissions: +92-302-2278371
                    </p>
                </div>
            </section>
        </main>
    )
}
