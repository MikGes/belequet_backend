import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Beleqet database...");

  // ── Job Categories ─────────────────────────────────────────────────────────
  const rawJobCategories = [
    "Accounting And Finance",
    "Advisory And Consultancy",
    "Aeronautics And Aerospace",
    "Agriculture",
    "Architecture And Urban Planning",
    "Beauty And Grooming",
    "Broker And Case Closer",
    "Business And Commerce",
    "Chemical And Biomedical Engineering",
    "Clothing And Textile",
    "Construction And Civil Engineering",
    "Creative Art And Design",
    "Customer Service And Care",
    "Data Mining And Analytics",
    "Documentation And Writing Services",
    "Entertainment",
    "Environmental And Energy Engineering",
    "Event Management And Organization",
    "Fashion Design",
    "Food And Drink Preparation Or Service",
    "Gardening And Landscaping",
    "Health Care",
    "Horticulture",
    "Hospitality And Tourism",
    "Human Resource And Talent Management",
    "Information Technology",
    "Installation And Maintenance Technician",
    "Janitorial And Other Office Services",
    "Labor Work And Masonry",
    "Law",
    "Livestock And Animal Husbandry",
    "Logistic And Supply Chain",
    "Manufacturing And Production",
    "Marketing And Advertisement",
    "Mechanical And Electrical Engineering",
    "Media And Communication",
    "Multimedia Content Production",
    "Pharmaceutical",
    "Project Management And Administration",
    "Psychiatry, Psychology And Social Work",
    "Purchasing And Procurement",
    "Research And Data Analytics",
    "Sales And Promotion",
    "Secretarial And Office Management",
    "Security And Safety",
    "Shop And Office Attendant",
    "Software Design And Development",
    "Teaching And Tutor",
    "Training And Consultancy",
    "Training And Mentorship",
    "Translation And Transcription",
    "Transportation",
    "Transportation And Delivery",
    "Veterinary",
    "Woodwork And Carpentry",
  ];

  const categories = await Promise.all(
    rawJobCategories.map((cat) => {
      const slug = cat
        .toLowerCase()
        .replace(/[, ]+/g, "-")
        .replace(/-+$/g, "");

      return prisma.jobCategory.upsert({
        where: { slug },
        update: {},
        create: {
          slug,
          label: cat,
          icon: "briefcase",
        },
      });
    })
  );

  console.log("✅ Job categories created");

  // ── Freelance Categories ───────────────────────────────────────────────────
  await Promise.all([
    prisma.freelanceCategory.upsert({
      where: { slug: "graphic-design" },
      update: {},
      create: {
        slug: "graphic-design",
        label: "Graphic Design",
        icon: "palette",
      },
    }),
    prisma.freelanceCategory.upsert({
      where: { slug: "web-development" },
      update: {},
      create: {
        slug: "web-development",
        label: "Web Development",
        icon: "code-2",
      },
    }),
    prisma.freelanceCategory.upsert({
      where: { slug: "digital-marketing" },
      update: {},
      create: {
        slug: "digital-marketing",
        label: "Digital Marketing",
        icon: "megaphone",
      },
    }),
    prisma.freelanceCategory.upsert({
      where: { slug: "video-animation" },
      update: {},
      create: {
        slug: "video-animation",
        label: "Video & Animation",
        icon: "clapperboard",
      },
    }),
    prisma.freelanceCategory.upsert({
      where: { slug: "writing" },
      update: {},
      create: {
        slug: "writing",
        label: "Writing & Translation",
        icon: "pen-line",
      },
    }),
  ]);

  console.log("✅ Freelance categories created");

  // ── COMPANY (needed for Job FK) ───────────────────────────────────────────
  const user = await prisma.user.upsert({
    where: { email: "employer@beleqet.com" },
    update: {},
    create: {
      email: "employer@beleqet.com",
      firstName: "Beleqet",
      lastName: "Employer",
      passwordHash: await bcrypt.hash("password123", 12),
      role: "EMPLOYER",
    },
  });

  const company = await prisma.company.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      name: "Beleqet Tech Solutions",
      description: "Leading tech company hiring top talent in Ethiopia",
      location: "Addis Ababa",
      website: "https://beleqet.com",
    },
  });

  console.log("✅ Company created");

  // ── GET CATEGORY FOR JOB ──────────────────────────────────────────────────
  const jobCategory = await prisma.jobCategory.findFirst({
    where: { slug: "software-design-and-development" },
  });

  if (!jobCategory) throw new Error("Category not found");

  // ── SAMPLE JOB ─────────────────────────────────────────────────────────────
  await prisma.job.create({
    data: {
      title: "Senior Full Stack Developer",
      description:
        "We are looking for a Senior Full Stack Developer with experience in React, Node.js, and NestJS to join our growing team.",
      requirements:
        "3+ years experience in web development, strong JavaScript/TypeScript skills",
      location: "Addis Ababa, Ethiopia",
      type: "FULL_TIME",
      categoryId: jobCategory.id,

      salaryMin: 15000,
      salaryMax: 40000,
      currency: "ETB",

      status: "PUBLISHED",
      featured: true,

      companyId: company.id,

      applyEmail: "jobs@beleqet.com",
      applyType: "EMAIL",
      contactPhone: "+251900000000",

      experienceLevel: "SENIOR",
      qualification: "Bachelor's Degree in Computer Science or related field",
      salaryType: "MONTHLY",

      tags: ["React", "Node.js", "NestJS", "TypeScript"],

      urgent: true,
      vacancies: 2,
      yearsOfExperience: "3+",

      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days
      expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45),
    },
  });

  console.log("🚀 Sample job created");

  console.log("\n🎉 Database seeded successfully!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());