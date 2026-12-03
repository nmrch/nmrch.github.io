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
  headline: ["Your Role or Degree", "Your Focus Area"],
  intro:
    "One or two sentences about who you are, what you study or work on, and what you like to build. Keep it short: this is the first thing people read.",

  // Used for the page title and search engines.
  description: "Portfolio of Your Name: projects, experience and contact.",

  /* --- Small details ----------------------------------------------------- */
  // Short status line shown above your name (optional).
  status: "Available for work",
  // Clock in the corner readout. tz is an IANA time zone name.
  clock: { tz: "Europe/Madrid", city: "Your City" },

  /* --- Links ------------------------------------------------------------- */
  email: "you@example.com",
  links: [
    { name: "github", url: "https://github.com/your-username" },
    { name: "linkedin", url: "https://www.linkedin.com/in/your-profile/" },
  ],

  /* --- About: one string per paragraph ----------------------------------- */
  about: [
    "First paragraph. Who you are and what you are focused on right now.",
    "Second paragraph. What you like building, the tools you reach for, the kind of problems you enjoy.",
    "Third paragraph. Something personal: a hobby, an interest, what you do away from the keyboard.",
  ],

  /* --- Education --------------------------------------------------------- */
  education: [
    {
      start: "Sep 2024",
      end: "Jun 2028",
      title: "Your Degree",
      org: "Your University",
      listLabel: "Coursework", // optional
      list: ["Course One", "Course Two", "Course Three", "Course Four"], // optional
    },
  ],

  /* --- Experience: newest first ------------------------------------------ */
  experience: [
    {
      start: "Jan 2026",
      end: "Present",
      current: true, // adds the "current" badge
      title: "Your Job Title",
      org: "Company, City",
      bullets: [
        "What you did, in one line. Start with a verb.",
        "Another thing you built, maintained or improved.",
      ],
    },
    {
      start: "Jun 2025",
      end: "Sep 2025",
      title: "Previous Job Title",
      org: "Company, City",
      bullets: [
        "What you did there.",
        "Something measurable if you have it.",
      ],
    },
  ],

  /* --- Projects ----------------------------------------------------------
     featured: true  -> large card at the top (use it for one or two)
     award, context, highlights, team and repo are all optional.           */
  projects: [
    {
      featured: true,
      name: "Featured Project",
      award: "1st place — Some Hackathon 2026",
      summary:
        "A few sentences on what the project is, who it is for and why it matters. This is your strongest piece of work, so give it room.",
      highlights: [
        { title: "Highlight one", text: "A concrete, interesting detail about how it works." },
        { title: "Highlight two", text: "Another detail: a technique, a result, a number." },
        { title: "Highlight three", text: "What comes out the other end." },
      ],
      team: [
        { name: "Teammate One", url: "https://github.com/teammate" },
        { name: "Your Name" },
      ],
      stack: ["Python", "FastAPI", "React"],
      repo: "https://github.com/your-username/featured-project",
    },
    {
      name: "Project Two",
      context: "Where or why it was built (hackathon, course, side project).",
      summary: "What it does and the interesting part of how it does it.",
      stack: ["Go", "CLI"],
      repo: "https://github.com/your-username/project-two",
    },
    {
      name: "Project Three",
      summary: "What it does and the interesting part of how it does it.",
      stack: ["TypeScript", "Node.js"],
      repo: "https://github.com/your-username/project-three",
    },
    {
      name: "Project Four",
      award: "Special Mention — Somewhere",
      summary: "What it does and the interesting part of how it does it.",
      stack: ["Python", "Algorithms"],
      repo: "https://github.com/your-username/project-four",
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
    { label: "Languages", items: ["Python", "Go", "C", "JavaScript", "SQL", "Bash"] },
    { label: "Tools", items: ["Git", "Docker", "Neovim", "VS Code"] },
    { label: "Systems", items: ["Linux", "Raspberry Pi"] },
    { label: "Spoken languages", items: ["Language (native)", "English (C1)"] },
  ],

  /* --- Certifications ---------------------------------------------------- */
  certifications: [
    { status: "Certified", title: "Certification Name", org: "Issuer" },
    { status: "In progress", title: "Another Certification", org: "Issuer" },
  ],

  /* --- Contact ----------------------------------------------------------- */
  contactNote: "Email is the fastest way to reach me.",
};
