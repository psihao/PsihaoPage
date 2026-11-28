/* =====================================================================
   SITE CONTENT — edit this file to update the website.
   Everything you see on the site (projects, experience, awards...) is here.
   The page code in index.html reads this and builds the pages.

   Each item can have:
     id        unique short name, used in the link (letters, digits, hyphens)
     title     shown on the card and detail page
     org       organization / issuer (optional)
     date      free text, e.g. "Sep – Dec 2025"
     summary   one or two sentences shown on the card
     cover     image for the card, e.g. "media/maglev/cover.jpg" (optional)
     logo      small logo shown on the right of a list row, e.g. "media/logos/umich.webp"
     tags      list of short labels
     body      list of paragraphs for the detail page
     highlights list of bullet points for the detail page
     media     list of photos / videos / 3D models for the detail page:
                 {type:"image", src:"media/maglev/1.jpg", caption:"..."}
                 {type:"video", src:"media/maglev/run.mp4", caption:"..."}
                 {type:"youtube", id:"dQw4w9WgXcQ", caption:"..."}
                 {type:"bilibili", id:"BV1xx411c7mD", caption:"..."}
                 {type:"model", src:"models/cansat.stl", caption:"...", placeholder:"cansat"}
                 {type:"pdf", src:"media/poster.pdf", caption:"Poster"}
     links     list of {label:"GitHub", href:"https://..."}
     demo      name of a built-in interactive model: "maglev" | "coaster" | "vision" | "quantum"
     featured  true = shown larger on the home page
   ===================================================================== */

