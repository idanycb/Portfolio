import { type Video, videos } from "./videos";

/** `box` by default; `store` draws a cylinder, `process` a rounded box. */
export type PipelineStep = { title: string; detail: string; shape?: "store" | "process" };

export type CaseStudySectionData = {
  id: `s${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`;
  number: string;
  tocLabel: string;
  tocLabelShort?: string;
  heading: string;
  headingShort?: string;
  body?: string;
  bodyShort?: string;
  bodyAfter?: string;
  bodyAfterShort?: string;
  note?: string;
  variant: "prose" | "decisions" | "evaluation" | "band";
  decisions?: readonly {
    number: string;
    heading: string;
    body: string;
    bodyShort?: string;
    note?: string;
  }[];
  metrics?: readonly { metric: string; method: string; result: string }[];
  pipeline?: {
    figureNumber: string;
    caption: string;
    captionShort?: string;
    steps: readonly [
      PipelineStep,
      PipelineStep,
      PipelineStep,
      PipelineStep,
      PipelineStep,
      PipelineStep,
    ];
  };
  video?: Video & { caption: string; captionShort?: string };
  amendmentDiagram?: {
    label: string;
    caption: string;
    filings: readonly { title: string; state: string }[];
    question: string;
    answer: string;
  };
};

export type CaseStudy = {
  slug: string;
  title: string;
  titleSize?: "default" | "compact";
  issueLabel: string;
  issueLabelShort?: string;
  backLabel: string;
  backLabelShort: string;
  eyebrow: string;
  deck: string;
  metadata: readonly { label: string; value: string; valueShort?: string }[];
  actions?: readonly { label: string; href: string }[];
  tocLabel: string;
  tocLabelShort: string;
  tocOpenLabel: string;
  tocCloseLabel: string;
  tocNavLabel: string;
  railNavLabel: string;
  progressLabel: string;
  railNote: string;
  sections: readonly CaseStudySectionData[];
  evaluationHeaders: readonly [string, string, string];
  notesLabel: string;
  notes: readonly string[];
  nextLabel: string;
  backToTopLabel: string;
  next: { slug: string; label: string; labelShort?: string; href: string };
  seo: {
    title: string;
    description: string;
    openGraph: { title: string; description: string; type: "article" };
  };
};

