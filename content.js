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
     Project pages show, in order: intro → my part, advisor and team → the
     report or poster (inline, swipe through the pages) → interactive models
     → project structure → photos → documents & code.
       intro      paragraphs under the title
       role       bullets: what I did (shown as "My part")
       team       [{name, email, me:true}] — email is optional
       advisors   [{name, email}] — advisor or instructor; experience items can
                  have it too. advisorLabel:"Instructor" changes the heading.
       demos      [{id, title, caption}] — id picks a built-in model from demos.js
       structure  the steps of the work, shown after the models. Each step:
                  {title, body:["paragraph with $inline TeX$", {tex:"display TeX"}],
                   results:[{v:"7.56 g", l:"what the number is"}], note:"...",
                   figs:[{src:"media/x/fig.webp", caption:"..."}]}
                  structureIntro: one sentence above the steps
       docs       documents & code. With "view" the pages can be read on the site;
                  without it the file is listed and visitors can request it.
                  feature:"The report" also shows that document inline after the team.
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
        { name: "Sihao Peng", email: "psihao@umich.edu", me: true },
        { name: "Chloé Tan", email: "chloe.tan@epfl.ch" },
        { name: "Jiheng Luan", email: "luanjiheng5620@gmail.com" },
        { name: "Ali El Malti", email: "ali.elmalti@epfl.ch" }
      ],
      advisorLabel: "Instructor", advisors: [{ name: "Youyi Bi", email: "" }],
      demos: [
        { id: "gap-cross", title: "Cross the gap",
          caption: "Drawn to the report's main dimensions (Figure 20): wheels L = 230 to 446 mm apart, legs that plant l0 = 84 mm inside the wheels, rope rods l4 = 120 mm outside them, a 2.8 kg vehicle and a 1.7 kg load. The vehicle stays up only while its center of mass, the crosshair, stays between the green supports on a table. A planted leg tilts it about 6°, which moves the center of mass back over the supports; the frames extend in a straight line, without the slide's bending. The frame masses and the tilt are this model's estimates. The rope tension and worm-gear torque update as the load moves. Play the plan (about 12× faster than the real 300 s), or drive it yourself: extend before winching the load back, or lift a leg too early, and it tips." },
        { id: "gap-check", title: "Check the design",
          caption: "The report's two sizing checks with its numbers as defaults. Rope and winch: the load hangs where two rope segments meet, so their tensions follow from its weight and the angle θ between them; the peak, 33 N at θ ≈ 150.7°, sets the worm-gear torque (T × 14 mm on the 28 mm drum) and the shear on each support rod (2T cos 18.5° for the 37° wrap). Move the load right next to a rod and the other segment goes slack, so the load hangs from one rope alone. Above each rod sits one of the two worm-gear motors with its 28 mm drum; each carries its own segment's tension, so its torque is that tension × 14 mm. The bars show how much of the 11 kg·cm rating each one uses as the load runs along the rope: the motor on the near side of the load works hardest, and both peak just off mid-span. Servo leg: the animation starts where Figure 23 does, with the foot just touching the table. The servo keeps turning counterclockwise, the 27 mm horn drives the 107 mm rod, and the foot pushes down, so the frame pivots up about the wheel axle while the wheel stays on the table. The moment balance about the wheel sets the force on the foot, F_link, and the geometry sets how much servo torque that takes at each angle: 4.4 kg·cm at contact (4.46 in the report's hand calculation), falling to zero after about 30° of turn, when the foot sits right under the leg's pivot and the pivot takes the load. By then the frame is up 4.6°. Before contact the servo only swings the light leg, so its torque there is close to zero. The TD8135 gives 32.7 kg·cm." }
      ],
      structureIntro: "The report follows the usual design path: requirements, concepts, an embodiment in six systems, the checks that sized them, and the crossing itself.",
      structure: [
        { title: "Requirements",
          body: [
            "The machine had to start inside 50 × 30 × 30 cm, cross a gap of at least 20 cm under full remote control, and stay stable the whole way. We wrote customer requirements (compact, long reach, steady, controllable, able to carry load, reversible) and turned them into measurable specifications: span, safety factor, control delay, load-to-weight ratio and extension range.",
            "A QFD matrix linked the two lists and ranked structural stability, extension and controllability as the most critical."
          ],
          results: [ { v: "50 × 29 × 25 cm", l: "folded size" }, { v: "4.5 kg", l: "total mass, with the 1.7 kg load" }, { v: "35 cm", l: "gap crossed, against 20 cm required" } ],
          figs: [ { src: "media/gap-crossing/contracted.webp", caption: "Folded to fit the size limit" } ] },
        { title: "From concepts to one modular design",
          body: [
            "We brainstormed scissor extensions, rails, two-body machines with separate supports, and compact one-body designs. Instead of picking one whole concept, we split the machine into four functions (the crossing strategy, extension, weight shifting and locomotion), compared mechanisms for each, and voted.",
            "The result combines the best of each: one body with a telescopic extension, a sliding counterweight and an active inclination system."
          ],
          figs: [ { src: "media/gap-crossing/cad.webp", caption: "SolidWorks assembly of the final design" } ] },
        { title: "Six systems in one body",
          body: [
            { list: [
              "<b>Frame:</b> front and rear frames of 6 mm PLA plates that carry the bending moment of the extended half.",
              "<b>Motion:</b> four 12 V N20 gear motors on the lower plates.",
              "<b>Extension:</b> a 250 mm linear actuator (60 N, 8 mm/s) pushes the frames apart while an aluminium slider carries the hanging half.",
              "<b>Inclination:</b> a servo-driven linkage forms a three-point support and tilts the frame to make up for its sag.",
              "<b>Load transfer:</b> two worm-gear motors wind a nylon rope between drums to move a 1.7 kg steel cube from end to end.",
              "<b>Cables:</b> two cable guides keep the wiring safe as the distance between the frames changes."
            ] },
            "Most parts are 3D-printed PLA at 50% infill; the slider, support rods and servo arms are aluminium 6061."
          ],
          figs: [ { src: "media/gap-crossing/explode.webp", caption: "Exploded view" } ] },
        { title: "Main dimensions",
          body: [
            "Every check starts from the fully extended machine at the widest gap it can cross. Measured on the CAD model (Figure 20):",
            { list: [
              "$M = 2.8$ kg for the vehicle and $m = 1.7$ kg for the load.",
              "$L = 446$ mm between the wheels at full extension and $l_0 = 84$ mm from a wheel to its planted leg, so the widest gap is $L - l_0 = 362$ mm.",
              "$l_3 = 223$ mm from mid-span to a wheel, $l_4 = 120$ mm from a wheel out to its rope rod, and $l_5 = 58.5$ mm from a wheel to the leg force in the servo check.",
              "$l_1 = 146$ mm, $l_2 = 187$ mm and $d_1 = d_2 = 110$ mm, as marked in the figure."
            ] },
            "The first model above is drawn to these numbers, and the second one reruns the checks below."
          ],
          results: [ { v: "362 mm", l: "widest gap, L − l0" }, { v: "446 mm", l: "wheel to wheel, fully extended" }, { v: "683 mm", l: "between the rope rods, D" } ],
          figs: [ { src: "media/gap-crossing/fig-dimensions.webp", caption: "Main dimensions (report Figure 20)" } ] },
        { title: "Will the frame hold?",
          body: [
            "With the center of mass placed mid-span, the hanging half of the machine loads the end of the slide bar with a shear force of 14 N (about $\\tfrac12Mg$) and a bending moment of 3.08 N·m. SolidWorks FEA under those loads puts the peak stress in the aluminium slider at 50.65 MPa, far below its 310 MPa, but a few points on the PLA upper plate pass the 42 MPa that PLA at 50% infill can take; most of the plate stays under 40 MPa.",
            "The bending the analysis predicts showed up on the real machine. That sag is why the inclination system exists: a planted leg tilts the frame up by a few degrees so the far wheel still meets the far table."
          ],
          results: [ { v: "14 N", l: "shear at the slide-bar end" }, { v: "3.08 N·m", l: "bending moment there" }, { v: "50.65 MPa", l: "peak in the aluminium slider, of 310" }, { v: "> 42 MPa", l: "hot spots on the PLA upper plate" } ],
          note: "The analysis recommends a thicker or reshaped upper plate to spread the stress.",
          figs: [ { src: "media/gap-crossing/fea.webp", caption: "Stress with the far side cantilevered (SolidWorks Simulation, Figure 21)" }, { src: "media/gap-crossing/fig-sag.webp", caption: "The same bending on the real machine (Figure 22)" } ] },
        { title: "Can the servo hold the leg down?",
          body: [
            "The servo is worst off when the force on the leg, the linkage angle and the lever arm on the servo all peak at once (Figure 23). Moments about the wheel give the force on the leg. At the joint where the 34 mm link, the 107 mm rod and the leg meet, the three forces balance (Lami's theorem), which gives the rod force. The 27 mm servo horn turns that into torque:",
            { tex: ["\\tfrac12Mg\\,l_3-mg\\,l_4-F_{\\text{link}}\\,l_5=0", "\\frac{F_{\\text{rod}}}{\\sin127^\\circ}=\\frac{F_{\\text{link}}}{\\sin117^\\circ}", "T_{\\max}=F_{\\text{rod}}\\times27\\ \\text{mm}\\times\\sin84.5^\\circ"] },
            "With the values above, $\\tfrac12Mg\\,l_3 = 3.06$ N·m and $mg\\,l_4 = 2.00$ N·m, so $F_{\\text{link}} = 1.06 / 0.0585 = 18.1$ N, $F_{\\text{rod}} = 16.3$ N and $T_{\\max} = 0.437$ N·m."
          ],
          results: [ { v: "4.46 kg·cm", l: "servo torque needed, against 32.7 kg·cm available" }, { v: "7.3×", l: "margin on the TD8135 servo" } ],
          figs: [ { src: "media/gap-crossing/fig-servo.webp", caption: "The linkage in the servo's worst case (Figure 23)" } ] },
        { title: "Moving the counterweight",
          body: [
            "The two worm-gear motors turn at the same speed in opposite directions, so the rope length between the support rods stays constant ($D=683$ mm, $R=706$ mm). The load sits where the two segments meet, and its weight sets both tensions. At mid-span each segment is $R/2 = 353$ mm, so the load hangs $\\sqrt{353^2-341.5^2} = 89$ mm below the rods, each segment is 14.7° off horizontal and $\\theta = 150.7^\\circ$:",
            { tex: "T=\\frac{mg}{2\\sin14.7^\\circ}=\\frac{16.7\\ \\text{N}}{0.506}\\approx33\\ \\text{N}" },
            "The MATLAB sweep along the whole run peaks at 33 N, just off mid-span, at the 150.6° the test video showed. That tension sets the drum torque, and the shear on each support rod, where the rope turns through 37°:",
            { tex: ["T_{\\text{motor}}=33\\ \\text{N}\\times14\\ \\text{mm}\\approx4.7\\ \\text{kg}\\cdot\\text{cm}", "V_{\\text{rod}}=2\\times33\\ \\text{N}\\times\\cos18.5^\\circ=62.6\\ \\text{N}"] },
            "An Arduino Mega takes commands over an HC-05 Bluetooth link. It drives the N20 motors and the actuator through L298N drivers and the worm-gear motors through TB6600 drivers, all from one 12 V battery with two 5 V converters."
          ],
          results: [ { v: "33 N", l: "peak rope tension, against 2,332 N allowed" }, { v: "62.6 N", l: "shear on each support rod" }, { v: "4.72 kg·cm", l: "worm-gear torque, against 11 kg·cm available" } ],
          figs: [ { src: "media/gap-crossing/fig-rope.webp", caption: "Rope tension along the run (Figure 26)" }, { src: "media/gap-crossing/fig-drum.webp", caption: "Support rod and 28 mm drum (Figure 25)" }, { src: "media/gap-crossing/fig-angle.webp", caption: "The 150.6° angle in the test (Figure 27)" } ] },
        { title: "Crossing in four phases",
          body: [
            { list: [
              "Load winched back, rear leg down, front frame extended over the gap.",
              "Both frames landed, counterweight winched across.",
              "Front leg down, rear frame retracted across.",
              "Across, legs up, driving on."
            ] },
            "On test day it crossed 35 cm with the 1.7 kg load in under 300 s. That is slow but steady, which was the point: we chose stability over speed. The parts cost ¥995 in total."
          ],
          figLayout: "row",
          figs: [ { src: "media/gap-crossing/phase1.webp", caption: "Phase 1" }, { src: "media/gap-crossing/phase2.webp", caption: "Phase 2" }, { src: "media/gap-crossing/phase3.webp", caption: "Phase 3" }, { src: "media/gap-crossing/phase4.webp", caption: "Phase 4" } ] },
        { title: "What we concluded",
          body: [ "The balance between structure and control decided how stable the crossing was, and early design choices fixed most of the reliability. Next time: fewer mechanisms, a stiffer frame, a smoother control strategy, and more reliable, faster parts with spares on hand." ] }
      ],
      media: [],
      docs: [
        { title: "Design report", kind: "Report · 24 pages", file: "VM250Report.pdf", size: "13.7 MB", feature: "The design report",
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
        { name: "Lixing Ding", email: "" },
        { name: "Chengling Jiang", email: "fireworks_579@sjtu.edu.cn" },
        { name: "Sihao Peng", email: "psihao@umich.edu", me: true },
        { name: "Shangrong Yang", email: "andy_yang2005@sjtu.edu.cn" }
      ],
      advisors: [],
      demos: [
        { id: "maglev-wake", title: "The image wake",
          caption: "Every instant of motion leaves a pair of opposite image dipoles in the plate, and the pairs sink at speed w. Slow down and each pair cancels itself; speed up and the wake flattens into a mirror image that pushes the magnet up. Switch to Kick to shove the magnet vertically: the wake records the bounce, and the lift pulls the magnet back." },
        { id: "maglev-design", title: "Size the lab train",
          caption: "The report's lab train from the side: magnets under a loaded chassis, a board between the drive coils, the plate below. It rolls on support wheels (this model's addition) that hold the magnets at the set gap until the eddy-current lift carries the whole weight, then floats higher. Press Start from rest to watch it lift off at the report's 1.7 m/s², or change the mass, the magnets, the gap or the plate. The defaults are the report's design: eight 0.01 A·m² magnets, 100 g, a 1.35 mm gap over 5 mm aluminium." }
      ],
      structureIntro: "The report builds one model, a magnetic dipole above a thin conducting plate, and then uses it for both the levitation and the propulsion of a lab-scale train.",
      structure: [
        { title: "Eddy currents in a thin plate",
          body: [
            "Inside a plate much thinner than the skin depth, Faraday's law and Ampère's law, taken around a loop that passes through the plate, combine into one equation for the vector potential parallel to the plate:",
            { tex: ["\\frac{\\partial}{\\partial t}\\big(A_\\parallel+A'_\\parallel\\big)=w\\,\\frac{\\partial A_\\parallel}{\\partial z}", "w=\\frac{2}{\\mu_0\\sigma\\delta}"] },
            "$A'$ is the magnet's potential and $A$ that of the eddy currents. The constant $w$ has the units of a speed and sets every speed scale that follows."
          ],
          results: [ { v: "8.4 m/s", l: "$w$ for a 5 mm aluminium plate" } ],
          figs: [ { src: "media/maglev/fig-contour.webp", caption: "The loop used for Ampère's law (report, Figure 1)" } ] },
        { title: "Images that sink into the plate",
          body: [
            "Following Reitz (1970), when the magnet jumps, the plate responds as if two image sources appeared below it: an opposite image of where the magnet was and a matching image of where it is. The images then sink at speed $w$, which is how the eddy currents decay:",
            { tex: ["A=f_1(x,y,\\zeta)-f_2(x,y,\\zeta)", "\\zeta=z+z_0+wt"] },
            "Smooth motion is a chain of tiny jumps, so a moving magnet trails a wake of image pairs. Model 1 draws this wake."
          ],
          figs: [ { src: "media/maglev/fig-image-jump.webp", caption: "The two images after one sudden jump (report, Figure 2)" }, { src: "media/maglev/fig-images-sketch.webp", caption: "The wake of image pairs behind a moving dipole (report, Figure 3)" } ] },
        { title: "Lift and drag from the wake",
          body: [
            "Adding up the force of every image pair, $\\mathbf F=\\nabla(\\mathbf m\\cdot\\mathbf B)$, and turning the sum into an integral gives closed forms at a steady speed $v$:",
            { tex: ["F_L=F_0\\left(1-\\frac{w}{\\sqrt{w^2+v^2}}\\right)", "F_D=F_0\\,\\frac{wv\\,(3w^2+8v^2)}{4w^4+11w^2v^2+4v^4}", "F_0=\\frac{3\\mu_0m^2}{32\\pi z_0^4}"] },
            "Lift rises with speed towards $F_0$, the pull of a perfect mirror image, while drag peaks at a low speed and then falls. A direct sum over 1,000 image pairs in MATLAB matches the closed forms."
          ],
          figs: [ { src: "media/maglev/fig-coefficients.webp", caption: "Lift (blue) and drag (red) coefficients against $r=v/w$ (report, Figure 4)" }, { src: "media/maglev/fig-validation.webp", caption: "Closed forms against the direct image sum (report, Figure 5)" } ] },
        { title: "Does the levitation hold after a kick?",
          body: [
            "A vertical kick breaks the steady pattern of images, so the force depends on the whole history of the motion and has no closed form. We simulated it directly: every time step adds two images and moves all of them down by $w\\,dt$, and the nearest 200 pairs are summed with the per-pair lift",
            { tex: "\\begin{aligned}\\Delta F_L=\\frac{\\mu_0m^2}{4\\pi}\\Big[\\,&15(2z_0+nw\\tau)^3\\Big(\\frac{1}{r_1^7}-\\frac{1}{r_2^7}\\Big)\\\\&-9(2z_0+nw\\tau)\\Big(\\frac{1}{r_1^5}-\\frac{1}{r_2^5}\\Big)\\Big]\\end{aligned}" },
            "At 60 m/s with $w=5$ m/s, a 0.3 m/s kick sets up an oscillation that keeps its amplitude: the lift always pulls the magnet back. With vertical damping it settles to the cruise height."
          ],
          results: [ { v: "60 m/s", l: "cruise speed" }, { v: "0.3 m/s", l: "vertical kick" }, { v: "200", l: "image pairs summed" } ],
          figs: [ { src: "media/maglev/fig-simulation.webp", caption: "Snapshot: the dipole (red) and its sinking images (report, Figure 6)" }, { src: "media/maglev/fig-oscillation.webp", caption: "Height and acceleration after the kick (report, Figure 7)" }, { src: "media/maglev/fig-damped.webp", caption: "The same kick with damping (report, Figure 8)" } ] },
        { title: "A lab-scale train",
          body: [
            "Eight 0.01 A·m² magnets under a 100 g chassis glide over a 5 mm aluminium plate. Setting the lift of all eight equal to the weight gives the speed needed to float at a gap $z_0$:",
            { tex: ["v_0=\\frac{2}{\\mu_0\\sigma\\delta}\\sqrt{\\frac{1}{\\left(1-kz_0^4\\right)^2}-1}", "k=\\frac{4\\pi Mg}{3\\mu_0m_0^2}"] },
            "Propulsion reuses the model. Three-phase coils on both sides of a vertical aluminium board make a travelling field, approximated by a row of dipoles 3 cm apart moving at $v_1=3lf$. Their pull against the drag of the magnets gives the equation of motion:",
            { tex: "\\begin{aligned}M\\frac{dv}{dt}=\\,&\\frac{30\\,\\mu_0m_1^2}{32\\pi z_1^4}K_D\\!\\Big(\\frac{v_1-v}{w}\\Big)\\\\&-\\frac{8\\,\\mu_0m_0^2}{32\\pi z_0^4}K_D\\!\\Big(\\frac{v}{w}\\Big)\\end{aligned}" }
          ],
          results: [ { v: "4.29 m/s", l: "lift-off speed at a 1.35 mm gap" }, { v: "≈ 700 Hz", l: "coil frequency" }, { v: "2.5 s", l: "to reach cruise speed" }, { v: "10.2 W", l: "drag power; about 100 W at 10% efficiency" } ],
          note: "Model 2 recomputes these numbers. It uses Reitz's thin-plate ratio $F_D/F_L=w/v$ for the drag, which gives about 8 W instead of 10.2 W.",
          figs: [ { src: "media/maglev/fig-design.webp", caption: "Design sketch: magnets under the chassis, coils beside a vertical board (report, Figure 9)" }, { src: "media/maglev/fig-coils.webp", caption: "Three-phase coil layout (report, Figure 10)" }, { src: "media/maglev/fig-speed.webp", caption: "Speed against time from the equation of motion (report, Figure 13)" } ] },
        { title: "What we concluded",
          body: [
            "One dipole-and-plate model explains lift and drag, shows that levitation survives a kick, and sizes a train that floats at about 4.3 m/s, reaches that speed in 2.5 s and needs roughly 100 W: small enough for a teaching lab.",
            "The weak points are the rough approximation of the coils by dipoles, a light train that is easy to disturb, and the energy that eddy currents always waste."
          ] }
      ],
      media: [
        { type: "bilibili", id: "BV1fXmcBQEY6", caption: "Validation run of the image-method simulation" }
      ],
      docs: [
        { title: "Project report", kind: "Report · 33 pages", file: "Vp260_Project.pdf", size: "1.9 MB", feature: "The report",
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
        { name: "Yihan Li", email: "" },
        { name: "Sihao Peng", email: "psihao@umich.edu", me: true },
        { name: "Zibo Wei", email: "" },
        { name: "Xiudong Zheng", email: "" },
        { name: "Tianqing Zheng", email: "" }
      ],
      advisors: [],
      demos: [
        { id: "coaster-loops", title: "Three loops, and one of yours",
          caption: "Ride each loop at its real size and watch the g-force the seat pushes on you. The circle jumps at the entry, the fitted clothoid ramps up, and the constant-aₙ loop keeps its centripetal part fixed at 2 g, so what you feel only changes as gravity turns around you. The green loop is yours: Shape sets how its curvature builds up from the entry to the top, as s^p, where 0 is a circle, 1 a clothoid like the Kanonen fit and 2 a sharper top. Set its height, width and speed over the top, and it rides the same way as the other three." },
        { id: "coaster-chain", title: "The train as point masses",
          caption: "The method from the report, drawn after my sketch. s is the distance along the track, measured from the top of the loop (s = 0) and positive in the direction of travel; the train's position is the s of its front, so its end is always 9.5 m behind. Cut the train into n point masses, Δs = 9.5/(n − 1) apart. Each one feels gravity's pull along the track, −g sin θ, where θ is the slope under it: the masses still climbing pull back (blue), the ones past the top pull forward (orange). The links keep the spacing fixed, so the train moves as one, with the average of those pulls as its acceleration. Drag n: with two masses the estimate is rough, and by about ten it sits on the continuous answer, the integral of Eq. 24, which works out to −g times the height difference between front and end, divided by 9.5 m. The train slows until its middle reaches the top (s = 4.75), then speeds up again: slowest for the middle seats, fastest for the front and back." },
        { id: "coaster-seat", title: "Where you sit",
          caption: "The Kanonen train as twenty point masses on the fitted loop, sharing one speed set by energy conservation and calibrated to the 1.3 s it takes to pass the top. Pick a seat to follow its g-force through the whole loop next to the front and back seats; tap the time chart to jump to a moment." }
      ],
      structureIntro: "The report follows one question through three loop shapes: how hard does the seat push on the rider, and how quickly does that change?",
      structure: [
        { title: "What a rider feels",
          body: [
            "Only two forces act on a rider: gravity and the push of the seat. The seat's push per unit mass is the apparent acceleration, and the g-force compares it with gravity:",
            { tex: ["\\mathbf a_{\\text{app}}=\\mathbf a_{\\text{tot}}-\\mathbf g", "G=\\frac{|\\mathbf a_{\\text{app}}|}{g}"] },
            "A comfortable loop keeps the peak of $G(t)$ low, changes it slowly and does not hold high values for long, so each design below is judged by its $G(t)$ curve."
          ] },
        { title: "The circle: Flip Flap Railway, 1895",
          body: [
            "Riders dropped about 12.5 m and entered a circle of radius 3.81 m. Energy conservation gives the speed at angle $\\phi$, and the seat supplies whatever the centripetal force needs beyond gravity:",
            { tex: ["v^2=v_0^2-2gr(1-\\cos\\phi)", "a_{\\text{app},n}=\\frac{v^2}{r}+g\\cos\\phi=\\frac{v_0^2}{r}-2g+3g\\cos\\phi"] },
            "Integrating $dt=r\\,d\\phi/v$ gives the angle through the Jacobi amplitude, so the whole ride has a closed form. With $v_0=\\sqrt{2gh_0}$:",
            { tex: "G(t)=\\Big|\\,4.56+3\\cos\\big[2\\,\\mathrm{am}(2.054\\,t,\\,0.781)\\big]\\Big|" }
          ],
          results: [ { v: "1 → 7.56 g", l: "jump at the instant of entry" }, { v: "7 years", l: "in service before it closed (1895–1902)" } ],
          figs: [ { src: "media/coaster/fig-flipflap-g.webp", caption: "G(t) through the circle, from the closed form (report, Figure 2)" } ] },
        { title: "The fix: let the curvature grow",
          body: [
            "A circle switches its curvature from 0 to $1/r$ at the entry, so $v^2\\kappa$ steps up and the jerk is infinite. A clothoid (Cornu spiral) instead grows its curvature linearly with arc length:",
            { tex: ["\\kappa(s)=k\\,s", "x(s)=\\int_0^s\\cos\\frac{ku^2}{2}\\,du", "y(s)=\\int_0^s\\sin\\frac{ku^2}{2}\\,du"] },
            "At a steady speed the centripetal acceleration then ramps up instead of stepping, and the jerk stays finite:",
            { tex: ["a_c=v^2\\kappa=v^2ks", "J=\\frac{da_c}{dt}=v^3k"] }
          ],
          figs: [ { src: "media/coaster/fig-clothoid.webp", caption: "A clothoid loop: the fitted Kanonen curve, mirrored at the top (report, Figure 5)" } ] },
        { title: "Measuring a real loop: Kanonen",
          body: [
            "All we had was one photo of the Kanonen train in its loop. We turned it into track coordinates in ImageJ, in three steps:",
            { ordered: true, list: [
              "Set the scale. The only length we knew in the photo was the train's, 9.5 m, and the train sits on a curve. So we traced it as a chain of straight segments, cart by cart and across each connector, and set ImageJ's scale so the whole chain measures 9.5 m. Laid end to end, the chain is the scale bar across the top of the screenshots.",
              "Trace the track. We clicked sample points along the inner rail, and the Kappa curvature plugin fitted an open B-spline through them. That gives a smooth, densely sampled curve in meters, with its curvature at every point, which we exported as coordinates.",
              "Fit the curve. We put the origin under the top of the loop, plotted the points and fitted Fresnel integrals to the right half of the loop, mirrored at the top:"
            ] },
            { tex: ["x(t)=a\\Big(\\int_0^t\\cos\\frac{\\pi u^2}{2}\\,du-c\\Big)", "y(t)=b\\Big(\\int_0^t\\sin\\frac{\\pi u^2}{2}\\,du-d\\Big)+h"] },
            "with $a=23.46$, $b=22.17$, $c=0.529$, $d=0.714$, $h=11.22$ m and $0\\le t\\le\\sqrt2$. The right half matches closely. The left half drifts because the camera faced the right side and the two halves are not in one plane."
          ],
          results: [ { v: "9.5 m", l: "train length used to set the scale" }, { v: "11.2 m", l: "height of the top in the fit" } ],
          figs: [ { src: "media/coaster/fig-imagej-scale.webp", caption: "Step 1, setting the scale: the train traced as straight segments that together measure 9.5 m (report, Figure 3). Photo: A.-M. Pendrill, Roller Coaster Database" },
            { src: "media/coaster/fig-imagej-kappa.webp", caption: "Step 2, tracing the track: the Kappa plugin's B-spline along the rail, with its curvature plot on the right (report, Figure 4)" },
            { src: "media/coaster/fig-fitted.webp", caption: "Step 3, the fit: traced track (dashed) and the fitted clothoid loop (report, Figure 6)" } ] },
        { title: "A train is not a point",
          body: [
            "A 9.5 m train cannot be one point: while its front is already over the top, its end is still climbing. We cut it into a chain of point masses and let the chain stand in for the continuous train (Model 2 animates this):",
            { ordered: true, list: [
              "Measure position along the track. $s$ is the distance along the track from the top of the loop, positive in the direction of travel; the train's position is the $s$ of its front, so the end sits at $s-9.5$. The front reaches the top at $s=0$, the middle at $s=4.75$ and the end at $s=9.5$.",
              "Cut the train into $n$ point masses of $M/n$, a fixed $\\Delta s=9.5/(n-1)$ apart. They sit on the data points of the fitted curve, whose parameter $t$ moves almost evenly along the track because $a\\approx b$: $ds\\approx\\frac{a+b}{2}\\,dt$. That is why the report labels the masses by $t$ ($t_{\\text{end}},\\dots,t_{\\text{front}}$).",
              "Each mass feels gravity's pull along the track, set by the slope $\\theta$ under it: back for masses still climbing, forward for those past the top.",
              "The links keep the spacing fixed, so the whole train shares one speed, and its acceleration is the average of the $n$ pulls. As $n$ grows, the average becomes an integral over the train."
            ] },
            { tex: ["a_i=-g\\sin\\theta_i\\approx -g\\sin\\frac{\\pi t_i^2}{2}", "a_t=\\frac1n\\sum_{i=1}^{n}a_i\\;\\xrightarrow{\\;n\\to\\infty\\;}\\;-\\frac{g}{t_{\\text{front}}-t_{\\text{end}}}\\int_{t_{\\text{end}}}^{t_{\\text{front}}}\\sin\\frac{\\pi u^2}{2}\\,du"] },
            "Since $\\sin\\theta\\,ds=dy$, the integral is just the height difference across the train, $a_t=-g\\,(y_{\\text{front}}-y_{\\text{end}})/9.5$: the train slows while its front is higher than its end and speeds up once the end is higher. It is slowest when its middle crosses the top and fastest when the front or the end does. With the curvature of the fitted curve at the top,",
            { tex: ["\\kappa=\\frac{|x'y''-x''y'|}{\\left(x'^2+y'^2\\right)^{3/2}}=0.195\\ \\text{m}^{-1}", "a_n=v^2\\kappa", "G=\\frac{\\sqrt{a_n^2+a_t^2}}{g}"] }
          ],
          results: [ { v: "8.43 m/s", l: "front or back seat at the top" }, { v: "6.18 m/s", l: "middle seat at the top" }, { v: "1.56 g", l: "front and back seats" }, { v: "0.63 g", l: "middle seat" } ],
          note: "This $G$ is the size of the train's acceleration and leaves out gravity. What the seat actually pushes with at the top is $(v^2\\kappa-g)/g$, which Model 3 shows: positive at the ends of the train, slightly negative in the middle. The models also use the exact curvature of the fitted curve at the top, $\\kappa=\\pi\\sqrt2\\,b/a^2=0.179\\ \\text{m}^{-1}$.",
          figs: [ { src: "media/coaster/fig-sketch.webp", caption: "Sketch of the point-mass train going over the top" }, { src: "media/coaster/fig-acceleration.webp", caption: "Tangential acceleration against the train's position over the top (report, Figure 7)" } ] },
        { title: "Our design: hold the normal acceleration constant",
          body: [
            "For the centripetal acceleration $v^2\\kappa$ to stay at a fixed $a_n$, the curvature has to follow the speed, which energy conservation ties to height:",
            { tex: "\\kappa(s)=\\frac{a_n}{v(s)^2}=\\frac{a_n}{v_0^2+2g\\,\\big(y_0-y(s)\\big)}" },
            "With $\\theta'=\\kappa$, $x'=\\cos\\theta$ and $y'=\\sin\\theta$ this is a coupled nonlinear system. We stepped it with forward Euler in MATLAB and checked the curvature against Mathematica:",
            { tex: ["\\theta_{n+1}=\\theta_n+\\kappa(y_n)\\,\\Delta s", "x_{n+1}=x_n+\\cos\\theta_n\\,\\Delta s", "y_{n+1}=y_n+\\sin\\theta_n\\,\\Delta s"] }
          ],
          results: [ { v: "15 m/s", l: "entry speed $v_0$" }, { v: "2 g", l: "target $a_n$" }, { v: "0.1 m", l: "step $\\Delta s$" } ],
          figs: [ { src: "media/coaster/fig-constg-loop.webp", caption: "Simulated constant-$a_n$ loop (report, Figure 9)" }, { src: "media/coaster/fig-constg-curvature.webp", caption: "Curvature peaks where the track is highest and the train slowest (report, Figure 10)" } ] },
        { title: "What we concluded",
          body: [
            "The circle's g-force jumps at the entry: 7.56 g for the Flip Flap. A clothoid turns the jump into a ramp with finite jerk. Holding $a_n$ constant removes the change in the centripetal part altogether and gives a teardrop like real loops: wide at the base, tight at the top.",
            "A perfectly constant loop may also be a dull one, so the report ends with a teardrop that lets the g-force change slowly between the bottom and the top."
          ] }
      ],
      media: [],
      docs: [
        { title: "Project report", kind: "Report · 24 pages", file: "285_Project.pdf", size: "12 MB", feature: "The report",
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
        { name: "Chengling Jiang", email: "fireworks_579@sjtu.edu.cn" },
        { name: "Sihao Peng", email: "psihao@umich.edu", me: true },
        { name: "Shangrong Yang", email: "andy_yang2005@sjtu.edu.cn" }
      ],
      advisors: [{ name: "Zijie Qu", email: "zijie.qu@sjtu.edu.cn" }],
      demos: [
        { id: "elevator-climb", title: "Where everything sits, and the ride up",
          caption: "The chart is the net pull on 1 kg in the frame that turns with Earth: gravity minus the centrifugal push. It is zero at geostationary orbit, so the station floats there. The climber can cut its engines once its kinetic energy covers the shaded area left to climb, and past GEO the pull turns outward, so the counterweight at 90,000 km keeps the tethers taut. Press Play for the 19-hour trip next to a rocket." },
        { id: "elevator-fluid", title: "Will you black out?",
          caption: "At 100 m/s² the column of blood between heart and head weighs eleven times what it does on the ground. Fill the cabin with a liquid close to the density of blood and the pressure outside the body cancels most of it." }
      ],
      structureIntro: "The paper follows one carriage from the equator to the station and asks four questions: where each part has to be, what a trip costs, whether the tethers hold, and whether the passengers do.",
      structure: [
        { title: "Where everything sits",
          body: [
            "The base sits on the equator and the station in geostationary orbit (GEO), where one orbit takes exactly one day, so the station stays above the base. In the frame that turns with Earth, a kilogram on the tether feels gravity inward and a centrifugal push outward. Together they form one effective potential:",
            { tex: ["V(r)=-\\frac{GM}{r}-\\frac{1}{2}\\,\\omega^2r^2", "V'(r_{\\text{GEO}})=0\\ \\Rightarrow\\ r_{\\text{GEO}}=\\sqrt[3]{GM/\\omega^2}"] },
            "Below GEO the net pull points down, so anything on the tether must be lifted. Above GEO it points outward, so a counterweight placed far beyond the station pulls the tethers taut."
          ],
          results: [ { v: "35,786 km", l: "station height (GEO)" }, { v: "90,000 km", l: "counterweight height" }, { v: "150 × 150 × 15 m", l: "carriage, with 8 rocket engines" } ] },
        { title: "The ride, and where the engines stop",
          body: [
            "The carriage rises in four stages: a jerk of 7 m/s³ up to 100 m/s², a constant 100 m/s² to the top of the troposphere at 10 km, a cruise, and a coast with the engines off. The Coriolis force is always sideways to the motion and does no work, so in the coast the effective energy is conserved. The engines can stop where the cruise speed exactly covers the climb that is left:",
            { tex: "V(r_{\\text{GEO}})=V(r_{\\text{close}})+\\tfrac12\\,v_2^2" },
            "The coast itself was integrated numerically under $F(r)=-GMm/r^2+m\\omega^2r$, the slope of the same potential."
          ],
          results: [ { v: "1.35 km/s", l: "cruise speed $v_2$, reached after 21 s" }, { v: "26,060 km", l: "engines off ($r_{\\text{close}}=32{,}440$ km)" }, { v: "≈ 19 h", l: "the whole trip: 5.4 h of cruise, about 14 h of coast" } ] },
        { title: "Energy and payload against a rocket",
          body: [
            "No method can spend less per kilogram than the change in mechanical energy between the ground and the station:",
            { tex: "E_{\\min}=\\tfrac12v_{\\text{GEO}}^2-\\frac{GM}{r_{\\text{GEO}}}+\\frac{GM}{R}=5.79\\times10^7\\ \\text{J/kg}" },
            "A Falcon Heavy delivers 1/55 of its launch mass to the transfer orbit, while payload is 52% of the carriage's mass. With 30% efficient engines in both:",
            { tex: ["E_{\\text{rocket}}\\approx\\frac{55\\,E_{\\min}}{0.3}=1.06\\times10^{10}\\ \\text{J/kg}", "E_{\\text{elevator}}\\approx\\frac{E_{\\min}}{0.52\\times0.3}=3.70\\times10^8\\ \\text{J/kg}"] },
            "The rocket is faster, half the period of a Hohmann transfer orbit, but it carries far less on each trip."
          ],
          results: [ { v: "≈ 29 ×", l: "less energy per kg by elevator" }, { v: "5.2 h vs 19 h", l: "trip time, rocket vs elevator" }, { v: "0.71 vs 814 kg/s", l: "payload delivered per second" } ] },
        { title: "Loads on a tether",
          body: [
            "Each of the four carbon-nanotube tethers, 1 m in radius, is treated as an Euler beam. Sideways it carries wind below 50 km, taking a 130 m/s jet stream as the worst case, and its share of the Coriolis force on the climbing carriage:",
            { tex: ["q_{\\text{wind}}=\\tfrac12\\,\\rho_{\\text{air}}(h)\\,v_{\\max}^2\\,C_d\\,\\frac{dA}{dh}", "q_c=\\tfrac14\\cdot2\\omega\\,v(h)\\,\\frac{dm}{dh}"] },
            "Along its length the counterweight pulls with the same tension $T$ everywhere. Balancing moment, shear, side load and tension on a slice $dh$ gives the beam equation, and the curvature gives the bending stress at the surface:",
            { tex: ["EI\\,\\frac{d^4w}{dh^4}-T\\,\\frac{d^2w}{dh^2}=q", "\\sigma_{\\text{bend}}=E\\,r\\,\\frac{d^2w}{dh^2}"] }
          ],
          figs: [ { src: "media/space-elevator/fig-freebody.webp", caption: "A slice of the tether: how it bends (left) and every force on it (right) (paper, Figure 2)" } ] },
        { title: "How heavy the counterweight must be",
          body: [
            "At 90,000 km the counterweight's centrifugal push beats its weight, and the difference is the tension it puts on the tether:",
            { tex: ["T=M_{\\text{eff}}\\Big(\\omega^2(H+R)-\\frac{GM}{(H+R)^2}\\Big)", "T=0.4695\\ \\text{m/s}^2\\times M_{\\text{eff}}"] },
            "More tension keeps the tether straighter and cuts the bending stress. In MATLAB we placed the side load at every height in turn, solved the beam equation by finite differences with both ends clamped, and kept the worst total stress $\\sigma_{\\text{axial}}+\\sigma_{\\text{bend}}$ for each counterweight mass."
          ],
          results: [ { v: "4.75 × 10⁷ kg", l: "least counterweight per tether with carbon nanotubes" }, { v: "(18 m)³", l: "that mass as a block of steel" }, { v: "1.16 × 10⁹ kg", l: "needed with high-strength steel tethers, 24 times more" } ],
          figs: [ { src: "media/space-elevator/fig-stress-nanotube.webp", caption: "Worst stress against counterweight mass for carbon nanotube (paper, Figure 3a)" }, { src: "media/space-elevator/fig-stress-steel.webp", caption: "The same for high-strength steel (paper, Figure 3b)" } ] },
        { title: "Keeping the passengers conscious",
          body: [
            "Treat the body as a 1 m column of blood. On the ground the pressure difference from head to foot is $\\rho g l$. At 100 m/s² it is eleven times larger, which drains blood from the brain. Immersed in water, the pressure outside the body cancels most of it:",
            { tex: ["\\Delta P=\\rho_{\\text{body}}\\,a'\\,l", "\\Delta P_{\\text{water}}=(\\rho_{\\text{body}}-\\rho_0)\\,a'\\,l"] }
          ],
          results: [ { v: "1.05 × 10⁴ Pa", l: "on the ground" }, { v: "1.16 × 10⁵ Pa", l: "at 100 m/s², no fluid" }, { v: "5.5 × 10³ Pa", l: "at 100 m/s², immersed in water" } ] },
        { title: "What we concluded",
          body: [
            "Run long enough to repay its construction, the elevator moves payload with about 29 times less energy per kilogram and over 1,000 times more payload per second than rockets, and it can leave at any time. Carbon-nanotube tethers hold with a modest counterweight, while steel would need 24 times more and still run close to failure. Fluid immersion protects passengers in this simple model, but organs of different densities and breathing in the fluid remain open problems."
          ] }
      ],
      media: [],
      docs: [
        { title: "Project paper", kind: "Paper · 20 pages", file: "Vp160_Project.pdf", size: "0.9 MB", feature: "The paper",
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
      summary: "Two rounds of the design-thinking loop for one client: we interviewed a 7-year-old, found what he loved, and built a project-based Lego engineering activity around it.",
      tags: ["Design thinking", "Project-based learning", "Education"],
      intro: [
        "A course project on creativity, run as a design-thinking loop around one client: a 7-year-old who loved tanks but found school maths dull. Each round opens up and narrows down twice. Empathy gathers everything about him and the definition commits to his real need; ideation spreads out over many activities and the prototype commits to one. Then a test sends us around again.",
        "Over two rounds the activity became a controllable cannon for a Lego KV tank that he designed, built and explained himself. Along the way we read how creativity works, applied it to the design, and saw what cultivates it, in him and in ourselves."
      ],
      role: [
        "Led the interview in a peer-like, conversational style and kept the conversation positive.",
        "Wrote two of the six problem statements in the Define stage.",
        "Turned our prototype into a stage-by-stage experience map, and proposed one long project with a competition at the end.",
        "Designed most of the first test session, bought the materials, and taught the software design (Lego Studio), rough-prototype and research parts.",
        "In the second test, built alongside him as a friend and brought him to a live robot contest."
      ],
      team: [
        { name: "Daolin Li", email: "" },
        { name: "Judy Yu", email: "" },
        { name: "Sihao Peng", email: "psihao@umich.edu", me: true }
      ],
      advisors: [],
      demos: [
        { id: "creativity-flow", title: "The design-thinking loop: diverge, then converge",
          caption: "Each diamond first opens up (diverge) and then narrows to a decision (converge). Step through both rounds: the first test showed the activity was too hard in places, so we went back to empathy, sharpened the definition and built a second prototype." }
      ],
      structureIntro: "We studied creativity three ways at once: what the research says it is, how to apply it when designing for someone else, and what actually helps it grow, in our client and in ourselves.",
      structure: [
        { title: "Understanding creativity",
          body: [
            "The course paired the project with seven chapters of the <i>Cambridge Handbook of Creativity</i>. The ideas we leaned on most:",
            { list: [
              "<b>Four P's and Four C's.</b> Creativity seen as person, process, press (the environment) and product, and as growth from mini-c, a personal insight, to little-c, everyday creativity that others can see.",
              "<b>Enhancing creativity.</b> Redefine problems, challenge assumptions, allow mistakes, give time to think, role-model creativity and reward creative ideas, plus de Bono's CoRT thinking tools.",
              "<b>Motivation.</b> Intrinsic motivation outlasts rewards, a supportive setting matters (Amabile), and small successes build self-efficacy.",
              "<b>Emotion and personality.</b> Positive emotion feeds ideas, frustration has to be managed, and openness to experience makes trying new things easier.",
              "<b>Flow.</b> Engagement peaks when the challenge matches the skill: too hard brings anxiety, too easy brings boredom."
            ] }
          ],
          refsNote: "Chapters of J. C. Kaufman & R. J. Sternberg (Eds.), <i>The Cambridge Handbook of Creativity</i>, 2nd ed., Cambridge University Press, 2019:",
          refs: [
            "Kaufman, J. C., & Glăveanu, V. P. A review of creativity theories: What questions are we trying to answer? (ch. 2)",
            "Plucker, J. A., Makel, M. C., & Qian, M. Assessment of creativity (ch. 3)",
            "Sternberg, R. J. Enhancing people's creativity (ch. 5)",
            "Ward, T. B., & Kolomyts, Y. Creative cognition (ch. 9)",
            "Ivcevic, Z., & Hoffmann, J. Emotions and creativity: From process to person and product (ch. 13)",
            "Feist, G. J. The function of personality in creativity: Updates on the creative personality (ch. 17)",
            "Hennessey, B. A. Motivation and creativity (ch. 18)"
          ] },
        { title: "Applying it: a loop that diverges, then converges",
          body: [
            "Design thinking alternates between opening up and narrowing down. Empathize and Define are the first pair: take in everything about the client, then commit to the needs that matter. Ideate and Prototype are the second: spread out over many possible activities, then build one. Testing checks the result against the real child and starts the next round.",
            "Our Define notes describe the phase as convergent, many problems and insights fixed into one statement, yet we kept six statements as long as each stayed close to his needs. The model above walks through both rounds."
          ] },
        { title: "Round 1: empathize and define",
          body: [
            "We interviewed him through play in a park: basketball, a model boat in a fountain, a broken floor tile he pieced back together like a puzzle. The relaxed setting was itself one of the lessons, Amabile's supportive environment. He loved Lego, tanks and remote-control toys, found maths boring, and kept inventing new strategies at the hoop.",
            "We turned what we saw into six problem statements, for example that he needs interdisciplinary learning that ties his love of tanks to his studies. I wrote two of them: he needs help turning ideas into working builds, and with scaffolding his age is no barrier to advanced knowledge."
          ],
          results: [ { v: "6", l: "problem statements from one interview" } ] },
        { title: "Round 1: ideate, prototype, test",
          body: [
            "Brainstorming spread out over a tank maths story, a maths hunt at a transport museum, mentors, mini-competitions and weekly goals, then converged on one project: design a cannon for a Lego tank, research it, build it and show it.",
            "We laid the project out on a hand-drawn experience map. The columns are the project-based-learning stages; the rows are the Four P's: what the setting offers (press), what we do (process), which of Sternberg's tips apply, and the emotional path we expected him to take (person).",
            "The first test went partly wrong. The tank video thrilled him and he drew the mechanisms, but the long driving question and the new concepts confused him."
          ],
          figs: [ { src: "media/rediscover-creativity/fig-experience-map.webp", caption: "Our experience map: stages across, the Four P's down, and the expected emotional path along the bottom" } ] },
        { title: "Round 2: back to empathy",
          body: [
            "The test sent us around the loop again. Re-empathizing with what we had seen, we amended the problem statement around two words, self-efficacy and publication. Flow theory explained his frustration: the challenge had been far above his skill. Prototype II changed four things:",
            { list: [
              "Scaffolding in three steps: we build while explaining, he tries with help, then he does it alone.",
              "Smaller goals and a flexible schedule to keep him in the flow channel.",
              "Publication: a friendly competition judged on creativity, function and effort, then presenting his cannon to his family.",
              "Reflection afterwards: what he liked, what he would change, what he learned."
            ] }
          ],
          figs: [ { src: "media/rediscover-creativity/fig-whiteboard.webp", caption: "Reworking the problem statement: self-efficacy and flow, and publishing his work (Prototype II)" } ] },
        { title: "Round 2: the test that worked",
          body: [
            "We dropped the fixed goal and the competition for one broad goal: finish the cannon with motors and mount it on the tank, with help only when needed. He destroyed and rebuilt his cannon again and again in a state of flow, found and fixed problems himself, and explained his design to others, a step from mini-c towards little-c. Afterwards I took him to a live robot contest to compare his tank with the robots."
          ] },
        { title: "Cultivating creativity, in him and in us",
          body: [
            "For him, creativity grew from interest, a manageable challenge and an audience: the tank gave the work meaning, the scaffolding kept him in flow, and explaining his design made his ideas visible.",
            "For us, the loop itself was the lesson. Our first prototype carried our own assumptions about what he knew and liked, and only testing exposed them. In my own evaluation I noticed that I often pushed back on teammates' ideas; when I held back and invited them instead, our discussions became more creative. That is openness to experience, applied to ourselves."
          ] }
      ],
      media: [
        { type: "image", src: "media/rediscover-creativity/tank.webp", caption: "The Lego KV tank with its motorized cannon" }
      ],
      featureTitle: "Poster and test reports",
      docs: [
        { title: "Project poster", kind: "Poster · A1", file: "Poster_Creativity_7_years_old_v2.pdf", size: "12.4 MB", feature: "Poster",
          view: { pages: "media/rediscover-creativity/poster", n: 1, w: 3000, h: 2119 } },
        { title: "Interview proposal", kind: "PDF · 4 pages", file: "Proposal - Interviewing a 7-year-old boy.pdf", size: "0.7 MB" },
        { title: "Empathy & interview", kind: "PDF · 9 pages", file: "Empathy & interview - Documentation and Evaluation.pdf", size: "0.4 MB" },
        { title: "Define & ideate", kind: "PDF · 15 pages", file: "Define & Ideate - Documentation and Evaluation_version 2.pdf", size: "0.1 MB" },
        { title: "Prototype I", kind: "PDF · 10 pages", file: "Prototype I_ Documentation & Evaluation.pdf", size: "0.7 MB" },
        { title: "Prototype II", kind: "PDF · 8 pages", file: "Prototype II_ Documentation & Evaluation.pdf", size: "1.2 MB" },
        { title: "Test I", kind: "Report · 13 pages", file: "Test I_ Documentation & Evaluation.pdf", size: "1.9 MB", feature: "Test I",
          view: { pages: "media/rediscover-creativity/test1", n: 13, w: 1240, h: 1753 } },
        { title: "Test II", kind: "Report · 7 pages", file: "Test II_ Documentation & Evaluation.pdf", size: "2.2 MB", feature: "Test II",
          view: { pages: "media/rediscover-creativity/test2", n: 7, w: 1240, h: 1753 } }
      ],
      docsNote: "These documents describe a child, so the originals are shared on request only. In the poster and the test reports shown above he is called Jay."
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
        { name: "Lesi Liu", email: "" },
        { name: "Jiheng Luan", email: "luanjiheng5620@gmail.com" },
        { name: "Sihao Peng", email: "psihao@umich.edu", me: true },
        { name: "Shangrong Yang", email: "andy_yang2005@sjtu.edu.cn" }
      ],
      advisorLabel: "Instructor", advisors: [{ name: "Mian Li", email: "" }, { name: "Yang Liu", email: "" }, { name: "Irene Wei", email: "" }],
      demos: [
        { id: "vision-track", title: "Track the ball",
          caption: "Left: what the camera sees and the color mask the pipeline keeps. Right: top view. Hold a position: the mecanum base slides to the side of the ball and the distance you pick. Follow the ball: the body turns until it lines up with the camera, so the ball stays in the middle of the picture, and drives in or out to keep the distance. Drag the ball faster than the vehicle can go to see tracking break." }
      ],
      structureIntro: "From a problem to a tested prototype: what the vehicle has to do, how it sees, how it moves, what it carries, and how well it tracked.",
      structure: [
        { title: "The problem",
          body: [
            "Working on something that moves usually means stopping it first, and holding a position next to a moving object by hand is slow, imprecise and sometimes dangerous. Camera drones such as DJI's can follow a target, but they struggle to film from low down and cannot carry much.",
            "Our answer is a ground vehicle that keeps a set position relative to a moving target, with a connector for expansion kits."
          ] },
        { title: "How it sees",
          body: [
            "An OpenMV camera on a servo gimbal finds the target by color and shape, reports where it sits in the frame and measures its distance $d$. The Arduino turns the gimbal to keep the target centered, so the gimbal angle $\\theta$ is the target's bearing. Together they place the target relative to the vehicle:",
            { tex: "\\mathbf r=d\\,(\\cos\\theta,\\ \\sin\\theta)" }
          ],
          figs: [ { src: "media/vision-vehicle/cad-main.webp", caption: "Main assembly: gimbal, camera, Arduino and mecanum chassis" } ] },
        { title: "How it moves",
          body: [
            "The Arduino compares $\\mathbf r$ with the position it was asked to hold and drives four mecanum wheels through motor drivers. Mecanum wheels move the chassis sideways and diagonally without turning it, so the vehicle can hold a position on any side of the target.",
            "We split the build into four tasks: the vehicle and its circuit, the camera settings for a chosen target, serial communication between camera and Arduino, and the algorithm that keeps the relative position."
          ] },
        { title: "One platform, three jobs",
          body: [ "Expansion kits turn the tracker into different tools. We built prototypes for filming from a low angle, carrying cargo, and putting out small fires." ],
          figLayout: "row",
          figs: [ { src: "media/vision-vehicle/proto-filming.webp", caption: "Filming module" }, { src: "media/vision-vehicle/proto-carrying.webp", caption: "Cargo module" }, { src: "media/vision-vehicle/proto-extinguishing.webp", caption: "Extinguisher module" } ] },
        { title: "Validation",
          body: [ "We tested tracking with a red ball as the target. Within half a meter, turning at up to 30°/s and moving at up to 0.25 m/s, the vehicle tracked it steadily in 80% of the runs." ],
          results: [ { v: "80%", l: "of runs tracked steadily" }, { v: "< 0.5 m", l: "target range" }, { v: "≤ 0.25 m/s", l: "target speed" }, { v: "≤ 30°/s", l: "turning speed" } ] },
        { title: "What we concluded",
          body: [ "The vehicle identifies a target, tracks it, holds several relative positions and carries different kits. Next would be any angle and distance, targets that move freely, and a remote control to change the relative position on the fly." ] }
      ],
      media: [
        { type: "model", src: "models/vehicle.stl", placeholder: "vehicle", caption: "3D model. Placeholder until the SolidWorks export is added." }
      ],
      featureTitle: "Poster and slides",
      docs: [
        { title: "Project poster", kind: "Poster · A4", file: "Poster Team8.pdf", size: "0.9 MB", feature: "Poster",
          view: { pages: "media/vision-vehicle/poster", n: 1, w: 1800, h: 2546 } },
        { title: "Symposium presentation", kind: "Slides · 17 of 21", file: "Symposium Presentation.pptx", size: "9.1 MB", feature: "Slides",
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
        { name: "Bangyu Zou", email: "" },
        { name: "Sihao Peng", email: "psihao@umich.edu", me: true },
        { name: "Yanlin Chen", email: "" },
        { name: "Yihang Wang", email: "" }
      ],
      advisors: [],
      demos: [
        { id: "mobi-modes", title: "Unfold it",
          caption: "A block model of the poster's three modes (driving and working; cooking, showering and resting; sleeping), 480 × 192 × 192 cm folded. Pick a mode and drag to look around. The real model will replace these blocks." }
      ],
      structureIntro: "A green-architecture design: who it is for, how it transforms, and what makes it low-carbon.",
      structure: [
        { title: "Who it is for",
          body: [ "Young workers who commute a long way, often 90 minutes by subway, because rent near work is out of reach. MOBI-CELL is meant as transitional housing, not a permanent home in a car: it reuses idle electric cars and empty parking spaces to cut commutes and ease the shortage of affordable housing." ] },
        { title: "A shelter that folds into the car",
          body: [ "The unit is built around an electric car without changing the car's structure. When parked, support legs steady it; every structure retracts again for driving." ],
          results: [ { v: "480 × 192 × 192 cm", l: "folded, ready to drive" }, { v: "3", l: "modes" } ],
          figs: [ { src: "media/mobi-cell/axonometric.webp", caption: "Axonometric view of the whole unit" } ] },
        { title: "Three modes",
          body: [ { list: [
            "<b>Mode 1, driving and working:</b> everything retracted.",
            "<b>Mode 2, cooking, showering and resting:</b> the rear kitchen compartment slides out and the solar roof lifts.",
            "<b>Mode 3, sleeping:</b> a fold-out unit becomes a bed and a shower, with a multi-mode water tank."
          ] } ],
          figLayout: "row",
          figs: [ { src: "media/mobi-cell/mode1.webp", caption: "Mode 1: driving and working" }, { src: "media/mobi-cell/mode2.webp", caption: "Mode 2: kitchen out, solar roof up" }, { src: "media/mobi-cell/mode3.webp", caption: "Mode 3: sleeping" } ] },
        { title: "Modules inside",
          body: [ { list: [
            "<b>Kitchen:</b> an induction cooktop with a built-in water supply and automatic waste-water collection, next to a height-adjustable table.",
            "<b>Shower:</b> retracts flush into its panel box and pulls out with curtains for privacy.",
            "<b>Bed:</b> folds out for the night.",
            "<b>Water:</b> a multi-mode tank harvests rainwater and recycles grey water."
          ] } ],
          figs: [ { src: "media/mobi-cell/kitchen-slide.webp", caption: "Kitchen module on its slide" } ] },
        { title: "Low-carbon energy",
          body: [ "Two sources: the car's charging supplies the main power, and the lifting solar roof runs the lights, the electronics and the expansion mechanisms." ],
          figs: [ { src: "media/mobi-cell/solar-roof.webp", caption: "Lifting solar roof" } ] }
      ],
      media: [],
      docs: [
        { title: "Poster", kind: "Poster", file: "Group8_Poster.pdf", size: "13.9 MB", feature: "The poster",
          view: { pages: "media/mobi-cell/poster", n: 1, w: 2200, h: 3113 } }
      ]
    },
    {
      id: "quantum-gates", title: "Quantum logic gates in cold-atom systems", org: "Sun Yat-sen University · Science Talent Program", date: "Dec 2021 – Dec 2022",
      summary: "How Rydberg atoms turn the blockade effect into two-qubit gates. My part of a team survey of quantum computing on ion traps, superconducting circuits and cold atoms.",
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
        { name: "Huang Yubang 黄裕邦", email: "" },
        { name: "Huang Yuexi 黄悦溪", email: "" },
        { name: "Lu Kailiang 陆恺亮", email: "" },
        { name: "Peng Sihao 彭思灏", email: "psihao@umich.edu", me: true }
      ],
      advisors: [{ name: "Ze-Liang Xiang", email: "" }],
      demos: [
        { id: "quantum-bloch", title: "One qubit, six gates",
          caption: "Single-qubit gates are rotations of the Bloch sphere; on a cold-atom qubit each one is a laser or microwave pulse of set length and phase. H, then Z, then H gives X. Drag the sphere to turn it. Model 3 uses H and Z again, around the Rydberg pulses." },
        { id: "quantum-rydberg", title: "Rydberg blockade",
          caption: "Drive two atoms toward a Rydberg state. Inside the blockade radius their interaction pushes the doubly excited state off resonance, so only one atom can be excited and the pair oscillates √2 times faster. The phase circles show the same thing as rotation: the arrow turns from the ground state at the bottom to the Rydberg state at the top and back, and the pair's arrow turns √2 times faster. Every full turn brings the ground state back with a minus sign, a phase of π, which is what Model 3 uses. Move the atoms apart and the pair leaves its circle, because both atoms can now be excited. Whether one atom can be excited depends on the other: Model 3 turns that condition into a gate." },
        { id: "quantum-cnot", title: "From blockade to a CNOT",
          caption: "Pick an input and press Play, or drag the slider to step through. The Hadamard and Z gates are the single-qubit gates from Model 1; the three laser pulses in the middle are where the blockade from Model 2 does its work. A 2π pulse normally gives the target a minus sign, but while the control sits in the Rydberg state the blockade stops the target from moving, so it misses that sign. The sign then depends on the control: a controlled-Z, and between two Hadamards a CNOT. The two grids below compare all four inputs with the blockade on and off: with it, |10⟩ and |11⟩ swap; without it, the same pulses leave every input where it started." }
      ],
      structureIntro: "My half of the team's talk, from the basics of qubits to how cold atoms become qubits and how Rydberg atoms entangle them.",
      structure: [
        { title: "Qubits and gates",
          body: [
            "A classical bit is 0 or 1; a qubit can be any superposition of the two, and two qubits live in the tensor product of their spaces. Some two-qubit states, such as the Bell states, cannot be written as a product at all: they are entangled.",
            { tex: ["|\\psi\\rangle=\\alpha|0\\rangle+\\beta|1\\rangle,\\quad |\\alpha|^2+|\\beta|^2=1", "\\frac{|00\\rangle+|11\\rangle}{\\sqrt2}\\neq\\big(a|0\\rangle+b|1\\rangle\\big)\\otimes\\big(c|0\\rangle+d|1\\rangle\\big)"] },
            "Gates are unitary matrices. Single-qubit gates rotate the state; two-qubit gates such as CNOT create entanglement:",
            { tex: ["H=\\frac{1}{\\sqrt2}\\begin{pmatrix}1&1\\\\1&-1\\end{pmatrix}", "X=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}", "\\text{CNOT}=\\begin{pmatrix}1&0&0&0\\\\0&1&0&0\\\\0&0&0&1\\\\0&0&1&0\\end{pmatrix}"] }
          ],
          results: [ { v: "HZH = X", l: "gates compose by matrix multiplication (Model 1)" } ] },
        { title: "Four ways to build a qubit",
          body: [ "The team compared four platforms: quantum dots; ion traps, where single ions held by electric fields serve as qubits with long coherence times; superconducting circuits, where Josephson junctions make macroscopic artificial atoms; and cold atoms, my part." ] },
        { title: "Cooling atoms",
          body: [
            "Atoms make usable qubits only when nearly at rest. Each absorbed photon kicks an atom by $\\hbar k$, so a laser tuned against its motion slows it with a scattering force that saturates at",
            { tex: ["F_{\\text{scatt}}=\\hbar k\\times R_{\\text{scatt}}", "F_{\\max}=\\frac{\\hbar k\\,\\Gamma}{2}"] },
            "Laser, magnetic and polarization-gradient cooling bring the cloud down step by step, and evaporative cooling finishes the job: lowering the evaporation frequency from 990 to 972 kHz turns a thermal cloud into a pure Bose–Einstein condensate."
          ] },
        { title: "Trapping and seeing them",
          body: [ "Interfering laser beams form optical lattices that hold one atom per site, and spatial light modulators shape arrays of optical tweezers in any pattern. Single-atom imaging then reads out each site, which makes cold atoms a platform for precision measurement, quantum simulation and quantum information." ] },
        { title: "Rydberg atoms and the blockade",
          body: [
            "Excite the outer electron to a principal quantum number $n$ of tens to hundreds and the atom becomes huge, with a strong dipole–dipole interaction between neighbors:",
            { tex: ["\\frac{1}{\\lambda}=R_H\\Big(\\frac{1}{n^2}-\\frac{1}{m^2}\\Big)", "V_{dd}=\\frac{e^2}{4\\pi\\varepsilon_0}\\,\\frac{\\mathbf d_1\\cdot\\mathbf d_2-3(\\mathbf d_1\\cdot\\hat{\\mathbf n})(\\mathbf d_2\\cdot\\hat{\\mathbf n})}{R^3}"] },
            "Within a blockade radius the interaction shifts the doubly excited state off resonance, so a laser can excite only one atom of the group. The group then shares a single excitation,",
            { tex: "|W\\rangle=\\frac{1}{\\sqrt N}\\sum_{i=1}^{N}|g_1g_2\\cdots r_i\\cdots g_N\\rangle" },
            "which oscillates $\\sqrt N$ times faster than one atom alone. Model 2 shows this for two atoms."
          ] },
        { title: "Gates from the blockade",
          body: [
            "The blockade is a built-in condition: whether the target atom can be excited depends on the control atom. A gate needs exactly that, and a laser pulse is the tool. A pulse of area $2\\pi$ takes an atom from $|1\\rangle$ up to the Rydberg state $|r\\rangle$ and back with a minus sign; a $\\pi$ pulse takes it up and leaves it there. Six steps make a CNOT (Model 3):",
            { ordered: true, list: [
              "Hadamard on the target, a single-qubit gate from Model 1.",
              "$\\pi$ pulse on the control: if it is in $|1\\rangle$, it goes up to $|r\\rangle$.",
              "$2\\pi$ pulse on the target: its $|1\\rangle$ part goes up and comes back with a minus sign, unless the control is in $|r\\rangle$. Then the blockade holds the target still and it gets no sign.",
              "$\\pi$ pulse on the control brings it back down, with a minus sign of its own.",
              "$Z$ on each atom (Model 1) cancels the single-atom signs. One minus sign is left, on $|11\\rangle$: a controlled-Z.",
              "Hadamard on the target again. A controlled-Z between two Hadamards flips the target only when the control is $|1\\rangle$."
            ] },
            { tex: ["U_{\\pi,2\\pi,\\pi}=\\mathrm{diag}(1,-1,-1,-1)", "\\text{CZ}=(Z\\otimes Z)\\,U_{\\pi,2\\pi,\\pi}=\\mathrm{diag}(1,1,1,-1)", "\\text{CNOT}=(I\\otimes H)\\,\\text{CZ}\\,(I\\otimes H)"] },
            "Defect-free atom arrays, high-fidelity gates, simulated spin models and single-photon nonlinear optics have made Rydberg atoms one of the most promising platforms for quantum computing."
          ] }
      ],
      media: [],
      docs: [
        { title: "Team presentation, my sections", kind: "Slides · 13 of 39 · Chinese", file: "多系统的量子模拟和计算.pptx", size: "20 MB", feature: "The slides",
          view: { pages: "media/quantum-gates/slides", n: 13, w: 1600, h: 901 } }
      ]
    }
  ],

  /* ------------------------------ EXPERIENCE ------------------------------ */
  experience: [
    { id: "notetaker-ae350", title: "Notetaker, AEROSP 350", org: "University of Michigan College of Engineering", date: "Sep 2026 – present", current: true,
      advisorLabel: "Instructor", advisors: [{ name: "Max Z. Li", email: "" }],
      summary: "LaTeX lecture notes for Fundamentals of Aerospace Computing.",
      highlights: ["Write LaTeX notes for every lecture (18 so far) on the fundamentals of computer and computational science.", "Notes are published through U-M Services for Students with Disabilities."], media: [] },
    { id: "dining-worker", title: "Student Dining Worker", org: "University of Michigan · Bursley Hall", date: "Sep 2026 – present", current: true,
      advisors: [],
      summary: "Part-time role in campus dining.",
      highlights: ["80+ working hours at Bursley Hall dining."], media: [] },
    { id: "ta-me250", title: "Teaching Assistant, ME250 Design and Manufacturing I", org: "UM-SJTU Joint Institute, Shanghai Jiao Tong University", date: "May – Aug 2026",
      advisorLabel: "Instructor", advisors: [{ name: "Youyi Bi", email: "" }],
      summary: "Mentored 40+ undergraduates and guided 8 student projects.",
      highlights: ["Mentored 40+ undergraduates in Design and Manufacturing I.", "Ran lab sessions and office hours on SolidWorks, 3D printing and Arduino control.", "Guided 8 student projects from initial design to technical completion."], media: [] },
    { id: "eden-inn", title: "Operations Internship Manager", org: "Eden Inn Yangshuo, Guangxi", date: "Aug – Sep 2025",
      advisors: [],
      summary: "Ran bookings, reception, room scheduling and dining; drove ¥18,000 in revenue.",
      highlights: ["Managed bookings, reception, room scheduling and dining.", "Grew followers by 100+ and drove ¥18,000 in revenue."], media: [] },
    { id: "ta-art-therapy", title: "Teaching Assistant, PHY3660 Positive Art Therapy", org: "UM-SJTU Joint Institute, Shanghai Jiao Tong University", date: "May – Aug 2025",
      advisorLabel: "Instructor", advisors: [{ name: "En-Ling Chiao", email: "" }],
      summary: "Mentored 20+ undergraduates and facilitated 20+ projects.",
      highlights: ["Mentored 20+ undergraduate students in Positive Art Therapy.", "Developed course content, arranged activities and graded assignments.", "Facilitated in-depth group conversations and 20+ projects."], media: [] },
    { id: "ta-aseeder", title: "Teaching Assistant, Physics and Engineering", org: "ASEEDER · Northwestern University CTD Summer Camp", date: "Jul 2025",
      advisors: [],
      summary: "Mentored 40+ young students in physics and engineering.",
      highlights: ["Assisted in CTD Summer Courses in physics and engineering.", "Mentored 40+ talented young students in science.", "Supported individualized talent development."], media: [] },
    { id: "alumni-outreach", title: "Team Leader, High School Alumni Outreach", org: "Shanghai Jiao Tong University", date: "Dec 2024 – Sep 2025",
      advisors: [],
      summary: "Led 26 students and organized sharing events at 12 high schools in Guangdong.",
      highlights: ["Led a team of 26 students in the High School Alumni Outreach Program.", "Organized sharing events at 12 high schools in Guangdong."], media: [] },
    { id: "research-sysu", title: "Research Intern", org: "Sun Yat-sen University · Science Talent Program", date: "Dec 2021 – Dec 2022",
      advisors: [{ name: "Ze-Liang Xiang", email: "" }],
      summary: "Cold-atom quantum computation. See the interactive qubit model.",
      highlights: ["Studied quantum computation with cold-atom systems, focusing on how quantum logic gates are implemented.", "Used matrix methods to model gate operations on qubit states."],
      links: [{ label: "Open the qubit model", href: "#quantum-gates" }], media: [] },
    { id: "ta-calligraphy", title: "Teaching Assistant", org: "Feng Calligraphy Academy, Guangdong", date: "Oct 2018 – Oct 2021",
      advisors: [],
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
