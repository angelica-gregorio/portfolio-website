/* ═══════════════════════════════════════════════════════════════
   DEFAULT CONTENT
   The live site loads its content from the database (/api/content),
   which you edit at /admin.html. This file is the fallback used when
   the API can't be reached (for example, opening index.html directly),
   and it's what `npm run seed` copies into the database the first time.
════════════════════════════════════════════════════════════════ */
window.DEFAULT_CONTENT = {
    profile: {
        quote: "Bridging the gap between hardware and humanity. Passionate about embedded systems, machine learning, and building technology that is accessible to all.",
        about: "I'm a BS Computer Engineering student with a minor in Data Science at De La Salle University – Manila, graduating in 2027. I'm a DOST-SEI R.A. 7687 Scholar, a St. La Salle Financial Assistance Grant Scholar, a consistent Dean's Lister, and the WorldSkills NCR 2026 Silver Medalist in Internet of Things.\n\nI work where hardware meets data: embedded systems, IoT, and machine learning. That has meant designing an 8-bit processor on an FPGA, training computer-vision models, and building LoRaWAN disaster-response systems. My thesis, ECHO, is an offline AI speech interface that adapts to people with dysarthric speech, because I want the technology I build to be accessible to everyone.\n\nBeyond the breadboard, I am deeply committed to science advocacy and communication. Whether I'm organizing technical seminars with ACCESS DLSU, writing science journalism pieces, or sharing the wonders of space and astronomy through the Skywatchers Society of Las Piñas, my goal is to make science engaging and accessible to everyone."
    },

    projects: [
        {
            title: "ECHO — Offline Speaker-Adaptive AAC for Dysarthric Speech",
            desc: "Undergraduate thesis (ongoing). A portable, offline AAC device on Raspberry Pi 5 with a ReSpeaker mic array, using few-shot learning (E-Branchformer + Prototypical Networks) to adapt to each dysarthric speaker. Targets ≤200 ms inference and SUS ≥70.",
            tags: ["PyTorch", "Raspberry Pi 5", "Few-Shot Learning"],
            icon: "bi-soundwave", img: "", link: "", award: "🎓 Undergraduate Thesis"
        },
        {
            title: "DINO-CORE — 8-bit Application-Specific Processor",
            desc: "Co-designed a custom 10-instruction ISA and 8-bit datapath in Verilog to run an endless-runner game on a Basys3 FPGA, with hardware LFSR spawning and single-cycle collision detection. Self-checking testbench (10/10 pass); synthesized to just 70 LUTs.",
            tags: ["Verilog", "Xilinx Vivado", "FPGA"],
            icon: "bi-cpu-fill", img: "", link: "", award: ""
        },
        {
            title: "Gram-Stained Bacteria Classification with CNNs",
            desc: "OpenCV segmentation pipeline (HSV, Otsu thresholding, Canny edges, morphology) feeding EfficientNetV2-B2 and YOLO11 Nano models across 33 bacterial species. Reached 95.92% accuracy with YOLO11 Nano.",
            tags: ["Python", "OpenCV", "Deep Learning"],
            icon: "bi-virus", img: "", link: "https://github.com/angelica-gregorio/CNN-BacteriaID", award: "📊 95.92% accuracy"
        },
        {
            title: "ALERTO",
            desc: "Advanced LoRaWAN-Enabled Early Warning, Response & Tracking for Optimized Disaster Preparedness.",
            tags: ["LoRaWAN", "Embedded C", "IoT"],
            icon: "bi-exclamation-triangle-fill", img: "resources/images/projects/ALERTO.png",
            link: "https://www.canva.com/design/DAHEHLT-lNw/x9H1c8XnNEG7W7av1Z72Mg/view?utm_content=DAHEHLT-lNw&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h5fc1611d79",
            award: "🥈 1st Runner-Up — 27th SQUEEEZE, UP Diliman, Feb 2025"
        },
        {
            title: "Project ACCESS",
            desc: "A resilient, integrated communication hub for critical connectivity and disaster response.",
            tags: ["Arduino", "LoRaWAN", "Disaster Tech"],
            icon: "bi-broadcast-pin", img: "resources/images/projects/ACCESS.png", link: "",
            award: "🏆 Champion — ICpEP-NCR Robothon, Dec 2024"
        },
        {
            title: "CHICO.AI — Retrieval-Only FAQ Chatbot",
            desc: "Volunteer project for an IEEE chapter website: a custom WordPress plugin backed by a Python service on Google Cloud Run, matching visitor questions to curated answers with sentence embeddings. Supports speech input.",
            tags: ["Python", "WordPress", "Cloud Run"],
            icon: "bi-chat-dots-fill", img: "", link: "", award: ""
        },
        {
            title: "BayLayn 2026 Attendance System",
            desc: "Designed and built a web-based QR scanner for attendance verification at BayLayn 2026 (Ang Pahayagang Plaridel), streamlining check-in for about 500 participants.",
            tags: ["JavaScript/HTML/CSS", "Cloudflare Workers"],
            icon: "bi-qr-code-scan", img: "resources/images/projects/baylayn2026.png",
            link: "https://baylayn2026.angelica-gregorio.workers.dev/", award: "👥 ~500 attendees"
        },
        {
            title: "Handwritten Math Recognition & Solving",
            desc: "Recognizes handwritten equations: OpenCV segments each symbol, a CNN classifies it, spatial parsing rebuilds the expression, and SymPy solves it.",
            tags: ["Python", "OpenCV", "SymPy"],
            icon: "bi-calculator-fill", img: "", link: "https://github.com/angelica-gregorio/CNN-Math", award: ""
        },
        {
            title: "ICT & Human Capital — Ordered Logit Regression",
            desc: "Merged and cleaned three PSA datasets into a 684,718-row member-level dataset, then fit an ordered logit model with clustered standard errors. Found that household-head education and regional internet penetration both predict higher household income.",
            tags: ["Python", "Pandas", "Statistics"],
            icon: "bi-graph-up-arrow", img: "", link: "https://github.com/angelica-gregorio/ICT-HumanCapital", award: ""
        },
        {
            title: "DLSU Thesis Portal (Project TheSys)",
            desc: "Full-stack web portal for managing thesis groups, defense scheduling, and evaluations with dynamic rubric management.",
            tags: ["PHP", "MySQL", "JavaScript/HTML/CSS"],
            icon: "bi-journal-check", img: "resources/images/projects/dece-thesys.png",
            link: "https://www.canva.com/design/DAG5lV4I120/NgsMJhMyPiDTjJn8NvEK6A/view?utm_content=DAG5lV4I120&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h253f90b7f6",
            award: ""
        },
        {
            title: "Plantita-Fi: IoT Smart Hydroponics",
            desc: "IoT-based system for monitoring and controlling environmental conditions in hydroponic farming using NodeMCU ESP8266 and Blynk.",
            tags: ["ESP8266", "Sensors", "IoT"],
            icon: "bi-flower1", img: "resources/images/projects/Plantita-fi.png", link: "", award: ""
        },
        {
            title: "Dancevilla Enrollment System",
            desc: "Learning-management and enrollment platform with integrated online payments for Dancevilla Performing Arts School, delivered iteratively with Agile practices.",
            tags: ["WordPress", "Payments", "Agile"],
            icon: "bi-music-note-beamed", img: "resources/images/projects/dancevilla.png",
            link: "https://www.canva.com/design/DAGjHZI-j_o/4_Br05Qz7uoV0zKn-Ebnhg/view?utm_content=DAGjHZI-j_o&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hd4a41eef8d",
            award: ""
        }
    ],

    experience: [
        { co: "IEEE Industrial Electronics & Photonics PH Chapter", dt: "2026 – Present", ro: "Asst. Head, Programs & Events", de: "Project Head for IC Design Cohort 3 and the TR(AI)NING Ground Masterclass; helps organize the chapter's other programs." },
        { co: "Erovoutika Robotics & Automation Solutions", dt: "Apr – Jun 2026", ro: "Part-time R&D Engineer Assistant", de: "Trained on the Yalong IoT Trainer Kit in embedded programming, sensor integration, and industrial automation. Earned Silver in IoT at WorldSkills NCR 2026." },
        { co: "Animo Labs Fab Labs · DLSU Laguna", dt: "Mar – Sep 2026", ro: "Resident Maker", de: "Supported fab lab operations, 3D printing, CAD, and electronics prototyping; coordinated speakers for community workshops." },
        { co: "ACCESS DLSU", dt: "2024 – Present", ro: "President (2025–26) · now Asst. VP for Academics", de: "Led the CpE student org: three flagship seminars (ML, Startups, 3D Printing), DataCamp Premium for 70+ students, expansion to DLSU Laguna, and 10+ events." },
        { co: "Lasallian Scholars Society", dt: "2024 – 2026", ro: "Assistant Vice President", de: "Led IdeaLSS: Aiming for Higher Trajectory, a scholarship opportunities seminar, and coordinated academic programs for scholars." },
        { co: "Ang Pahayagang Plaridel", dt: "2023 – Present", ro: "IT Staffer · Writer", de: "Built the BayLayn 2026 digital attendance system (~500 attendees) and manages social media; formerly a Bayan correspondent." },
        { co: "ScienceKonek", dt: "2023 – Present", ro: "Technology & Engineering Division", de: "Spearheaded Arduino Days 2025, a hands-on workshop for 100+ students; gave a Robotics & Automation seminar; helped organize Gigabyte." },
        { co: "Skywatchers Society of Las Piñas", dt: "2021 – Present", ro: "Representative & Project Head", de: "Project Head for World Space Week 2024; Central Committee Head for Space Quiz 2025 during National Astronomy Week." }
    ],

    education: [
        {
            school: "De La Salle University – Manila", deg: "BS Computer Engineering, Minor in Data Science",
            logo: "resources/images/school-logo/dlsu-logo.svg", bg: "resources/images/dlsu-background.webp",
            accent: "#005b35", full: true,
            highlights: ["2023 – 2027 (expected)", "CGPA 3.650 / 4.000"],
            badges: ["Consistent Dean's Lister", "DOST-SEI R.A. 7687 Scholar", "St. La Salle Financial Assistance Grant Full Scholar", "LSS Scholar of the Year, 2025 & 2026"]
        },
        {
            school: "LPNHS – Senior High School", deg: "Senior High School — STEM Strand",
            logo: "resources/images/school-logo/lpnhs-shs-logo.jfif", bg: "resources/images/lpnhs-shs-background.webp",
            accent: "#2060b0", full: false,
            highlights: ["2021 – 2023", "Rank 1 · Batch 2023"],
            badges: ["With Highest Honors", "Senate Gold Medal for Academic Excellence"]
        },
        {
            school: "LPNHS – Junior High School", deg: "Junior High School — STEM Program",
            logo: "resources/images/school-logo/lpnhs-jhs-logo.jpg", bg: "resources/images/lpnhs-jhs-background.webp",
            accent: "#20a060", full: false,
            highlights: ["2017 – 2021", "Rank 1 · Batch 2021"],
            badges: ["With High Honors"]
        },
        {
            school: "Daniel Fajardo Elementary School", deg: "Elementary",
            logo: "resources/images/school-logo/dfes-logo.jpg", bg: "resources/images/dfes-background.webp",
            accent: "#c09010", full: false,
            highlights: ["2011 – 2017"],
            badges: ["Salutatorian · Batch 2017", "With High Honors"]
        }
    ],

    awards: [
        { dt: "Nov 2026", t: "1st Runner-Up — 29th SQUEEEZE Technological Design", o: "UP Diliman · AGAPAI: Alert-Guided Adaptive Power for AI Data Centers", ico: "bi-award-fill", top: true },
        { dt: "May 2026", t: "Silver Medal — Internet of Things Expert", o: "WorldSkills NCR 2026", ico: "bi-trophy-fill", top: true },
        { dt: "Mar 2026", t: "Finalist & People's Choice — 28th SQUEEEZE", o: "UP Diliman · ECHO edge-caching for offline-first community internet", ico: "bi-heart-fill", top: false },
        { dt: "Feb 2026", t: "1st Runner-Up — Robothon", o: "ICpEP-NCR", ico: "bi-award-fill", top: false },
        { dt: "2025 & 2026", t: "Scholar of the Year (Sophomore & Junior Levels)", o: "DLSU Lasallian Scholars Society", ico: "bi-star-fill", top: false },
        { dt: "Feb 2025", t: "1st Runner-Up — 27th SQUEEEZE", o: "UP Diliman · ALERTO", ico: "bi-award-fill", top: false },
        { dt: "Dec 2024", t: "Champion — Robothon", o: "ICpEP-NCR · Project ACCESS", ico: "bi-trophy-fill", top: true },
        { dt: "Jul 2023", t: "Philippine Senate Gold Medal for Academic Excellence", o: "Top public SHS graduate with highest honors", ico: "bi-patch-check-fill", top: false },
        { dt: "Jul 2023", t: "National Champion — Sci-Tech Article Writing (Filipino)", o: "National Schools Press Conference 2023", ico: "bi-pen-fill", top: false }
    ],

    certs: [
        "NVIDIA DLI — Fundamentals of Deep Learning",
        "Cisco — Introduction to Data Science",
        "Cisco — Introduction to Cybersecurity",
        "MATLAB & Signal Processing Onramp",
        "Appkademiya Certified Data Privacy Officer"
    ],

    gallery: [
        { cat: "competitions", img: "resources/images/gallery/ROBOTHON2024.webp", label: "Robothon Champion — ICpEP-NCR, Dec 2024", span: "sq" },
        { cat: "competitions", img: "resources/images/gallery/SQZ2024.webp", label: "1st Runner-Up — SQUEEEZE, UP Diliman, Feb 2025", span: "sq" },
        { cat: "competitions", img: "resources/images/gallery/ROBOTHON2025.webp", label: "Robothon 1st Runner-Up — ICpEP-NCR, Feb 2025", span: "sq" }
    ],

    skills: [
        { g: "Languages", color: "red", items: ["Python", "MATLAB", "SQL", "JavaScript", "PHP", "HTML/CSS", "Verilog", "Java"] },
        { g: "ML, AI & Data", color: "purple", items: ["PyTorch", "TensorFlow", "Scikit-learn", "OpenCV", "Pandas", "NumPy", "Computer Vision", "Data Visualization"] },
        { g: "Embedded & IoT", color: "green", items: ["ESP32", "Arduino", "Raspberry Pi", "LoRaWAN", "FPGA (Basys3)", "Sensor Integration", "Robotics & Automation"] },
        { g: "Web & Tools", color: "blue", items: ["React", "WordPress", "Git/GitHub", "Xilinx Vivado", "Simulink", "Fusion 360", "AutoCAD"] },
        { g: "Professional", color: "yellow", items: ["R&D", "Technical Project Management", "Leadership", "Science Communication", "Public Speaking"] }
    ]
};
