export type Q = {
  id: string;
  type:
    | "single"
    | "multi"
    | "boolean"
    | "match"
    | "gap"
    | "sort"
    | "table"
    | "text"
    | "case"
    | "diagram"
    | "errors"
    | "symbol"
    | "connect";
  prompt: string;
  context?: string;
  tip?: string;
  transfer?: boolean;
  options?: string[];
  rows?: string[];
  answer: string[];
  why: string;
  level?: 1 | 2 | 3;
  graph?: Graph;
  /** Shared worksheet with all subtask solutions hidden until submission. */
  examGraph?: Graph;
  solutionGraph?: Graph;
  source: string;
};
export type Graph = {
  kind: "epk" | "bpmn" | "wkd";
  nodes: {
    id: string;
    shape: string;
    label: string;
    lane?: string;
    parts?: string[];
    row?: number;
    col?: number;
  }[];
  edges: [string, string, string?][];
};
export type Lesson = {
  id: string;
  title: string;
  goal: string;
  sections: { title: string; body: string; graph?: Graph }[];
  cards: [string, string][];
  questions: Q[];
  summary: string;
  simulation?: boolean;
};
export type Chapter = { id: string; title: string; lessons: Lesson[] };
export type Course = {
  id: string;
  subject: string;
  field: string;
  title: string;
  chapters: Chapter[];
};
