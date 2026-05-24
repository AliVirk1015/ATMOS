import { PrismaClient } from "./generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
})
const prisma = new PrismaClient({ adapter })

async function fixSeed() {
    const emails = ["admin@atomcamp.com", "instructor@atomcamp.com", "student@atomcamp.com"]
    
    // 1. Delete existing users with bad password hashes
    console.log("Deleting old seeded users...")
    await prisma.user.deleteMany({
        where: { email: { in: emails } }
    })
    
    // 2. Sign up via running server so better-auth handles the password hashing
    const users = [
        { email: "admin@atomcamp.com", password: "admin123456", name: "Platform Admin", role: "ADMIN" },
        { email: "instructor@atomcamp.com", password: "instructor123", name: "Naveed Iftikhar", role: "INSTRUCTOR" },
        { email: "student@atomcamp.com", password: "student123", name: "Ali Abdullah", role: "STUDENT" },
    ]

    for (const u of users) {
        console.log(`Registering ${u.email} via better-auth...`)
        const res = await fetch("http://localhost:3000/api/auth/sign-up/email", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "Origin": "http://localhost:3000"
            },
            body: JSON.stringify({ email: u.email, password: u.password, name: u.name })
        })
        
        const data = await res.json()
        if (!res.ok) {
            console.error(`Failed to register ${u.email}:`, data)
            continue
        }

        const userId = data.user.id
        
        // 3. Create UserProfile for them
        await prisma.userProfile.create({
            data: {
                userId: userId,
                role: u.role as any,
                background: `${u.role} Background`,
                goals: [],
                onboarded: true
            }
        })
        console.log(`✅ Fixed ${u.role}: ${u.email}`)
    }
}

fixSeed().catch(console.error).finally(() => prisma.$disconnect())
