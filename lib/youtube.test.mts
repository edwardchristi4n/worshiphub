import { test } from "node:test";
import assert from "node:assert/strict";
import { parseYouTubeVideoId } from "./youtube.ts";

const VIDEO_ID = "dQw4w9WgXcQ";

test("mengenali bentuk link YouTube yang umum", () => {
  const links = [
    `https://www.youtube.com/watch?v=${VIDEO_ID}`,
    `https://youtube.com/watch?v=${VIDEO_ID}&t=30s`,
    `https://m.youtube.com/watch?v=${VIDEO_ID}&list=abc`,
    `http://www.youtube.com/watch?v=${VIDEO_ID}`,
    `https://youtu.be/${VIDEO_ID}?t=10`,
    `https://www.youtube.com/shorts/${VIDEO_ID}`,
    `https://www.youtube.com/embed/${VIDEO_ID}`,
    `https://www.youtube.com/live/${VIDEO_ID}`,
    `https://www.youtube-nocookie.com/embed/${VIDEO_ID}`,
    `www.youtube.com/watch?v=${VIDEO_ID}`,
    `youtu.be/${VIDEO_ID}`,
  ];
  for (const link of links) {
    assert.equal(parseYouTubeVideoId(link), VIDEO_ID, `harus terbaca: ${link}`);
  }
});

test("menolak link lain dan teks yang bukan YouTube", () => {
  for (const bad of [
    "",
    "   ",
    "https://vimeo.com/123456",
    "https://example.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?v=",
    "https://youtube.com/watch",
    "https://youtu.be/",
    "javascript:alert(1)",
    "https://youtube.com/watch?v=short",
    `https://youtube.com/watch?v=${VIDEO_ID}extra`,
    "bukan url sama sekali",
  ]) {
    assert.equal(parseYouTubeVideoId(bad), null, `harus ditolak: ${JSON.stringify(bad)}`);
  }
});
