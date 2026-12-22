/* ==========================================================================
   ALL of the site's content lives in this file. Edit it, reload, done.

   Rules of thumb
   - Leave a list empty ([]) and its whole section (and nav entry) disappears.
   - Optional fields can be deleted or left as "".
   - Text is inserted as plain text, so no HTML is needed (or interpreted).
   ========================================================================== */

window.SITE = {
  /* --- Identity ---------------------------------------------------------- */
  firstName: "Nil",
  lastName: "March",
  // Shown in the hero under your name. Each item is separated by a "|".
  headline: ["Computer Engineering Student", "Software & Cybersecurity"],
  intro:
    "Second-year Computer Engineering student at the University of Lleida, passionate about physics, programming, software and cybersecurity.",

  // Used for the page title and search engines.
  description: "Portfolio of Nil March, Computer Engineering student at the University of Lleida: projects, experience and contact.",

  /* --- Small details ----------------------------------------------------- */
  // Short status line shown above your name (optional).
  status: "Lleida, Spain",
  // Clock in the corner readout. tz is an IANA time zone name.
  clock: { tz: "Europe/Madrid", city: "Lleida" },

  /* --- Links ------------------------------------------------------------- */
  email: "nilmarch9@gmail.com",
  links: [
    { name: "github", url: "https://github.com/nmrch" },
    { name: "linkedin", url: "https://www.linkedin.com/in/nil-march-937b503b0/" },
  ],

  /* --- About: one string per paragraph ----------------------------------- */
  about: [
    "I'm a second-year Computer Engineering student at the University of Lleida, building my foundations in algorithms, computational thinking and programming logic.",
    "I work with Python, Java, C/C++ and Go, and I like Linux and hardware too: I've set up a Raspberry Pi as a local server.",
    "Catalan and Spanish are my native languages, I'm fully proficient in English, and I'm currently learning Japanese.",
  ],

  /* --- Education --------------------------------------------------------- */
  education: [
    {
      start: "Sep 2025",
      end: "Jun 2029 (expected)",
      title: "Bachelor's Degree in Computer Engineering",
      org: "University of Lleida (UdL), Lleida",
    },
    {
      end: "Graduated 2025",
      title: "Upper Secondary Education (Batxillerat)",
      org: "IES La Serra, Mollerussa",
      listLabel: "Track and research project",
      list: ["Science and Technology", "Intel·ligència Artificial i Machine Learning"],
    },
  ],

  /* --- Experience: newest first ------------------------------------------ */
  experience: [
    {
      start: "Jun 2026",
      end: "Aug 2026",
      title: "Coding Camp Instructor",
      org: "Algorithmics, Lleida",
      bullets: ["Taught coding camps with Roblox Studio, Python, Blender and Unity."],
    },
  ],

  /* --- Projects ----------------------------------------------------------
     featured: true  -> large card at the top (use it for one or two)
     award, context, highlights, team and repo are all optional.           */
  projects: [
    {
      featured: true,
      name: "Rodi Vision",
      award: "Winner — HackEPS 2026",
      context: "Team project for the Rodi Motor Services challenge.",
      summary:
        "A mobile web app for checking a car in at the workshop. The mechanic uses a phone to read the tyres and record the car's damage, and gets a quick diagnosis to confirm.",
      highlights: [
        { title: "Tyre reading", text: "Reads the size and age of a tyre from a photo of its sidewall." },
        { title: "Tread depth", text: "Measures tyre wear with the iPhone's Face ID depth sensor." },
        { title: "Damage report", text: "Finds damage in a 360° video of the car and shows it in 3D." },
      ],
      stack: ["Python", "TypeScript", "React"],
    },
    {
      name: "SeeSay",
      context: "Team project at LauzHack 2026.",
      summary:
        "A desktop app that reads documents aloud and explains them, for people with low vision. It works with hand gestures and voice.",
      stack: ["Go", "TypeScript", "React", "Python"],
      repo: "https://github.com/IsaacIbanez/seesay",
    },
    {
      name: "Raspberry Pi server",
      summary: "Configured a Raspberry Pi as a local server using a Linux environment.",
      stack: ["Raspberry Pi", "Linux"],
    },
    {
      name: "HackEPS 2025",
      context: "Hackathon in Lleida.",
      summary: "My first HackEPS, one year before winning it.",
    },
  ],

  /* --- Gallery (optional) ------------------------------------------------
     Put images in assets/photos/ and list them here. Leave the list empty
     to hide the section. `thumb` is optional (a smaller copy for the grid).
     Rename the section with galleryTitle (e.g. "Photography", "Design").   */
  galleryTitle: "Photography",
  galleryIntro: "A small selection, updated from time to time.",
  photos: [
    // { src: "assets/photos/one.jpg", thumb: "assets/photos/one-thumb.webp", alt: "Describe the photo.", caption: "Optional caption" },
  ],

  /* --- Skills ------------------------------------------------------------ */
  skills: [
    { label: "Languages", items: ["Python", "Java", "C/C++", "Go"] },
    { label: "Systems", items: ["Linux (system administration)", "Raspberry Pi (hardware integration)"] },
    { label: "Tools", items: ["Roblox Studio", "Unity", "Blender"] },
    { label: "Soft skills", items: ["Collaborative teamwork", "Rapid learner", "Critical thinking"] },
    { label: "Spoken languages", items: ["Catalan (native)", "Spanish (native)", "English (full professional)", "Japanese (elementary)"] },
  ],

  /* --- Certifications ---------------------------------------------------- */
  certifications: [],

  /* --- Contact ----------------------------------------------------------- */
  contactNote: "Want to get in touch? Send me an email.",
};
