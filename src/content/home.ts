import {
  contactFormContent,
  type ContactFormContent,
  type ContactTopic,
} from "@worker/contact/content";

import { type Video, videos } from "./videos";

type LinkTarget = {
  label: string;
  labelShort?: string;
  href: string;
  hrefMobile?: string;
  external?: boolean;
  download?: boolean;
};

export type { ContactFormContent, ContactTopic };

export type WorkProject = {
  slug: string;
  number: string;
  category: string;
  categoryShort?: string;
  title: readonly string[];
  titleShort?: readonly string[];
  body: string;
  bodyShort?: string;
  facts: readonly { label: string; body: string; bodyShort?: string }[];
  stack: string;
  stackShort?: string;
  video: Video;
  figureLabel: string;
  figureCaption: string;
  figureCaptionShort?: string;
  actions: readonly LinkTarget[];
};

type ExperienceItem = {
  dates: string;
  datesShort?: string;
  meta?: string;
  metaShort?: string;
  organization: string;
  role: string;
  roleShort?: string;
  body?: string;
  bodyShort?: string;
};

export type HomepageContent = {
  profile: {
    name: string;
    wordmark: string;
    role: string;
    location: string;
    headerMeta: string;
    headerMetaShort: string;
    email: string;
    website: string;
    social: readonly LinkTarget[];
  };
  navigation: readonly {
    number: string;
    label: string;
    labelShort?: string;
    href: `#${string}`;
  }[];
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    body: string;
    education: string;
    skills: readonly string[];
    actions: readonly LinkTarget[];
    image: { src: string; alt: string; sizes: string; aspectRatio: string };
    captionLeft: string;
    captionRight: string;
    notes: { start: string; portrait: string };
  };
  work: {
    heading: string;
    headingShort?: string;
    meta: string;
    projects: readonly WorkProject[];
    notes: { findoc: string; gitops: string };
  };
  experience: {
    heading: string;
    headingShort?: string;
    range: string;
    items: readonly ExperienceItem[];
    note: string;
  };
  stack: {
    heading: string;
    meta: string;
    tiers: readonly { number: string; label: string; body: string; bodyShort?: string }[];
    note: string;
    noteShort: string;
  };
  archive: {
    heading: string;
    meta: string;
    projects: readonly {
      year: string;
      title: string;
      titleShort?: string;
      stack: string;
      stackShort?: string;
      href: string;
    }[];
    note: string;
  };
  contact: {
    label: string;
    heading: string;
    body: string;
    form: ContactFormContent;
    actions: readonly LinkTarget[];
    note: string;
  };
  footer: {
    description: string;
    siteLabel: string;
    socialLabel: string;
    socialLabelShort: string;
    directLabel: string;
  };
};