export const caseStudies = {
  findoc: {
    slug: "findoc",
    title: "FINDOC",
    issueLabel: "CASE STUDY 01 / FINDOC",
    backLabel: "← BACK TO THE ISSUE",
    backLabelShort: "← THE ISSUE",
    eyebrow: "AI / BACKEND · RETRIEVAL",
    deck: "Ask an SEC filing a question and get an answer that links back to where it came from, even after amendments.",
    metadata: [
      { label: "ROLE", value: "Solo" },
      { label: "TIMELINE", value: "Mar 2026 — ongoing", valueShort: "2026 — ongoing" },
      { label: "STACK", value: "Spring · Oracle · Next.js" },
      { label: "UPDATED", value: "Dec 2026" },
    ],
    actions: [
      { label: "LIVE DEMO", href: "https://findoc.danycb.com" },
      { label: "REPO", href: "https://github.com/idanycb/findoc-rag" },
    ],
    tocLabel: "ON THIS PAGE",
    tocLabelShort: "ON THIS PAGE · 8 SECTIONS",
    tocOpenLabel: "SHOW TABLE OF CONTENTS",
    tocCloseLabel: "HIDE TABLE OF CONTENTS",
    tocNavLabel: "Case study table of contents",
    railNavLabel: "Case study sections",
    progressLabel: "§1 OF 8",
    railNote: "the rail tracks where you are",
    sections: [
      {
        id: "s1",
        number: "§1",
        tocLabel: "SUMMARY",
        heading: "THE SHORT VERSION",
        body: "I got into RAG out of curiosity, and a friend studying finance handed me the problem. SEC filings are long and get amended after the fact, so a plain search happily mixes old and new text. FinDoc pulls filings from EDGAR, splits them into sections and keeps everything in one Oracle database. You ask a question, it finds the parts that matter, and the answer links back to them so you can check it yourself. The product and design calls are mine, and I review, test and run it. AI tools helped a lot with the code.",
        variant: "prose",
        video: {
          ...videos.findocTour,
          caption: "FINDOC IN 60 SECONDS · NO SOUND",
          captionShort: "60 SECONDS, NO SOUND",
        },
      },
      {
        id: "s2",
        number: "§2",
        tocLabel: "THE PROBLEM",
        heading: "THE PROBLEM, DRAWN",
        body: "An annual report isn't really one document. A 10-K/A amends specific sections of its parent filing and leaves the rest alone. If you treat the newest file as the truth, you answer from a document that was never complete. If you treat them as separate documents, you end up citing text that's already been revised.",
        variant: "prose",
        amendmentDiagram: {
          label: "Three related SEC filings resolve into one applicable evidence set.",
          caption: "THE AMENDMENT PROBLEM",
          filings: [
            { title: "10-K", state: "BASE FILING" },
            { title: "10-K/A", state: "SECTION UPDATE" },
            { title: "10-K/A #2", state: "LATER UPDATE" },
          ],
          question: "WHICH TEXT APPLIES?",
          answer: "RESOLVE LINEAGE ON IMPORT",
        },
      },
      {
        id: "s3",
        number: "§3",
        tocLabel: "SYSTEM",
        heading: "SYSTEM",
        body: "The Java backend finds the filing on EDGAR and a small Python service splits it into sections. Files you upload yourself go through Docling instead. Then the text gets cut into chunks, embedded and stored. Every question runs a vector search and a keyword search together, because one catches the meaning and the other catches the exact words. If the model says it doesn't have enough, FinDoc rewrites the question and tries again. The model only ever sees text it can cite.",
        variant: "prose",
        video: {
          ...videos.findocAnswers,
          caption: "FROM FILING TO ANSWER · 24 SECONDS, NO SOUND",
          captionShort: "FILING TO ANSWER · 24 SECONDS",
        },
        pipeline: {
          figureNumber: "2",
          caption: "INGESTION → RETRIEVAL → CITED ANSWER",
          captionShort: "INGESTION → CITED ANSWER",
          steps: [
            { title: "EDGAR pull", detail: "Source filing and amendment metadata" },
            { title: "Split sections", detail: "Python for filings, Docling for uploads" },
            { title: "Chunk + embed", detail: "Evidence-sized text with vector embeddings" },
            {
              title: "Oracle + lineage",
              detail: "Text, vectors and which version is current",
              shape: "store",
            },
            {
              title: "Progressive retrieval",
              detail: "Vector plus keyword, then another try if needed",
              shape: "process",
            },
            { title: "Cited answer", detail: "Links back to the filing it used" },
          ],
        },
        note: "the version sorting happens on import",
      },
      {
        id: "s4",
        number: "§4",
        tocLabel: "DECISIONS",
        heading: "WHY I BUILT IT THIS WAY",
        variant: "decisions",
        decisions: [
          {
            number: "1",
            heading: "Amendment lineage over latest-wins",
            body: "A 10-K/A only replaces some sections of its parent. So when you import one, FinDoc works out which version of each section is current, and search only uses those. Delete the amendment and the old sections come back. [1]",
            note: "two amendments at once? handled",
          },
          {
            number: "2",
            heading: "One database instead of three services",
            body: "The first version used PostgreSQL, S3 and SQS. But the queue was only moving work between two threads of the same app. So I dropped all three and put the files, the vectors and the jobs in one Oracle database. Now a document and its job are saved together or not at all. The catch is that the files use up database space. [2]",
          },
          {
            number: "3",
            heading: "A job queue that survives a crash",
            body: "A worker takes a job with a row lock and a 30-minute lease, so two workers can't claim the same one. If a worker dies, the job becomes free again. And if a slow one wakes up late, it can't close a job that already went to another worker. After three tries, the document is marked as failed. [3]",
          },
          {
            number: "4",
            heading: "Idempotent imports keyed on accession number",
            body: "Every SEC filing has its own number, so importing the same one twice doesn't duplicate anything. I can retry whenever I want without worrying.",
          },
        ],
      },
      {
        id: "s5",
        number: "§5",
        tocLabel: "EVALUATION",
        heading: "EVALUATION",
        body: "My first eval was a handful of easy Tesla questions, and it made everything look great. So I threw it out and had Claude Code write a harder one: 179 questions about Apple, Tesla, Walmart and JPMorgan filings. 167 of them have an answer, tied to the exact text that proves it.",
        bodyAfter:
          "This only checks whether the first search finds all the evidence. It doesn't say the final answer is right, and I used some of these questions while tuning the search.",
        variant: "evaluation",
        metrics: [
          { metric: "All evidence found, every set", method: "167 QUESTIONS", result: "156" },
          { metric: "General questions", method: "67 QUESTIONS", result: "59" },
          { metric: "Questions about numbers", method: "36 QUESTIONS", result: "35" },
          { metric: "Written before seeing any results", method: "64 QUESTIONS", result: "62" },
        ],
      },
      {
        id: "s6",
        number: "§6",
        tocLabel: "DEPLOYMENT",
        heading: "DEPLOYMENT",
        body: "The site is static files on Cloudflare. The backend runs on my Kubernetes cluster on Oracle Cloud, deployed by the setup in the GitOps case study. I gave everyone who tries the demo a private workspace that's deleted after 24 hours. With one shared login, strangers would be reading each other's uploads. You can also run the whole thing on your own machine with Docker Compose. One thing to know: the chat isn't available in the EU, the UK or Switzerland.",
        variant: "prose",
      },
      {
        id: "s7",
        number: "§7",
        tocLabel: "WHAT CHANGED SINCE V1",
        tocLabelShort: "SINCE V1",
        heading: "WHAT CHANGED SINCE V1",
        body: "The first version used Unstructured and Groq on generic documents. I started generic on purpose so I could get the infrastructure right first. Then I narrowed it to SEC filings, moved to Docling and Gemini, and added amendments and citations. v2 is the big cleanup: three storage and queue services became one database, answers show up while they're being written, and anyone can try it without an account.",
        variant: "band",
        note: "fewer moving parts. finally",
      },
      {
        id: "s8",
        number: "§8",
        tocLabel: "CONCLUSION",
        heading: "CONCLUSION",
        body: "Calling the model was the easy part. Most of my time went into deciding what counts as evidence and making answers point back to it. And when the filings don't have the answer, FinDoc is built to say so instead of guessing.",
        variant: "prose",
      },
    ],
    evaluationHeaders: ["QUESTION SET", "SIZE", "EVIDENCE FOUND"],
    notesLabel: "NOTES",
    notes: [
      "[1] IN THE CODE: ORACLEVECTORSTORE.JAVA",
      "[2] IN THE CODE: UPLOADDOCUMENTSERVICE.JAVA",
      "[3] IN THE CODE: ANALYSISOUTBOXREPOSITORY.JAVA",
    ],
    nextLabel: "NEXT CASE STUDY",
    backToTopLabel: "BACK TO TOP ↑",
    next: {
      slug: "portfolio-gitops",
      label: "PORTFOLIO GITOPS →",
      labelShort: "PORTFOLIO\nGITOPS →",
      href: "/work/portfolio-gitops",
    },
    seo: {
      title: "FinDoc: Cited Answers from SEC Filings | Daniel Thomas Jesudoss",
      description:
        "FinDoc is a RAG app that answers questions about SEC filings and links back to its sources, amendments included. Built with Spring Boot, Oracle AI Database and Next.js.",
      openGraph: {
        title: "FinDoc: Cited Answers from SEC Filings | Daniel Thomas Jesudoss",
        description:
          "FinDoc is a RAG app that answers questions about SEC filings and links back to its sources, amendments included. Built with Spring Boot, Oracle AI Database and Next.js.",
        type: "article",
      },
    },
  },
  "portfolio-gitops": {
    slug: "portfolio-gitops",
    title: "PORTFOLIO GITOPS",
    titleSize: "compact",
    issueLabel: "CASE STUDY 02 / INFRASTRUCTURE",
    issueLabelShort: "CASE STUDY 02",
    backLabel: "← BACK TO THE ISSUE",
    backLabelShort: "← THE ISSUE",
    eyebrow: "PLATFORM ENGINEERING · GITOPS",
    deck: "My Kubernetes cluster on Oracle Cloud, defined in Git. This is the second one.",
    metadata: [
      { label: "ROLE", value: "Solo" },
      { label: "TIMELINE", value: "Apr 2026 — ongoing", valueShort: "2026 — ongoing" },
      { label: "STACK", value: "OKE · Argo CD · Terraform" },
      { label: "SCOPE", value: "Runs FinDoc, deploys two sites" },
    ],
    tocLabel: "ON THIS PAGE",
    tocLabelShort: "ON THIS PAGE · 7 SECTIONS",
    tocOpenLabel: "SHOW TABLE OF CONTENTS",
    tocCloseLabel: "HIDE TABLE OF CONTENTS",
    tocNavLabel: "Case study table of contents",
    railNavLabel: "Case study sections",
    progressLabel: "§1 OF 7",
    railNote: "push to git, argo does the rest",
    sections: [
      {
        id: "s1",
        number: "§1",
        tocLabel: "SUMMARY",
        heading: "THE SHORT VERSION",
        body: "My portfolio used to sit in a public S3 bucket, which got limiting fast. So I set up one server on Oracle Cloud with K3s and let FluxCD keep it matching Git. It worked, but it was one machine, and its API was open to the internet. So I went one step further and rebuilt it on Oracle's managed Kubernetes, with two nodes, a private API and no way in except a tunnel. The design is mine, and I review, test and run all of it. [1]",
        variant: "prose",
        video: {
          ...videos.findocDeployment,
          caption: "HOW FINDOC GETS DEPLOYED · 24 SECONDS, NO SOUND",
          captionShort: "DEPLOYMENT · 24 SECONDS",
        },
      },
      {
        id: "s2",
        number: "§2",
        tocLabel: "THE PLATFORM",
        heading: "THE PLATFORM",
        body: "The cluster runs FinDoc's backend: the Java app, the Python service for filings and Docling. This portfolio doesn't need a server, so it's just static files on Cloudflare, but the same repo builds and deploys it.",
        bodyAfter:
          "So basically there are two paths. Sites go to Cloudflare through GitHub Actions. Anything that has to keep running goes to the cluster through Argo CD.",
        variant: "prose",
        pipeline: {
          figureNumber: "1",
          caption: "ARGO CD KEEPS THE CLUSTER MATCHING GIT",
          captionShort: "THE RECONCILIATION LOOP",
          steps: [
            { title: "Git push", detail: "Commit the change and the exact image version" },
            { title: "Argo CD", detail: "Notice it from inside the cluster" },
            { title: "Infisical", detail: "Provide the secrets, which are never in Git" },
            { title: "Rollout", detail: "Replace the running containers" },
            { title: "Health check", detail: "Wait until the new version is ready" },
            { title: "Self-heal", detail: "Undo manual changes that don't match Git" },
          ],
        },
      },
      {
        id: "s3",
        number: "§3",
        tocLabel: "ARCHITECTURE",
        heading: "ARCHITECTURE & SYSTEM DESIGN",
        headingShort: "ARCHITECTURE",
        body: "Terraform creates the network, the cluster and the database. Argo CD takes care of everything inside the cluster. I run Terraform by hand from my laptop and GitHub Actions only checks it, so a bad push can't delete a database. [2]",
        bodyAfter:
          "Nobody on the internet can open a connection to the cluster. A small program inside it calls out to Cloudflare, and visitors come in through that tunnel. Then the gateway only lets through the paths FinDoc really uses. Password login and the admin pages aren't on that list.",
        variant: "prose",
        pipeline: {
          figureNumber: "2",
          caption: "HOW A VISITOR REACHES FINDOC",
          captionShort: "PUBLIC TO PRIVATE PATH",
          steps: [
            { title: "Visitor", detail: "Open the demo in a browser" },
            { title: "Cloudflare", detail: "Handle HTTPS at the edge" },
            { title: "Tunnel", detail: "Opened from inside the cluster, not from outside" },
            { title: "Envoy Gateway", detail: "Let only the listed paths through" },
            { title: "Backend", detail: "Stay private inside the cluster" },
            { title: "Oracle database", detail: "Hold files, vectors and jobs", shape: "store" },
          ],
        },
      },
      {
        id: "s4",
        number: "§4",
        tocLabel: "DECISIONS",
        heading: "WHY I PICKED WHAT I PICKED",
        headingShort: "WHY I PICKED\nWHAT I PICKED",
        variant: "decisions",
        decisions: [
          {
            number: "1",
            heading: "Managed Kubernetes over my own K3s server",
            body: "With K3s I had to look after the server, the cluster and the apps, and one reboot took everything down. Now Oracle runs the control plane and I have two nodes. FinDoc still runs one copy of each service, so I wouldn't call it high availability.",
          },
          {
            number: "2",
            heading: "Exact image versions over automatic updates",
            body: "On the old cluster, Flux found new images and rolled them out by itself. Now I commit the exact version and Argo CD deploys that. It's one more step for me, but Git always says what's really running, and going back is just another commit.",
          },
          {
            number: "3",
            heading: "A tunnel over an open port",
            body: "With an open port, you have to keep out everyone who shouldn't be there. A tunnel flips that around: the cluster calls out, so there's nothing to knock on. The catch is that if Cloudflare goes down, FinDoc goes down with it.",
          },
          {
            number: "4",
            heading: "Infisical without a stored password",
            body: "The cluster signs in to Infisical with a short-lived token from Kubernetes, so there's no Infisical password sitting around to steal. The tunnel's own token lives in Oracle's vault and is set to rotate every seven days.",
          },
        ],
      },
      {
        id: "s5",
        number: "§5",
        tocLabel: "TESTING",
        heading: "CHECKING THAT THE DOORS ARE CLOSED",
        headingShort: "ARE THE DOORS\nREALLY CLOSED?",
        body: "Saying a network is private is easy. The question is whether you'd notice if one small change opened it. So the Terraform tests fail if the internet could reach any subnet, and GitHub runs them on every Terraform change. But a test that never fails proves nothing. So the tests get tested too: a script puts 18 unsafe changes into a copy of the network, one at a time, and the checks caught all 18.",
        variant: "prose",
      },
      {
        id: "s6",
        number: "§6",
        tocLabel: "CONSTRAINTS",
        heading: "RELIABILITY & CONSTRAINTS",
        body: "Here are the limits, up front. FinDoc runs one copy of each service, so if one crashes, that part is down until it's back. The database is on Oracle's free tier, which I can't restore from a backup, so a bad delete is final.",
        bodyAfter:
          "I also don't have dashboards or alerts for the apps yet. So right now, I'd find out about a problem by looking.",
        variant: "evaluation",
        metrics: [
          { metric: "Cluster", method: "TWO ARM NODES", result: "Better than one, not HA" },
          { metric: "FinDoc services", method: "ONE COPY EACH", result: "Short outage on a crash" },
          { metric: "Tunnel and gateway", method: "TWO COPIES EACH", result: "One can fail" },
          { metric: "Database", method: "ORACLE ALWAYS FREE", result: "No restore" },
        ],
      },
      {
        id: "s7",
        number: "§7",
        tocLabel: "NEXT WORK",
        heading: "NEXT WORK",
        body: "The to-do list is short: dashboards and alerts first, then a way to get the data back if the database goes. It's live, and I know where it's weak.",
        variant: "band",
        note: "it's live. two nodes still isn't HA. both true",
      },
    ],
    evaluationHeaders: ["OPERATING DETAIL", "CURRENT VALUE", "IMPLICATION"],
    notesLabel: "NOTES",
    notes: [
      "[1] The first version, with K3s and FluxCD on one server, started in April 2026.",
      "[2] Argo CD applies everything inside the cluster. Terraform is applied by hand.",
    ],
    nextLabel: "NEXT CASE STUDY",
    backToTopLabel: "BACK TO TOP ↑",
    next: {
      slug: "findoc",
      label: "FINDOC →",
      href: "/work/findoc",
    },
    seo: {
      title: "Portfolio GitOps: Kubernetes and Argo CD on Oracle Cloud | Daniel Thomas Jesudoss",
      description:
        "How I run a Kubernetes cluster on Oracle Cloud, defined in Git with Argo CD and Terraform and reached through a Cloudflare Tunnel. Runs FinDoc's backend.",
      openGraph: {
        title: "Portfolio GitOps: Kubernetes and Argo CD on Oracle Cloud | Daniel Thomas Jesudoss",
        description:
          "How I run a Kubernetes cluster on Oracle Cloud, defined in Git with Argo CD and Terraform and reached through a Cloudflare Tunnel. Runs FinDoc's backend.",
        type: "article",
      },
    },
  },
} as const satisfies Record<string, CaseStudy>;

export type CaseStudySlug = keyof typeof caseStudies;