window.SITE = {
  /* Set to false before publishing: hides the "add photos here" hints. */
  showPlaceholders: false,

  profile: {
    name: "Sihao Peng",
    eyebrow: "Aerospace & Mechanical Engineering",
    lede: "I model physical systems from first principles, then build and test them.",
    sub: "Dual-degree engineering student at the University of Michigan and Shanghai Jiao Tong University. Several projects below include live models you can run in the browser.",
    email: "psihao@umich.edu",
    linkedin: "https://www.linkedin.com/in/sihaopeng",
    resume: "",   // set to "resume.pdf" after uploading your résumé
    location: "Ann Arbor, MI",
    contactNote: "Open to internships, research positions and conversations about aerospace and mechanical design.",
    plate: [
      ["Degree", "B.S.E. Aerospace · U-M"],
      ["Dual degree", "B.S.E. Mech. Eng. · SJTU"],
      ["GPA", "3.8 / 4.0"],
      ["Graduating", "2028"],
      ["Projects", "10"],
      ["Based in", "Ann Arbor, MI"],
      ["Languages", "EN · 普通话 · 粵語"]
    ]
  },

  /* ------------------------------ PROJECTS ------------------------------ */
  projects: [
    {
      id: "four-bar-linkage", title: "Four-bar linkage design", date: "Sep 2026 – present",
      summary: "Design of a four-bar linkage mechanism. Details coming soon.",
      tags: ["Mechanism design"], media: []
    },
    {
      id: "gap-crossing", title: "Gap-crossing machine", date: "Mar – May 2026",
      summary: "A machine built to cross a gap. Details coming soon.",
      tags: ["Mechanism", "Fabrication"], media: []
    },
    {
      id: "cansat", title: "CanSat design", org: "Technische Universität Berlin · Winter Program", date: "Jan 2026",
      summary: "A soda-can-sized satellite designed in the TU Berlin winter program, graded 1.0 (highest).",
      tags: ["Satellite", "Systems design"], featured: true,
      body: ["Hands-on satellite design at the Technische Universität Berlin winter program. Final grade 1.0 on the German scale, the highest mark."],
      media: [{ type: "model", src: "models/cansat.stl", placeholder: "cansat", caption: "3D model. Drag to rotate. Placeholder until the SolidWorks export is added." }]
    },
    {
      id: "maglev", title: "Electrodynamic suspension maglev train", date: "Sep – Dec 2025", demo: "maglev",
      summary: "How a magnet moving over a conducting track lifts itself, and what that lift costs in drag.",
      tags: ["MATLAB", "Method of images", "Eddy currents"], featured: true,
      highlights: [
        "Modeled the eddy currents induced in the track with the method of images.",
        "Simulated drag and lift on a moving magnetic dipole in MATLAB and analyzed how both depend on speed."
      ],
      body: ["Try the model: drag the speed slider through the hump. Drag peaks when the train speed equals the track's characteristic speed w = 2/(μ₀σd). Above it, lift takes over and lift-to-drag grows as v/w."],
      media: []
    },
    {
      id: "coaster", title: "Rollercoaster loop design", date: "May – Aug 2025", demo: "coaster",
      summary: "Why modern loops are teardrops instead of circles, and why the back seat feels different from the front.",
      tags: ["Python", "Point-mass chain", "Energy methods"], featured: true,
      highlights: [
        "Modeled the train as a chain of discrete point masses to approximate a continuous body.",
        "Computed the g-forces through the Kanonen loop in Python and compared loop geometries."
      ],
      body: ["Try the model: switch between a circular loop and a clothoid-style teardrop of the same height, then lower the entry speed until riders go light at the top. The rear car is whipped over the top faster than the front car."],
      media: []
    },
    {
      id: "space-elevator", title: "Space elevator vs. rockets", date: "May – Aug 2025",
      summary: "Design discussion of a space elevator and a comparison with rocket launch. Details coming soon.",
      tags: ["Space systems"], media: []
    },
    {
      id: "li-ming", title: "Li-Ming Mechanical Competition", date: "Mar – May 2025",
      summary: "Mechanical design competition entry. Details coming soon.",
      tags: ["Competition", "Mechanical design"], media: []
    },
    {
      id: "rediscover-creativity", title: "Rediscover Creativity", date: "Feb – May 2025",
      summary: "Details coming soon.",
      tags: [], media: []
    },
    {
      id: "vision-vehicle", title: "Vision-based multifunctional vehicle", date: "Sep – Dec 2024", demo: "vision",
      summary: "A ground vehicle that finds a target in its camera feed and steers toward it.",
      tags: ["C++", "OpenCV", "Arduino"], featured: true,
      highlights: ["Developed and tuned an OpenCV vision pipeline in C++ to detect and track a target from the onboard camera."],
      body: ["Try the model: drag the orange ball in the camera view. The pipeline converts each frame to HSV, thresholds it, takes image moments to find the centroid and turns the offset into a steering command. Lower the saturation floor and the brown crate leaks into the mask and pulls the centroid off target. That is the tuning problem."],
      media: [{ type: "model", src: "models/vehicle.stl", placeholder: "vehicle", caption: "3D model. Placeholder until the SolidWorks export is added." }]
    },
    {
      id: "mobi-cell", title: "Mobi-Cell", date: "",
      summary: "Details coming soon.",
      tags: [], media: []
    },
    {
      id: "quantum-gates", title: "Quantum logic gates in cold-atom systems", org: "Sun Yat-sen University · Science Talent Program", date: "Dec 2021 – Dec 2022", demo: "quantum",
      summary: "How quantum logic gates are implemented with cold atoms, modeled with matrix methods.",
      tags: ["Research", "Linear algebra", "Quantum computing"],
      highlights: [
        "Studied how gates are realized in cold-atom systems, where laser pulses rotate an atom's internal state.",
        "Used matrix methods to model gate operations on qubit states."
      ],
      body: ["Try the model: apply gates to a single qubit. Each 2×2 unitary is a rotation of the state on the Bloch sphere. H then Z then H gives the same result as X. Drag the sphere to change the view."],
      media: []
    }
  ],

  /* ------------------------------ EXPERIENCE ------------------------------ */
  experience: [
    { id: "notetaker-ae350", title: "Notetaker, AEROSP 350", org: "University of Michigan College of Engineering", date: "Sep 2026 – present", current: true,
      summary: "LaTeX lecture notes for Fundamentals of Aerospace Computing (Instructor: Max Z. Li).",
      highlights: ["Write LaTeX notes for every lecture (18 so far) on the fundamentals of computer and computational science.", "Notes are published through U-M Services for Students with Disabilities."], media: [] },
    { id: "dining-worker", title: "Student Dining Worker", org: "University of Michigan · Bursley Hall", date: "Sep 2026 – present", current: true,
      summary: "Part-time role in campus dining.",
      highlights: ["80+ working hours at Bursley Hall dining."], media: [] },
    { id: "ta-me250", title: "Teaching Assistant, ME250 Design and Manufacturing I", org: "UM-SJTU Joint Institute, Shanghai Jiao Tong University", date: "May – Aug 2026",
      summary: "Mentored 40+ undergraduates and guided 8 student projects (Instructor: Youyi Bi).",
      highlights: ["Mentored 40+ undergraduates in Design and Manufacturing I.", "Ran lab sessions and office hours on SolidWorks, 3D printing and Arduino control.", "Guided 8 student projects from initial design to technical completion."], media: [] },
    { id: "eden-inn", title: "Operations Internship Manager", org: "Eden Inn Yangshuo, Guangxi", date: "Aug – Sep 2025",
      summary: "Ran bookings, reception, room scheduling and dining; drove ¥18,000 in revenue.",
      highlights: ["Managed bookings, reception, room scheduling and dining.", "Grew followers by 100+ and drove ¥18,000 in revenue."], media: [] },
    { id: "ta-art-therapy", title: "Teaching Assistant, PHY3660 Positive Art Therapy", org: "UM-SJTU Joint Institute, Shanghai Jiao Tong University", date: "May – Aug 2025",
      summary: "Mentored 20+ undergraduates and facilitated 20+ projects (Instructor: En-Ling Chiao).",
      highlights: ["Mentored 20+ undergraduate students in Positive Art Therapy.", "Developed course content, arranged activities and graded assignments.", "Facilitated in-depth group conversations and 20+ projects."], media: [] },
    { id: "ta-aseeder", title: "Teaching Assistant, Physics and Engineering", org: "ASEEDER · Northwestern University CTD Summer Camp", date: "Jul 2025",
      summary: "Mentored 40+ young students in physics and engineering.",
      highlights: ["Assisted in CTD Summer Courses in physics and engineering.", "Mentored 40+ talented young students in science.", "Supported individualized talent development."], media: [] },
    { id: "alumni-outreach", title: "Team Leader, High School Alumni Outreach", org: "Shanghai Jiao Tong University", date: "Dec 2024 – Sep 2025",
      summary: "Led 26 students and organized sharing events at 12 high schools in Guangdong.",
      highlights: ["Led a team of 26 students in the High School Alumni Outreach Program.", "Organized sharing events at 12 high schools in Guangdong."], media: [] },
    { id: "research-sysu", title: "Research Intern", org: "Sun Yat-sen University · Science Talent Program", date: "Dec 2021 – Dec 2022",
      summary: "Cold-atom quantum computation (Advisor: Ze-Liang Xiang). See the interactive qubit model.",
      highlights: ["Studied quantum computation with cold-atom systems, focusing on how quantum logic gates are implemented.", "Used matrix methods to model gate operations on qubit states."],
      links: [{ label: "Open the qubit model", href: "#quantum-gates" }], media: [] },
    { id: "ta-calligraphy", title: "Teaching Assistant", org: "Feng Calligraphy Academy, Guangdong", date: "Oct 2018 – Oct 2021",
      summary: "Part-time teaching assistant for three years.", media: [] }
  ],

  /* ------------------------------ EDUCATION ------------------------------ */
  education: [
    { id: "umich", logo: "media/logos/umich.webp", title: "University of Michigan", org: "B.S.E. Aerospace Engineering", date: "Sep 2026 – 2028",
      summary: "Fundamentals of Aerospace Computing, Aerospace Structures, Design & Manufacturing II, Space Entrepreneurship.", media: [] },
    { id: "sjtu", logo: "media/logos/sjtu.webp", title: "Shanghai Jiao Tong University · UM-SJTU Joint Institute", org: "B.S.E. Mechanical Engineering (dual degree) · GPA 3.8/4.0", date: "Sep 2024 – 2028",
      summary: "Linear Algebra, Honors Differential Equations, Honors Multivariable & Vector Calculus, Intro to Computing & Programming.", media: [] },
    { id: "tu-berlin", logo: "media/logos/tub.webp", title: "Technische Universität Berlin", org: "Winter Program, CanSat Design · Grade 1.0", date: "Jan – Feb 2026",
      summary: "Hands-on satellite design, highest grade on the German scale.", links: [{ label: "See the CanSat project", href: "#cansat" }], media: [] },
    { id: "hku", logo: "media/logos/hku.webp", title: "The University of Hong Kong", org: "Summer Institute, University Physics · 4.0/4.0", date: "Jul – Aug 2023",
      summary: "A+ in University Physics and Fluid Mechanics.", media: [] },
    { id: "gdeh", logo: "media/logos/gdeh.webp", title: "Guangdong Experimental High School", org: "High school", date: "Sep 2021 – Jun 2024",
      summary: "670/750 in the National College Entrance Exam (top 0.15%).", media: [] }
  ],

  /* ------------------------- LICENSES & CERTIFICATIONS ------------------------- */
  certifications: [
    { id: "ppl", title: "Private Pilot License", org: "Federal Aviation Administration", date: "In progress",
      summary: "Flight training toward the FAA private pilot certificate.", media: [] },
    { id: "padi-aow", title: "Advanced Open Water Diver", org: "PADI", date: "Issued Aug 2024", media: [] },
    { id: "nsca", title: "Sports Performance", org: "National Strength and Conditioning Association (NSCA)", date: "Issued Jul 2024", media: [] }
  ],

  /* ------------------------------ HONORS & AWARDS ------------------------------ */
  honors: [
    { id: "sjtu-mic", title: "Excellence Award, SJTU Mechanical Innovation Competition", org: "Shanghai Jiao Tong University", date: "May 2025", media: [] },
    { id: "upc-2024", title: "Bronze Medal, The University Physics Competition", org: "Executive Committee of The University Physics Competition", date: "Jan 2025",
      summary: "UPC 2024 problem: space station air evacuation time.", media: [] },
    { id: "physicsbowl", title: "National Silver Award, AAPT PhysicsBowl", org: "American Association of Physics Teachers", date: "May 2023", media: [] }
  ],

  /* ------------------------------ PATENTS ------------------------------ */
  patents: [
    { id: "sterilization-patent", title: "A wall-mounted tower sterilization mechanism", org: "China utility model patent CN202222027623.0", date: "Issued Aug 2, 2022", media: [] }
  ],

  /* ------------------------------ SKILLS ------------------------------ */
  skills: [
    ["Programming", ["MATLAB", "Python", "C / C++", "LaTeX"]],
    ["Engineering tools", ["SolidWorks", "CATIA", "Fusion 360", "Arduino", "OpenCV", "PCB design", "ImageJ", "Origin"]],
    ["Fabrication", ["3D printing", "CNC machining", "Milling", "Lathe", "Welding"]],
    ["Languages", ["English · TOEFL 111", "Mandarin · native", "Cantonese · native"]]
  ]
};
