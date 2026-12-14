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
    statusChip: "CHANDIGARH, INDIA // OPEN FOR ROLES",
    nameLines: ["ANKIT SINGH", "RAWAT"],
    roleLabel: "GRAPHIC DESIGNER",
    secondaryRoleLabel: "MERN STACK DEVELOPER",
    primaryCta: "VIEW WORK ↓",
    secondaryCta: "WATCH MOTION ↓",
    introLine:
      "Posters, motion graphics, and brand visuals in Photoshop, After Effects & Premiere Pro — plus MERN web builds.",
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
      "I'm a Graphic Designer from Chandigarh with a growing focus on motion graphics and full-stack web development. Alongside my recent practice work in Photoshop, Illustrator, After Effects, and Premiere Pro—from posters and social creatives to short motion edits—I also build responsive web apps using the MERN stack.",
    toolsBox: ["PHOTOSHOP", "ILLUSTRATOR", "AFTER EFFECTS", "PREMIERE PRO"],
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
