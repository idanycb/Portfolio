/** `file` names an `.mp4` and its `.webp` poster in `public/media/`. The videos have no sound. */
export type Video = { file: string; label: string };

export const videos = {
  findocTour: {
    file: "findoc-tour",
    label:
      "Screen recording of FinDoc: importing Apple's 10-K from SEC EDGAR, uploading a PDF, asking a question and opening its source, an amended Tesla filing, two teams that only see their own files, and the admin pages.",
  },
  findocAnswers: {
    file: "how-findoc-answers",
    label:
      "Animation: a filing and its job are saved together, a worker splits the filing into sections, and an amendment replaces one of them. A question then runs two searches, and the answer links back to its section.",
  },
  findocDeployment: {
    file: "how-findoc-is-deployed",
    label:
      "Animation: a new version is pushed to Git, Argo CD rolls it out to the cluster and undoes a change made by hand. A visitor's question then reaches FinDoc through a Cloudflare Tunnel, because the cluster has no open port.",
  },
} satisfies Record<string, Video>;
