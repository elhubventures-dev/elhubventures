import fs from "fs";
import path from "path";
import { marked } from "marked";

export type InsightPost = {
  topic: string;
  slug: string;
  publishDate: string;
  modifiedDate: string;
  keyword: string;
  wordCount: number;
  readingMinutes: number;
};

function calendarPath() {
  return path.join(process.cwd(), "content_calendar.csv");
}

function insightsDir() {
  return path.join(process.cwd(), "insights");
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      quoted = !quoted;
      continue;
    }
    if (ch === "," && !quoted) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function readPostFileStats(slug: string, publishDate: string) {
  const mdPath = path.join(insightsDir(), `${slug}.md`);
  if (!fs.existsSync(mdPath)) {
    return {
      modifiedDate: publishDate,
      wordCount: 0,
      readingMinutes: 1,
    };
  }

  const stat = fs.statSync(mdPath);
  const pubTime = new Date(publishDate).getTime();
  const mtimeDate = stat.mtime.getTime() > pubTime ? stat.mtime : new Date(publishDate);
  const modifiedDate = mtimeDate.toISOString().slice(0, 10);

  const raw = fs.readFileSync(mdPath, "utf8");
  const plainText = raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`[\]()\-|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;
  const readingMinutes = Math.max(1, Math.round(wordCount / 220));

  return { modifiedDate, wordCount, readingMinutes };
}

export function getLivePosts(): InsightPost[] {
  const csvPath = calendarPath();
  if (!fs.existsSync(csvPath)) return [];

  const lines = fs.readFileSync(csvPath, "utf8").trim().split(/\r?\n/);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const posts: InsightPost[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) continue;
    const [topic, slug, publishDate, keyword] = parseCsvLine(line);
    if (!topic || !slug || !publishDate) continue;
    const postDate = new Date(publishDate);
    postDate.setHours(0, 0, 0, 0);
    if (postDate.getTime() <= today.getTime()) {
      const cleanSlug = slug.trim();
      const mdPath = path.join(insightsDir(), `${cleanSlug}.md`);
      if (!fs.existsSync(mdPath)) continue;
      const cleanPublishDate = publishDate.trim();
      const { modifiedDate, wordCount, readingMinutes } = readPostFileStats(
        cleanSlug,
        cleanPublishDate
      );
      posts.push({
        topic: topic.trim(),
        slug: cleanSlug,
        publishDate: cleanPublishDate,
        modifiedDate,
        keyword: (keyword || "").trim(),
        wordCount,
        readingMinutes,
      });
    }
  }

  return posts.sort(
    (a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
  );
}

export function getPost(slug: string) {
  return getLivePosts().find((post) => post.slug === slug);
}

export async function getPostHtml(slug: string) {
  const mdPath = path.join(insightsDir(), `${slug}.md`);
  if (!fs.existsSync(mdPath)) return null;
  const markdown = fs.readFileSync(mdPath, "utf8");
  return marked.parse(markdown);
}

export function getLatestPosts(count = 3) {
  return getLivePosts().slice(0, count);
}
