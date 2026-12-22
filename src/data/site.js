export const site = {
  logo: "AR",
  navLinks: [
    { label: "WORK", href: "#work" },
    { label: "MOTION", href: "#motion" },
    { label: "ABOUT", href: "#about" },
    { label: "SKILLS", href: "#skills" },
    { label: "CONTACT", href: "#contact" },
  ],
  resumeLink: {
    label: "RESUME",
    href: "/resume.pdf",
  },
  hero: {
    statusChip: "CHANDIGARH, INDIA // FREELANCE & ROLES",
    nameLines: ["ANKIT SINGH", "RAWAT"],
    roleLabel: "GRAPHIC DESIGNER",
    secondaryRoleLabel: "MERN STACK DEVELOPER",
    primaryCta: "VIEW WORK ↓",
    secondaryCta: "WATCH MOTION ↓",
    freelanceCta: "BOOK FREELANCE ↗",
    introLine:
      "Freelance posters, motion reels & brand visuals in Photoshop, After Effects & Premiere Pro — plus MERN web builds.",
  },
  portrait: {
    alt: "Ankit Singh Rawat illustrated designer portrait",
    heroCutout: {
      alt: "Ankit Singh Rawat illustrated eyes and orbiting moon portrait",
      head: {
        monoSrc: "/portrait/hero-head-mono.png",
        colorSrc: "/portrait/hero-head.png",
        width: 574,
        height: 511,
      },
      moon: {
        monoSrc: "/portrait/hero-moon-mono.png",
        colorSrc: "/portrait/hero-moon.png",
        width: 320,
        height: 320,
      },
    },
    aboutCutout: {
      alt: "Ankit Singh Rawat illustrated bust portrait with glowing full moon",
      caption: "CODESIGN",
      bust: {
        monoSrc: "/portrait/about-bust-mono.png",
        colorSrc: "/portrait/about-bust.png",
        width: 751,
        height: 777,
      },
      moon: {
        restSrc: "/portrait/about-moon-rest.png",
        hoverSrc: "/portrait/about-moon-hover.png",
        width: 540,
        height: 540,
      },
    },
    defaultId: "moon",
    variants: {
      moon: {
        id: "moon",
        shortLabel: "INK",
        label: "THE MOON // INK",
        src: "/portrait/moon-mono.webp",
        width: 900,
        height: 900,
      },
      creative: {
        id: "creative",
        shortLabel: "STUDIO",
        label: "THE CREATIVE MIND",
        src: "/portrait/creative-mind.webp",
        width: 900,
        height: 986,
      },
      dark: {
        id: "dark",
        shortLabel: "NIGHT",
        label: "DARK MOON",
        src: "/portrait/dark-moon.webp",
        width: 900,
        height: 900,
      },
    },
  },
  marqueeWords: ["POSTERS", "MOTION", "BRANDING", "SOCIAL"],
  workSection: {
    number: "01",
    title: "WORK",
    initialCount: 6,
    stepCount: 6,
  },
  motionSection: {
    number: "02",
    title: "MOTION",
    initialCount: 6,
    stepCount: 6,
  },
  about: {
    number: "03",
    title: "ABOUT",
    paragraph:
      "I'm a Chandigarh-based Freelance Graphic Designer & MERN Stack Developer taking on client commissions and team roles. From posters, packaging mockups, and social campaigns in Photoshop & Illustrator to reels in After Effects & Premiere Pro—plus custom React & MERN web apps.",
    toolsBox: ["PHOTOSHOP", "ILLUSTRATOR", "AFTER EFFECTS", "PREMIERE PRO"],
  },
  services: {
    eyebrow: "FREELANCE // AVAILABLE FOR PROJECTS",
    availability: "REMOTE & CHANDIGARH // FAST TURNAROUND",
    ctaLabel: "BOOK THIS ↗",
    items: [
      {
        code: "01",
        title: "POSTERS & AD CREATIVES",
        tools: "PHOTOSHOP • ILLUSTRATOR",
        topic: "POSTER / BRANDING",
        description:
          "Product ads, campaign key visuals, thumbnails & print-ready posters designed to stand out.",
      },
      {
        code: "02",
        title: "MOTION REELS & EDITS",
        tools: "AFTER EFFECTS • PREMIERE PRO",
        topic: "MOTION REEL",
        description:
          "UI animations, kinetic typography, promo edits & crisp short-form motion reels.",
      },
      {
        code: "03",
        title: "BRAND MOCKUPS & KITS",
        tools: "PHOTOSHOP • FIGMA • CANVA",
        topic: "POSTER / BRANDING",
        description:
          "Can & packaging mockups, social media templates & clean visual brand assets.",
      },
      {
        code: "04",
        title: "CUSTOM WEB & MERN APPS",
        tools: "REACT • NODE • MONGODB",
        topic: "MERN WEB APP",
        description:
          "Responsive portfolios, landing pages & full-stack portals with bold custom UI.",
      },
    ],
  },
  skills: {
    number: "04",
    title: "SKILLS",
    design: {
      title: "Design & Motion Tools",
      items: [
        "Adobe Photoshop",
        "Adobe Illustrator",
        "Adobe Express",
        "CorelDraw",
        "Canva",
        "Figma",
        "Adobe After Effects",
        "Adobe Premiere Pro",
      ],
      highlighted: ["Figma"],
    },
    dev: {
      title: "MERN & Web Stack",
      highlighted: ["React.js"],
      groups: [
        {
          label: "FRONTEND",
          items: ["HTML5", "CSS3", "JavaScript", "React.js", "Tailwind CSS"],
        },
        {
          label: "BACKEND & DB",
          items: ["Node.js", "Express.js", "REST APIs", "MongoDB", "Mongoose"],
        },
        {
          label: "TOOLS & AUTH",
          items: [
            "Git",
            "GitHub",
            "VS Code",
            "Postman",
            "Vercel",
            "Render",
            "Netlify",
            "JWT Authentication",
            "Responsive Web Design",
          ],
        },
      ],
    },
  },
  experience: {
    number: "05",
    title: "EXPERIENCE",
    items: [
      {
        title: "MERN Stack (Intern)",
        organization: "WhiteHat Coders, Mohali",
        duration: "1 month, 2026",
        highlight: true,
        bullets: [
          "Built full-stack applications with a team of 2 developers",
          "Followed Git workflows and participated in code reviews",
        ],
      },
      {
        title: "MERN Stack Training",
        organization: "Excellence Technology, Chandigarh",
        duration: "6 months, 2026",
        highlight: false,
        bullets: [
          "200+ hours covering React, Node.js, Express, MongoDB, and Mongoose",
          "Built 5+ projects including authentication systems and CRUD apps",
        ],
      },
      {
        title: "Data Entry Operator",
        organization: "Income Tax Department India, Chandigarh",
        duration: "Jan 2022 – Dec 2025",
        highlight: false,
        bullets: [
          "Operated the Income Tax Business Application (ITBA) portal, managing databases, logbooks, and Excel tracking sheets",
          "Processed high-volume daily records with strict accuracy, confidentiality, and rapid turnaround timelines",
        ],
      },
    ],
  },
  education: {
    number: "06",
    title: "EDUCATION",
    items: [
      {
        title: "Advance Diploma in Information Technology (Certificate)",
        subtitle: "",
        year: "2021",
      },
      {
        title: "B. Com",
        subtitle: "Punjab University, Chandigarh",
        year: "2019",
      },
      {
        title: "12th (Senior Secondary)",
        subtitle: "New Public School, Sector-18, Chandigarh",
        year: "2016",
      },
      {
        title: "10th (Matriculation)",
        subtitle: "G.M.Sen.Sec School, Sector-10A, Chandigarh",
        year: "2014",
      },
    ],
  },
  alsoBuilt: {
    number: "07",
    title: "ALSO BUILT",
    label: "FULL-STACK DEVELOPER // MERN STACK",
    projectTitle: "WhiteHat Coders - Education Management System",
    liveUrl: "https://whitehat-portal-frontend.vercel.app",
    ctaLabel: "OPEN LIVE ↗",
    stats: [
      { value: "100+", label: "Students managed", highlight: false },
      { value: "15+", label: "Active batches tracked", highlight: false },
      { value: "60%", label: "Manual work reduced", highlight: true },
    ],
    highlights: [
      {
        title: "REAL-TIME ATTENDANCE",
        description:
          "Built platform managing 100+ students and 15+ batches with real-time attendance",
      },
      {
        title: "ROLE-BASED ACCESS",
        description:
          "Implemented role-based access for admins, instructors, and students",
      },
      {
        title: "AUTOMATED WORKFLOWS",
        description:
          "Reduced manual work by 60% through automated batch and placement tracking",
      },
    ],
  },
  contact: {
    number: "08",
    title: "CONTACT",
    eyebrow: "STUDIO DISPATCH DESK",
    email: "ankit.codesign@gmail.com",
    topics: [
      "FREELANCE PROJECT",
      "POSTER / BRANDING",
      "MOTION REEL",
      "MERN WEB APP",
      "FULL-TIME ROLE",
    ],
    linkedin: {
      label: "LINKEDIN",
      url: "http://www.linkedin.com/in/ankit7n-7b4578396",
    },
    github: {
      label: "GITHUB",
      url: "https://github.com/Ankit7n",
    },
  },
};