export const homeContent = {
  profile: {
    name: "Daniel Thomas Jesudoss",
    wordmark: "DANY.",
    role: "Software Engineer",
    location: "Atlanta, GA",
    headerMeta: "DANIEL THOMAS JESUDOSS · ATLANTA",
    headerMetaShort: "SOFTWARE ENGINEER · ATL",
    email: "idanycb@gmail.com",
    website: "https://danycb.com",
    social: [
      {
        label: "LINKEDIN /IN/DANYCB ↗",
        labelShort: "LINKEDIN ↗",
        href: "https://www.linkedin.com/in/danycb",
        external: true,
      },
      {
        label: "GITHUB @IDANYCB ↗",
        labelShort: "GITHUB ↗",
        href: "https://github.com/idanycb",
        external: true,
      },
    ],
  },
  navigation: [
    { number: "01", label: "WORK", labelShort: "SELECTED WORK", href: "#work" },
    { number: "02", label: "EXPERIENCE", href: "#experience" },
    { number: "03", label: "SKILLS", labelShort: "THE STACK", href: "#stack" },
    { number: "04", label: "ARCHIVE", labelShort: "THE ARCHIVE", href: "#archive" },
    { number: "05", label: "CONTACT", href: "#contact" },
  ],
  hero: {
    eyebrow: "HEY, I'M",
    title: "DANY.",
    subtitle: "Software Engineer",
    body: "I build Spring Boot backends and RAG apps, and run them on a Kubernetes cluster I set up.",
    education: "MS Computer Science @ UT Arlington ('26). Stuff I've actually shipped with:",
    skills: ["JAVA", "SPRING BOOT", "RAG", "POSTGRESQL", "AWS", "NEXT.JS", "KUBERNETES"],
    actions: [
      { label: "VIEW PROJECTS ↗", href: "#work" },
      { label: "DOWNLOAD RÉSUMÉ ↓", href: "/daniel-thomas-jesudoss-resume.pdf", download: true },
      { label: "CONTACT ME", href: "#contact", hrefMobile: "#contact" },
    ],
    image: {
      src: "/images/dany-portrait",
      alt: "Grayscale portrait of Daniel Thomas Jesudoss wearing glasses, with headphones around his neck",
      sizes:
        "(min-width: 960px) min(34vw, 28rem), (min-width: 640px) 44vw, min(calc(100vw - 40px), 24rem)",
      aspectRatio: "4 / 5",
    },
    captionLeft: "DANIEL THOMAS JESUDOSS",
    captionRight: "ATLANTA, GA",
    notes: {
      start: "start here",
      portrait: "curious guy who codes for fun. the headphones never come off",
    },
  },
  work: {
    heading: "SELECTED WORK",
    headingShort: "SELECTED\nWORK",
    meta: "TWO PROJECTS · BOTH LIVE",
    projects: [
      {
        slug: "findoc",
        number: "01",
        video: videos.findocTour,
        figureLabel: "VIDEO",
        figureCaption: "FINDOC IN 60 SECONDS · NO SOUND",
        figureCaptionShort: "60 SECONDS, NO SOUND",
        category: "AI / BACKEND · RETRIEVAL",
        title: ["FINDOC"],
        body: "A friend majoring in finance told me how painful SEC filings are to dig through, so I built FinDoc. You pick a company, import its filings and just ask. It answers with links back to the part of the filing it used, because an answer you can't check isn't worth much.",
        bodyShort:
          "A friend in finance told me how painful SEC filings are to dig through, so I built FinDoc. You import a filing, ask a question, and it answers with links back to the part it used.",
        facts: [
          {
            label: "AMENDMENTS",
            body: "A 10-K/A only replaces parts of the original. So when you import one, FinDoc works out which version of each section is current and searches that.",
          },
          {
            label: "MEASURED",
            body: "I tested the search on 167 questions. The first try found all the evidence for 156 of them.",
          },
          {
            label: "GROUNDING",
            body: "Answers link to their sources. And if the filings don't have the answer, FinDoc is built to say so instead of guessing.",
          },
        ],
        stack:
          "JAVA 25 · SPRING BOOT · ORACLE AI DATABASE · LANGCHAIN4J · DOCLING · PYTHON · NEXT.JS",
        actions: [
          { label: "READ THE CASE STUDY ↗", href: "/work/findoc" },
          {
            label: "LIVE DEMO",
            href: "https://findoc.danycb.com",
            external: true,
          },
          {
            label: "REPO",
            href: "https://github.com/idanycb/findoc-rag",
            external: true,
          },
        ],
      },
      {
        slug: "portfolio-gitops",
        number: "02",
        video: videos.findocDeployment,
        figureLabel: "VIDEO",
        figureCaption: "HOW IT DEPLOYS FINDOC · 24 SECONDS, NO SOUND",
        figureCaptionShort: "24 SECONDS, NO SOUND",
        category: "DEVOPS · PLATFORM",
        title: ["PORTFOLIO", "GITOPS"],
        body: "My site outgrew a public S3 bucket, so I set up my own K3s server on Oracle Cloud. Then I went one step further and rebuilt it as a managed Kubernetes cluster. Everything on it is defined in Git: Argo CD applies whatever I push, so I don't SSH in for every change. I also picked a tunnel over an open port, so nobody on the internet can connect to it directly.",
        bodyShort:
          "My site outgrew a public S3 bucket, so I set up a K3s server on Oracle Cloud, then rebuilt it as a managed Kubernetes cluster. Argo CD applies whatever I push to Git, and a tunnel keeps it off the open internet.",
        facts: [
          {
            label: "DECLARED",
            body: "If something on the cluster drifts from Git, Argo CD puts it back.",
          },
          {
            label: "SECRETS",
            body: "Secrets live in Infisical. The repo only holds references to them.",
          },
        ],
        stack:
          "KUBERNETES · ARGO CD · TERRAFORM · INFISICAL · CLOUDFLARE · ORACLE CLOUD · GITHUB ACTIONS",
        actions: [
          { label: "READ THE CASE STUDY ↗", href: "/work/portfolio-gitops" },
          {
            label: "REPO",
            href: "https://github.com/idanycb/portfolio-infra",
            external: true,
          },
        ],
      },
    ],
    notes: {
      findoc: "the amendments were way harder than the AI part",
      gitops: "this repo also deploys the site you're reading",
    },
  },
  experience: {
    heading: "EDUCATION & EXPERIENCE",
    headingShort: "EDUCATION &\nEXPERIENCE",
    range: "2020 — 2026",
    items: [
      {
        dates: "AUG 2024 — MAY 2026",
        datesShort: "AUG 2024 — MAY 2026 · GPA 3.5",
        meta: "GPA 3.5",
        organization: "THE UNIVERSITY OF TEXAS AT ARLINGTON",
        role: "MS COMPUTER SCIENCE",
        body: "Graduate coursework in algorithms, machine learning, AI and software engineering, while I built the two projects above on the side.",
        bodyShort: "Coursework in algorithms, machine learning, AI and software engineering.",
      },
      {
        dates: "JUN 2020 — APR 2024",
        datesShort: "JUN 2020 — APR 2024 · CHENNAI, INDIA",
        meta: "CHENNAI, INDIA",
        organization: "LOYOLA-ICAM COLLEGE OF ENGINEERING & TECHNOLOGY",
        role: "BTECH INFORMATION TECHNOLOGY",
      },
      {
        dates: "SEP — NOV 2022",
        datesShort: "SEP — NOV 2022 · VIRTUAL",
        meta: "VIRTUAL",
        organization: "IBM SKILLSBUILD",
        role: "FRONTEND DEVELOPMENT INTERN",
        body: "An eight-week virtual internship run with Edunet Foundation. My final project was a responsive clone of the SpaceX site in React, TypeScript and Gatsby. It's still up in the archive below.",
        bodyShort:
          "An eight-week virtual internship run with Edunet Foundation. My final project was a clone of the SpaceX site in React and Gatsby.",
      },
    ],
    note: "yes, I moved continents for this",
  },
  stack: {
    heading: "THE STACK",
    meta: "FOUR TIERS · BY WHAT I'VE SHIPPED",
    tiers: [
      {
        number: "01",
        label: "PRIMARY",
        body: "JAVA · SPRING BOOT · ORACLE DATABASE · RAG · LANGCHAIN4J · PYTHON",
      },
      {
        number: "02",
        label: "PRODUCT DELIVERY",
        body: "TYPESCRIPT · REACT · NEXT.JS · REST APIS · RESPONSIVE UI",
      },
      {
        number: "03",
        label: "INFRASTRUCTURE",
        body: "DOCKER · KUBERNETES · ARGO CD · CI/CD · ORACLE CLOUD · CLOUDFLARE",
      },
      { number: "04", label: "ADDITIONAL", body: "POSTGRESQL · AWS · C / C++ · CUDA" },
    ],
    note: "tiers 01 to 03 run my live sites right now. 04 I've used before, just not in what's live now.",
    noteShort: "01 to 03 run my live sites. 04 I've used before.",
  },
  archive: {
    heading: "THE ARCHIVE",
    meta: "2021 — 2023 · OLD STUFF, STILL UP",
    projects: [
      {
        year: "2022",
        title: "SPACEX CLONE",
        stack: "GATSBY · TYPESCRIPT ↗",
        stackShort: "GATSBY · TS ↗",
        href: "https://idanycb.github.io/Clone_SpaceX/",
      },
      {
        year: "2023",
        title: "G-LEARNER",
        stack: "NEXT.JS · PYTHON · AI ↗",
        href: "https://github.com/dany-cb/g-learner",
      },
      {
        year: "2023",
        title: "FLAIR 2K23",
        titleShort: "FLAIR\n2K23",
        stack: "NEXT.JS · SCSS ↗",
        href: "https://flair2k23.vercel.app/",
      },
      {
        year: "2022",
        title: "FLAIR 2K22",
        titleShort: "FLAIR\n2K22",
        stack: "REACT · SCSS ↗",
        href: "https://flair2k22.vercel.app/",
      },
    ],
    note: "the spacex clone was my first real typescript site. be nice",
  },
  contact: {
    label: "§5 — CONTACT",
    heading: "LET'S\nBUILD\nSOMETHING.",
    body: "New grad looking for backend, AI-platform or full-stack roles. I'm in Atlanta, happy to relocate, and I can start right away.",
    form: contactFormContent,
    actions: [
      { label: "DOWNLOAD RÉSUMÉ ↓", href: "/daniel-thomas-jesudoss-resume.pdf", download: true },
      {
        label: "IDANYCB@GMAIL.COM ↗",
        href: "mailto:idanycb@gmail.com",
      },
    ],
    note: "I read every one",
  },
  footer: {
    description: "Daniel Thomas Jesudoss. Software engineer, new grad, based in Atlanta.",
    siteLabel: "SITE",
    socialLabel: "PROFESSIONAL",
    socialLabelShort: "ELSEWHERE",
    directLabel: "DIRECT",
  },
} as const satisfies HomepageContent;
