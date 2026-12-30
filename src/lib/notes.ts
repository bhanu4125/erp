export interface NoteLike {
  subject: string;
  semester: string;
  title: string;
  faculty: string;
  fileUrl: string;
  bookmarked: boolean;
}

const SYLLABUS_BY_SUBJECT: Record<string, string[]> = {
  "Machine Learning": [
    "Unit 1 - Introduction to ML, types of learning",
    "Unit 2 - Regression and classification",
    "Unit 3 - Decision trees and random forests",
    "Unit 4 - Neural networks and backpropagation",
    "Unit 5 - Clustering, dimensionality reduction and evaluation",
  ],
  "Web Technologies": [
    "Unit 1 - HTML, CSS and JavaScript fundamentals",
    "Unit 2 - React components, props and state",
    "Unit 3 - Hooks, routing and forms",
    "Unit 4 - APIs, fetching and state management",
    "Unit 5 - Deployment, accessibility and testing",
  ],
  "Compiler Design": [
    "Unit 1 - Lexical analysis and regular expressions",
    "Unit 2 - Syntax analysis and parsing",
    "Unit 3 - Semantic analysis and type checking",
    "Unit 4 - Intermediate code generation",
    "Unit 5 - Code optimisation and code generation",
  ],
};

/** Unit syllabus shown in the note preview, scoped to the note's subject. */
export function syllabusUnitsFor(note: NoteLike): string[] {
  const known = SYLLABUS_BY_SUBJECT[note.subject];
  if (known) return known;
  return [
    `Unit 1 - Foundations of ${note.subject}`,
    `Unit 2 - Core concepts of ${note.subject}`,
    `Unit 3 - Advanced topics in ${note.subject}`,
    `Unit 4 - Applications and case studies`,
    `Unit 5 - Revision and previous-year questions`,
  ];
}

/** Text payload used when a note has no hosted file to download. */
export function noteDownloadText(note: NoteLike): string {
  return [
    note.title,
    "",
    `Subject: ${note.subject}`,
    `Semester: ${note.semester}`,
    `Faculty: ${note.faculty}`,
    `Bookmarked: ${note.bookmarked ? "Yes" : "No"}`,
    "",
    "Unit syllabus:",
    ...syllabusUnitsFor(note).map((unit) => `- ${unit}`),
  ].join("\n");
}

/** Human-readable share link for a note (hosted URL when available). */
export function noteShareLink(note: NoteLike): string {
  if (note.fileUrl) return note.fileUrl;
  const slug = note.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `https://vvit.net/erp/notes/${note.semester}/${slug || "note"}`;
}

/** Triggers a browser download: hosted file when present, otherwise a generated summary file. */
export function triggerNoteDownload(note: NoteLike): void {
  if (typeof document === "undefined") return;
  const anchor = document.createElement("a");
  if (note.fileUrl) {
    anchor.href = note.fileUrl;
    anchor.download = "";
    anchor.target = "_blank";
    anchor.rel = "noreferrer";
  } else if (typeof URL !== "undefined" && "createObjectURL" in URL) {
    const blob = new Blob([noteDownloadText(note)], { type: "text/plain;charset=utf-8" });
    anchor.href = URL.createObjectURL(blob);
    anchor.download = `${note.title.replace(/[^\w-]+/g, "-")}.txt`;
  } else {
    return;
  }
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  if (anchor.href.startsWith("blob:") && typeof URL !== "undefined" && "revokeObjectURL" in URL) {
    URL.revokeObjectURL(anchor.href);
  }
}
