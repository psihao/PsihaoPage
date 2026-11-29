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
     demos     interactive models (projects only; see the PROJECTS section below)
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
      ["Projects", "11"],
      ["Based in", "Ann Arbor, MI"],
      ["Languages", "EN · 普通话 · 粵語"]
    ]
  },

  /* ------------------------------ PROJECTS ------------------------------
     Project pages show, in order: intro → my part + team → interactive
     models → photos → documents & code.
       intro   paragraphs under the title
       role    bullets: what I did
       team    [{name, role, me:true}] — leave role "" if not filled in yet
       demos   [{id, title, caption}] — id picks a built-in model from demos.js
       docs    documents & code. With "view" the pages can be read on the site;
               without it the file is listed and visitors can request it.
               {title, kind, file, size, view:{pages:"media/x/report", n:33, w:1240, h:1754}}
               {title, kind, file, size, code:"media/x/code/file.m.txt"}
  ------------------------------------------------------------------------ */
  projects: [
    {
      id: "four-bar-linkage", title: "Four-bar linkage design", date: "Sep 2026 – present",
      summary: "Design of a four-bar linkage mechanism. Details coming soon.",
      tags: ["Mechanism design"], media: []
    },
    {
      id: "gap-crossing", title: "Gap-crossing vehicle", org: "Design and Manufacturing I (ME2500J) · SJTU Global College", date: "Mar – May 2026",
      cover: "media/gap-crossing/cover.webp", featured: true,
      summary: "A remote-controlled vehicle that bridges a 35 cm gap by extending over it, shifting a 1.7 kg counterweight and bracing itself with servo-driven legs.",
      tags: ["SolidWorks", "FEA", "Arduino", "3D printing", "Machining"],
      intro: [
        "Built under a 50 × 30 × 30 cm size limit. Two A-frames ride on a telescopic rail: a linear actuator pushes one frame out over the gap, two worm-gear motors winch a 1.7 kg steel counterweight along a rope to keep the center of mass over the supported frame, and a servo linkage plants a third support point and tilts the frame against the sag of the cantilever.",
        "On test day it crossed a 35 cm gap with the full load in under 300 s. Most of the structure is 3D-printed PLA, driven by an Arduino Mega over Bluetooth, for a bill of materials under ¥1,000."
      ],
      role: [],
      team: [
        { name: "Sihao Peng", role: "", me: true },
        { name: "Chloé Tan", role: "" },
        { name: "Jiheng Luan", role: "" },
        { name: "Ali El Malti", role: "Machined the supporting rods" }
      ],
      demos: [
        { id: "gap-cross", title: "Cross the gap",
          caption: "Side view with the report's gap and masses (2.8 kg vehicle, 1.7 kg load); the geometry is simplified. The vehicle stays up only while its center of mass, the crosshair, stays between support points that are on a table. Play the four-phase plan, or drive it yourself: let the front frame overhang before winching the counterweight back and it tips." }
      ],
      media: [
        { type: "image", src: "media/gap-crossing/phase1.webp", caption: "Phase 1: load moved back, left leg down, right frame extended over the gap" },
        { type: "image", src: "media/gap-crossing/phase2.webp", caption: "Phase 2: both frames landed, counterweight winched across" },
        { type: "image", src: "media/gap-crossing/phase3.webp", caption: "Phase 3: right leg down, left frame retracted across" },
        { type: "image", src: "media/gap-crossing/phase4.webp", caption: "Phase 4: across, legs up, driving on" },
        { type: "image", src: "media/gap-crossing/cad.webp", caption: "SolidWorks assembly" },
        { type: "image", src: "media/gap-crossing/explode.webp", caption: "Exploded view" },
        { type: "image", src: "media/gap-crossing/fea.webp", caption: "Stress in the frame with the far side cantilevered (SolidWorks Simulation)" },
        { type: "image", src: "media/gap-crossing/contracted.webp", caption: "Folded to fit the 50 × 30 × 30 cm limit" }
      ],
      docs: [
        { title: "Design report", kind: "Report · 24 pages", file: "VM250Report.pdf", size: "13.7 MB",
          view: { pages: "media/gap-crossing/report", n: 24, w: 1240, h: 1754 } }
      ]
    },
    {
      id: "cansat", title: "CanSat design", org: "Technische Universität Berlin · Winter Program", date: "Jan 2026",
      summary: "A soda-can-sized satellite designed in the TU Berlin winter program, graded 1.0 (highest).",
      tags: ["Satellite", "Systems design"],
      body: ["Hands-on satellite design at the Technische Universität Berlin winter program. Final grade 1.0 on the German scale, the highest mark."],
      media: [{ type: "model", src: "models/cansat.stl", placeholder: "cansat", caption: "3D model. Drag to rotate. Placeholder until the SolidWorks export is added." }]
    },
    {
      id: "maglev", title: "Electrodynamic suspension maglev train", org: "Honors Physics II (VP260) · SJTU Global College", date: "Sep – Dec 2025",
      featured: true,
      summary: "A magnet gliding over a thin aluminium plate induces eddy currents that push it up. We modeled those currents with the method of images and sized a lab-scale maglev train.",
      tags: ["MATLAB", "Method of images", "Eddy currents", "Electromagnetism"],
      intro: [
        "Electrodynamic suspension needs no feedback control: a moving magnet induces eddy currents in a conducting track, and by Lenz's law they repel it. The catch is that it only works above some speed, and the same currents cause drag.",
        "We reduced the train to a magnetic dipole above a thin conducting plate and replaced the eddy currents with image dipoles that sink into the plate at a characteristic speed w = 2/(μ₀σδ). That gives the lift in closed form, which we checked against a direct image sum in MATLAB, and a lab-scale design: eight magnets on a 100 g chassis lift off at about 4.3 m/s over a 5 mm aluminium plate."
      ],
      role: [
        "Modeled the eddy currents induced in the track with the method of images.",
        "Simulated drag and lift on a moving magnetic dipole in MATLAB and analyzed how both depend on speed."
      ],
      team: [
        { name: "Lixing Ding", role: "" },
        { name: "Chengling Jiang", role: "" },
        { name: "Sihao Peng", role: "Image-method model; MATLAB simulation of lift and drag", me: true },
        { name: "Shangrong Yang", role: "" }
      ],
      demos: [
        { id: "maglev-wake", title: "The image wake",
          caption: "Every instant of motion leaves a pair of opposite image dipoles in the plate, and the pairs sink at speed w. Slow down and each pair cancels itself; speed up and the wake flattens into a mirror image that pushes the magnet up. Switch to Kick to shove the magnet vertically: the wake records the bounce, and the lift pulls the magnet back." },
        { id: "maglev-design", title: "Size the lab train",
          caption: "Lift-off speed from the closed-form lift in the report; drag from the same image wake. The defaults are the report's design: eight 0.01 A·m² magnets, 100 g, a 1.35 mm gap over 5 mm aluminium." }
      ],
      media: [
        { type: "bilibili", id: "BV1fXmcBQEY6", caption: "Validation run of the image-method simulation" },
        { type: "image", src: "media/maglev/fig-validation.webp", caption: "Lift and drag coefficients: closed form vs. discrete image sum" },
        { type: "image", src: "media/maglev/fig-oscillation.webp", caption: "Height after a vertical kick: the lift holds the magnet in a steady oscillation" },
        { type: "image", src: "media/maglev/fig-damped.webp", caption: "The same kick with vertical damping" },
        { type: "image", src: "media/maglev/fig-images-sketch.webp", caption: "Sketch of the image-pair construction" },
        { type: "image", src: "media/maglev/fig-simulation.webp", caption: "Snapshot of the simulation: dipole and receding images" }
      ],
      docs: [
        { title: "Project report", kind: "Report · 33 pages", file: "Vp260_Project.pdf", size: "1.9 MB",
          view: { pages: "media/maglev/report", n: 33, w: 1240, h: 1754 } },
        { title: "VP260ImageMethod.m", kind: "MATLAB · vertical-kick simulation", file: "VP260ImageMethod.m", size: "5.4 KB", code: "media/maglev/code/VP260ImageMethod.m.txt" },
        { title: "ImageCal.m", kind: "MATLAB · image sum vs. closed form", file: "ImageCal.m", size: "3.6 KB", code: "media/maglev/code/ImageCal.m.txt" },
        { title: "EX222.m", kind: "MATLAB · moving dipole and image matrix", file: "EX222.m", size: "7.1 KB", code: "media/maglev/code/EX222.m.txt" },
        { title: "VP260.m", kind: "MATLAB · coefficient plots", file: "VP260.m", size: "1.3 KB", code: "media/maglev/code/VP260.m.txt" }
      ]
    },
    {
      id: "coaster", title: "Rollercoaster loop design", org: "Honors Mathematics III (MATH2850J) · SJTU Global College", date: "May – Aug 2025",
      featured: true,
      summary: "Why the 1895 Flip Flap Railway hurt its riders, how clothoid loops fix it, and why the seat you pick changes what you feel at the top.",
      tags: ["Point-mass model", "Curve fitting", "ImageJ", "MATLAB", "Python"],
      intro: [
        "A circular loop switches its curvature on all at once, so a rider goes from 1 g to 7.6 g in an instant. We derived that jump for the Flip Flap Railway, then extracted the track of the Kanonen loop from a photograph, fitted a Cornu spiral (clothoid) to it, and simulated a loop that keeps the centripetal acceleration constant.",
        "For Kanonen we treated the 9.5 m train as a chain of point masses. The whole train shares one speed, so riders in the front, middle and back cross the top at different speeds and feel different forces."
      ],
      role: [
        "Modeled the train as a chain of discrete point masses to approximate a continuous body.",
        "Computed the g-forces through the Kanonen loop and compared loop geometries."
      ],
      team: [
        { name: "Yihan Li", role: "" },
        { name: "Sihao Peng", role: "Point-mass train model; g-force analysis of the Kanonen loop", me: true },
        { name: "Zibo Wei", role: "" },
        { name: "Xiudong Zheng", role: "" },
        { name: "Tianqing Zheng", role: "" }
      ],
      demos: [
        { id: "coaster-loops", title: "Three loops",
          caption: "Ride each loop at its real size and watch the g-force the seat pushes on you. The circle jumps at the entry, the fitted clothoid ramps up, and the constant-aₙ loop keeps its centripetal part fixed at 2 g, so what you feel only changes as gravity turns around you." },
        { id: "coaster-seat", title: "Where you sit",
          caption: "The Kanonen train as twenty point masses on the fitted loop, sharing one speed set by energy conservation and calibrated to the 1.3 s it takes to pass the top. Pick a seat to follow its g-force through the whole loop next to the front and back seats; tap the time chart to jump to a moment." }
      ],
      media: [
        { type: "image", src: "media/coaster/fig-fitted.webp", caption: "Track extracted from the photo (blue) and the fitted clothoid loop (red)" },
        { type: "image", src: "media/coaster/fig-acceleration.webp", caption: "Tangential acceleration of the train as it passes the top" },
        { type: "image", src: "media/coaster/fig-clothoid.webp", caption: "The full Cornu spiral the loop is cut from" },
        { type: "image", src: "media/coaster/fig-sketch.webp", caption: "Point-mass chain sketch" }
      ],
      docs: [
        { title: "Project report", kind: "Report · 24 pages", file: "285_Project.pdf", size: "12 MB",
          view: { pages: "media/coaster/report", n: 24, w: 1240, h: 1605 } },
        { title: "Kanonen track data", kind: "CSV · ImageJ curvature analysis", file: "Curve.csv, BetterC.csv", size: "2.6 MB" },
        { title: "Tangential acceleration", kind: "Excel workbook", file: "acceleration.xlsx", size: "61 KB" }
      ]
    },
    {
      id: "space-elevator", title: "Space elevator vs. rockets", org: "Honors Physics I (VP160) · SJTU Global College", date: "May – Aug 2025",
      featured: true,
      summary: "Energy, trip time, tether stress and passenger safety for a space elevator to geostationary orbit, compared with a rocket.",
      tags: ["Orbital mechanics", "Beam theory", "MATLAB"],
      intro: [
        "Prompted by the space elevator in The Wandering Earth II, we designed a climber that rides tethers from the equator to a station in geostationary orbit, and compared it with a Falcon Heavy-class rocket on energy per kilogram, trip time and payload per second.",
        "The climber accelerates hard for twenty seconds, cruises at 1.35 km/s, cuts its engines 32,400 km from Earth's center (about 26,000 km up) and coasts up to the station. We also sized the counterweight that keeps carbon-nanotube tethers inside their strength under wind and Coriolis loads, and checked whether immersing passengers in liquid prevents blackouts at 11 g."
      ],
      role: [],
      team: [
        { name: "Chengling Jiang", role: "" },
        { name: "Sihao Peng", role: "", me: true },
        { name: "Shangrong Yang", role: "" },
        { name: "Zijie Qu", role: "" }
      ],
      demos: [
        { id: "elevator-climb", title: "Ride to geostationary orbit",
          caption: "In the frame that rotates with Earth, gravity and the centrifugal term add up to an effective potential that peaks exactly at geostationary orbit. Cut the engines at the right height and the climber coasts uphill to the peak and stops at the station." },
        { id: "elevator-fluid", title: "Will you black out?",
          caption: "At 100 m/s² the column of blood between heart and head weighs eleven times what it does on the ground. Fill the cabin with a liquid close to the density of blood and the pressure outside the body cancels most of it." }
      ],
      media: [],
      docs: [
        { title: "Project paper", kind: "Paper · 20 pages", file: "Vp160_Project.pdf", size: "0.9 MB",
          view: { pages: "media/space-elevator/report", n: 20, w: 1240, h: 1605 } }
      ]
    },
    {
      id: "li-ming", title: "Li-Ming Mechanical Competition", date: "Mar – May 2025",
      summary: "Mechanical design competition entry. Details coming soon.",
      tags: ["Competition", "Mechanical design"], media: []
    },
    {
      id: "rediscover-creativity", title: "Rediscover Creativity", org: "UM-SJTU Joint Institute", date: "Feb – May 2025",
      cover: "media/rediscover-creativity/tank.webp",
      summary: "Design thinking for one client: we interviewed a 7-year-old, found what he loved, and built a project-based Lego engineering program around it.",
      tags: ["Design thinking", "Project-based learning", "Education"],
      intro: [
        "Our client was a 7-year-old who loved tanks but found school maths dull. We interviewed him through play, mapped his needs, and designed a project-based activity around his passion: building a controllable cannon on a Lego KV tank, driven by electric motors.",
        "Two test sessions taught us to balance challenge against ability. In the first, complex concepts frustrated him; in the second, with a looser structure and more hands-on time, he rebuilt his cannon again and again in a state of flow and explained his design to others."
      ],
      role: [
        "Led the interview in a peer-like, conversational style and kept the conversation positive.",
        "Wrote two of the six problem statements in the Define stage.",
        "Turned our prototype into a stage-by-stage experience map, and proposed one long project with a competition at the end.",
        "Designed most of the first test session, bought the materials, and taught the software design (Lego Studio), rough-prototype and research parts.",
        "In the second test, built alongside him as a friend and brought him to a live robot contest."
      ],
      team: [
        { name: "Daolin Li", role: "Coached the hands-on mechanical lesson (with me) and electrical components (Test I)" },
        { name: "Judy Yu", role: "Entry event, driving question and session reviews (Test I)" },
        { name: "Sihao Peng", role: "Interview lead, problem statements 2–3, experience map; coached software design, rough prototype and research sessions (Test I)", me: true }
      ],
      demos: [
        { id: "creativity-flow", title: "The design-thinking loop",
          caption: "Step through the stages. The chart places each test session between anxiety and boredom, using what we observed." }
      ],
      media: [
        { type: "image", src: "media/rediscover-creativity/tank.webp", caption: "The Lego KV tank with its motorized cannon" }
      ],
      docs: [
        { title: "Project poster", kind: "Poster · A1", file: "Poster_Creativity_7_years_old_v2.pdf", size: "12.4 MB", note: "Shows the child, so it is shared on request." },
        { title: "Interview proposal", kind: "PDF · 4 pages", file: "Proposal - Interviewing a 7-year-old boy.pdf", size: "0.7 MB" },
        { title: "Empathy & interview", kind: "PDF · 9 pages", file: "Empathy & interview - Documentation and Evaluation.pdf", size: "0.4 MB" },
        { title: "Define & ideate", kind: "PDF · 15 pages", file: "Define & Ideate - Documentation and Evaluation_version 2.pdf", size: "0.1 MB" },
        { title: "Prototype I", kind: "PDF · 10 pages", file: "Prototype I_ Documentation & Evaluation.pdf", size: "0.7 MB" },
        { title: "Prototype II", kind: "PDF · 8 pages", file: "Prototype II_ Documentation & Evaluation.pdf", size: "1.2 MB" },
        { title: "Test I", kind: "PDF · 13 pages", file: "Test I_ Documentation & Evaluation.pdf", size: "1.9 MB" },
        { title: "Test II", kind: "PDF · 7 pages", file: "Test II_ Documentation & Evaluation.pdf", size: "2.2 MB" }
      ],
      docsNote: "These documents describe a child, so they are shared on request only."
    },
    {
      id: "vision-vehicle", title: "Multifunctional target-tracking vehicle", org: "Introduction to Engineering (VG100) · UM-SJTU Joint Institute", date: "Sep – Dec 2024",
      cover: "media/vision-vehicle/cover.webp", featured: true,
      summary: "A mecanum-wheel vehicle that finds a target with its camera, turns a gimbal to keep it centered and holds a chosen position next to it.",
      tags: ["Computer vision", "OpenMV", "Arduino", "Mecanum drive", "SolidWorks"],
      intro: [
        "A ground alternative to a camera drone: a vehicle that keeps a fixed position relative to a moving target and can carry a phone for filming, a cargo box, or a small extinguisher. An OpenMV camera on a servo gimbal finds the target by color and shape and measures its distance; an Arduino combines that with the gimbal angle and drives four mecanum wheels to hold the position.",
        "In testing it tracked a red ball moving slower than 0.25 m/s, within 0.5 m, about 80% of the time."
      ],
      role: ["Developed and tuned the vision pipeline that detects and tracks the target from the onboard camera."],
      team: [
        { name: "Lesi Liu", role: "" },
        { name: "Jiheng Luan", role: "" },
        { name: "Sihao Peng", role: "Vision pipeline: detection and tracking", me: true },
        { name: "Shangrong Yang", role: "" }
      ],
      demos: [
        { id: "vision-track", title: "Track the ball",
          caption: "Left: what the camera sees and the color mask the pipeline keeps. Right: top view. Drag the ball or let it drive, pick where the vehicle should sit, and push the ball faster than 0.25 m/s or farther than 0.5 m to see tracking break." }
      ],
      media: [
        { type: "image", src: "media/vision-vehicle/cad-main.webp", caption: "Main assembly: gimbal, camera, Arduino and mecanum chassis" },
        { type: "image", src: "media/vision-vehicle/proto-filming.webp", caption: "Filming module" },
        { type: "image", src: "media/vision-vehicle/proto-carrying.webp", caption: "Cargo module" },
        { type: "image", src: "media/vision-vehicle/proto-extinguishing.webp", caption: "Extinguisher module" },
        { type: "model", src: "models/vehicle.stl", placeholder: "vehicle", caption: "3D model. Placeholder until the SolidWorks export is added." }
      ],
      docs: [
        { title: "Project poster", kind: "Poster · A4", file: "Poster Team8.pdf", size: "0.9 MB",
          view: { pages: "media/vision-vehicle/poster", n: 1, w: 1800, h: 2546 } },
        { title: "Symposium presentation", kind: "Slides · 17 of 21", file: "Symposium Presentation.pptx", size: "9.1 MB",
          view: { pages: "media/vision-vehicle/slides", n: 17, w: 1601, h: 900 }, note: "Slides with third-party photos are left out." }
      ]
    },
    {
      id: "mobi-cell", title: "MOBI-CELL transformable living unit", org: "Introduction to Green Architecture and Design (BUS160)", date: "",
      cover: "media/mobi-cell/mode2.webp",
      summary: "A foldable shelter built around an electric car: it parks, unfolds a kitchen, a solar roof, a bed and a shower, then folds back up to drive.",
      tags: ["Architecture", "Sustainable design", "Rendering"],
      intro: [
        "Designed for young long-distance commuters priced out of housing near work. When parked, support legs deploy, the rear compartment slides out as a kitchen, the solar roof lifts, and a fold-out unit becomes a bed and a shower. Everything retracts for driving, without changing the car's structure.",
        "Power comes from the EV battery, with rooftop solar for lights and electronics; a multi-mode tank collects rain and recycles grey water."
      ],
      role: [],
      team: [
        { name: "Bangyu Zou", role: "" },
        { name: "Sihao Peng", role: "", me: true },
        { name: "Yanlin Chen", role: "" },
        { name: "Yihang Wang", role: "" }
      ],
      demos: [
        { id: "mobi-modes", title: "Unfold it",
          caption: "A block model of the poster's three modes (driving and working; cooking, showering and resting; sleeping), 480 × 192 × 192 cm folded. Pick a mode and drag to look around. The real model will replace these blocks." }
      ],
      media: [
        { type: "image", src: "media/mobi-cell/mode1.webp", caption: "Mode 1: driving and working" },
        { type: "image", src: "media/mobi-cell/mode2.webp", caption: "Mode 2: kitchen out, solar roof up" },
        { type: "image", src: "media/mobi-cell/mode3.webp", caption: "Mode 3: sleeping" },
        { type: "image", src: "media/mobi-cell/axonometric.webp", caption: "Axonometric view" },
        { type: "image", src: "media/mobi-cell/kitchen-slide.webp", caption: "Kitchen module on its slide" },
        { type: "image", src: "media/mobi-cell/solar-roof.webp", caption: "Lifting solar roof" }
      ],
      docs: [
        { title: "Poster", kind: "Poster · 2 versions", file: "Group8_Poster.pdf", size: "13.9 MB",
          view: { pages: "media/mobi-cell/poster", n: 2, w: 2200, h: 3113 } }
      ]
    },
    {
      id: "quantum-gates", title: "Quantum logic gates in cold-atom systems", org: "Sun Yat-sen University · Science Talent Program", date: "Dec 2021 – Dec 2022",
      summary: "A team survey of how quantum computers are built from ion traps, superconducting circuits and cold atoms. My part: cold atoms and Rydberg-atom gates.",
      tags: ["Research", "Linear algebra", "Quantum computing", "Atomic physics"],
      intro: [
        "A year-long project in Sun Yat-sen University's Science Talent Program. Our team of four surveyed how quantum simulation and computing are realized on different physical platforms: ion traps, superconducting circuits and cold atoms.",
        "I covered cold-atom systems: laser cooling, Bose–Einstein condensates, optical lattices and tweezer arrays, and how Rydberg atoms make two-qubit gates through the blockade effect."
      ],
      role: [
        "Studied how gates are realized in cold-atom systems, where laser pulses rotate an atom's internal state.",
        "Used matrix methods to model gate operations on qubit states.",
        "Presented the cold-atom and Rydberg-atom sections of the team's final talk."
      ],
      team: [
        { name: "Huang Yubang 黄裕邦", role: "Background and significance" },
        { name: "Huang Yuexi 黄悦溪", role: "Qubits, quantum gates, ion traps" },
        { name: "Lu Kailiang 陆恺亮", role: "Superconducting circuits, quantum algorithms" },
        { name: "Peng Sihao 彭思灏", role: "Cold-atom systems, Rydberg-atom simulation and gates", me: true }
      ],
      demos: [
        { id: "quantum-bloch", title: "One qubit, six gates",
          caption: "Single-qubit gates are rotations of the Bloch sphere; on a cold-atom qubit each one is a laser or microwave pulse of set length and phase. H, then Z, then H gives X. Drag the sphere to turn it." },
        { id: "quantum-rydberg", title: "Rydberg blockade",
          caption: "Drive two atoms toward a Rydberg state. Inside the blockade radius their interaction pushes the doubly excited state off resonance, so only one atom can be excited and the pair oscillates √2 times faster. That conditional behavior is what builds a controlled-Z gate." }
      ],
      media: [],
      docs: [
        { title: "Team presentation, my sections", kind: "Slides · 13 of 39 · Chinese", file: "多系统的量子模拟和计算.pptx", size: "20 MB",
          view: { pages: "media/quantum-gates/slides", n: 13, w: 1600, h: 901 } }
      ]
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
