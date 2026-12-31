// User-supplied 2026 photographs and reading collection; reflections remain placeholders.
import { photos } from './photo-collection.js?v=2026-photos-1';
export { photos };
export const books = [
  {
    "title": "On the Future of Our Educational Institutions",
    "authorCountry": "German",
    "author": "Friedrich Nietzsche",
    "language": "EN",
    "wordCount": 56640,
    "started": "2019/11/10",
    "duration": "2576d",
    "releaseYear": 1900,
    "isbn": "",
    "genre": "Philosophy-Education",
    "url": "",
    "finished": "2026/11/29",
    "status": "Y",
    "note": "8392",
    "color": "#526f70"
  },
  {
    "title": "置身事内",
    "authorCountry": "中",
    "author": "兰小欢",
    "language": "ZH",
    "wordCount": 240000,
    "started": "2024/3/30",
    "duration": "671d",
    "releaseYear": 2021,
    "isbn": "978-7-208-18406-0",
    "genre": "行政管理部门-关系-中国经济-经济发展-研究",
    "url": "https://book.douban.com/subject/36601306/",
    "finished": "2026/1/30",
    "status": "Y",
    "note": "21833",
    "color": "#777d63"
  },
  {
    "title": "500 Beautiful Words You Should Know",
    "authorCountry": "UK",
    "author": "Caroline Taggart",
    "language": "EN",
    "wordCount": 38400,
    "started": "2025/1/18",
    "duration": "419d",
    "releaseYear": 2020,
    "isbn": "978-1-78929-227-5",
    "genre": "Dictionary",
    "url": "",
    "finished": "2026/3/13",
    "status": "Y",
    "note": "19401",
    "color": "#806e7d"
  },
  {
    "title": "Klara and the Sun",
    "authorCountry": "UK",
    "author": "Kazuo Ishiguro",
    "language": "EN",
    "wordCount": 87965,
    "started": "2025/4/16",
    "duration": "428d",
    "releaseYear": 2021,
    "isbn": "978-0-571-36487-9",
    "genre": "Science fiction, Dystopian Fiction",
    "url": "https://book.douban.com/subject/35101065/",
    "finished": "2026/6/18",
    "status": "Y",
    "note": "394",
    "color": "#9b7b55"
  },
  {
    "title": "浮生六记",
    "authorCountry": "中",
    "author": "沈复",
    "language": "ZH",
    "wordCount": 45000,
    "started": "2025/5/7",
    "duration": "564d",
    "releaseYear": 1877,
    "isbn": "978-7-020-02831-3",
    "genre": "清代-自传",
    "url": "https://book.douban.com/subject/1088581/",
    "finished": "2026/11/22",
    "status": "Y",
    "note": "532",
    "color": "#667e77"
  },
  {
    "title": "恋人絮语",
    "authorCountry": "法",
    "author": "罗兰·巴特",
    "language": "ZH",
    "wordCount": 201000,
    "started": "2025/11/3",
    "duration": "98d",
    "releaseYear": 1977,
    "isbn": "978-7-208-13904-6",
    "genre": "解构主义-研究-法国-现代",
    "url": "https://book.douban.com/subject/26820598/",
    "finished": "2026/2/9",
    "status": "Y",
    "note": "6230",
    "color": "#926e71"
  },
  {
    "title": "白夜",
    "authorCountry": "俄",
    "author": "陀思妥耶夫斯基",
    "language": "ZH",
    "wordCount": 54000,
    "started": "2026/3/15",
    "duration": "5d",
    "releaseYear": 1848,
    "isbn": "978-7-5594-8733-9",
    "genre": "短篇小说",
    "url": "https://book.douban.com/subject/36930971/",
    "finished": "2026/3/20",
    "status": "Y",
    "note": "509",
    "color": "#657286"
  },
  {
    "title": "田园交响曲",
    "authorCountry": "法",
    "author": "安德烈·纪德",
    "language": "ZH",
    "wordCount": 162000,
    "started": "2026/6/12",
    "duration": "192d",
    "releaseYear": 1919,
    "isbn": "978-7-5217-7765-9",
    "genre": "短篇小说",
    "url": "https://book.douban.com/subject/6870105/",
    "finished": "2026/12/21",
    "status": "Y",
    "note": "311",
    "color": "#818666"
  },
  {
    "title": "在世与认知",
    "authorCountry": "中",
    "author": "陈嘉映",
    "language": "ZH",
    "wordCount": 76000,
    "started": "2026/7/8",
    "duration": "8d",
    "releaseYear": 2026,
    "isbn": "978-7-222-23167-2",
    "genre": "哲学",
    "url": "https://book.douban.com/subject/37112076/",
    "finished": "2026/7/16",
    "status": "Y",
    "note": "1669",
    "color": "#687c80"
  }
];
export const paragraphs = [
  'This is a space for a reflection. The words here are a layout study, waiting for the thoughts of 2026.',
  'A photograph, a passage, a moment: each will find a place within this world. The gallery leaves room for them to be seen without first opening a window.',
  'Scroll this surface to move through the text. Its place in the architecture stays still while the words move past.',
  'An observation may become a question. A question may remain open. This space can hold a short note or a longer essay, at the pace it asks to be read.',
  'The full reflection will also be available in a separate reading window, with the same words and a little more room.',
  'For now, the page remains unfinished. These paragraphs demonstrate the experience; they are not the annual reflection.',
  '留白，待续。 Space for what is still becoming.'
];
export const state = { seen: 0, read: 0, thought: 0 };
export const types = { seen: '所见 · PHOTOGRAPHY', thought: '所思 · REFLECTION', read: '所读 · BOOKS' };
const listeners = new Set();
const photoImages = new Map();
function photoImage(photo) {
  if (photoImages.has(photo.id)) return photoImages.get(photo.id);
  const image = new Image();
  const record = { image, ready: false, failed: false };
  photoImages.set(photo.id, record);
  image.decoding = 'async';
  image.onload = () => { record.ready = true; for (const listener of listeners) listener('seen'); };
  let fallback = false;
  image.onerror = () => {
    if (!fallback) { fallback = true; image.src = photo.fallback; }
    else { record.failed = true; for (const listener of listeners) listener('seen'); }
  };
  image.src = photo.src;
  return record;
}
export function subscribe(listener) { listeners.add(listener); }
export function change(key, delta) {
  if (key === 'thought') state.thought = Math.max(0, Math.min(textLimit(), state.thought + delta));
  else { const count = key === 'seen' ? photos.length : books.length; state[key] = (state[key] + delta % count + count) % count; }
  for (const listener of listeners) listener(key);
}
export function selected(key) {
  if (key === 'thought') return { title: 'Still becoming.', copy: paragraphs.join('\n\n') };
  const item = key === 'seen' ? photos[state.seen] : books[state.read];
  return { ...item, copy: key === 'seen' ? item.description : `${item.author} · ${item.releaseYear}\nCompleted ${item.finished}` };
}
function wrap(text, width = 35) {
  const lines = []; let line = '';
  for (const word of text.split(' ')) { if ((line + word).length > width && line) { lines.push(line.trim()); line = ''; } line += word + ' '; }
  if (line) lines.push(line.trim()); return lines;
}
function measuredWrap(g, text, maxWidth) {
  const tokens = /\s/.test(text) ? text.split(/\s+/) : [...text];
  const separator = /\s/.test(text) ? ' ' : '';
  const lines = []; let line = '';
  for (const token of tokens) {
    const candidate = line ? line + separator + token : token;
    if (line && g.measureText(candidate).width > maxWidth) { lines.push(line); line = token; }
    else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}
const textLines = paragraphs.flatMap(p => [...wrap(p, 28), '']);
function textLimit() { return Math.max(0, textLines.length * 58 - 570); }
export function scrollProgress() { return textLimit() ? Math.round(state.thought / textLimit() * 100) : 100; }
export function drawPanel(canvas, key) {
  const g = canvas.getContext('2d'); canvas.width = 768; canvas.height = 960;
  const item = selected(key);
  g.fillStyle = '#f1f0e7'; g.fillRect(0, 0, 768, 960);
  g.fillStyle = '#4c6466'; g.font = '23px -apple-system, Helvetica, sans-serif';
  g.fillText(types[key], 45, 57);
  g.fillStyle = '#81918d'; g.font = '18px Helvetica, sans-serif'; g.fillText(key === 'read' ? `2026 · ${books.length} BOOKS READ` : key === 'seen' ? `2026 · ${photos.length} PHOTOGRAPHS` : '2026 · PLACEHOLDER', 45, 91);
  if (key === 'seen') {
    const photo = photos[state.seen];
    const record = photoImage(photo);
    // Fit the whole photograph; portrait and landscape images retain their framing.
    if (record.ready) {
      const scale = Math.min(718 / record.image.naturalWidth, 590 / record.image.naturalHeight);
      const w = record.image.naturalWidth * scale, h = record.image.naturalHeight * scale;
      g.drawImage(record.image, 25 + (718 - w) / 2, 125 + (590 - h) / 2, w, h);
      photoImage(photos[(state.seen + 1) % photos.length]);
    } else {
      g.fillStyle = '#e0e7e2'; g.fillRect(25, 125, 718, 590);
      g.fillStyle = '#607b79'; g.font = '28px -apple-system, sans-serif';
      g.fillText(record.failed ? '照片暂时无法载入' : '正在载入照片…', 245, 430);
    }
    g.fillStyle = '#304d52'; g.font = '40px -apple-system, "PingFang SC", sans-serif'; g.fillText(photo.title, 45, 775);
    g.fillStyle = '#607b79'; g.font = '28px -apple-system, "PingFang SC", sans-serif';
    measuredWrap(g, photo.description, 665).slice(0, 2).forEach((line, i) => g.fillText(line, 45, 820 + i * 34));
  } else if (key === 'read') {
    // Original typographic cards represent the books; no jacket images are reproduced.
    const previous = books[(state.read + books.length - 1) % books.length];
    const next = books[(state.read + 1) % books.length];
    g.fillStyle = previous.color; g.globalAlpha = .28; g.fillRect(20, 220, 90, 400);
    g.fillStyle = next.color; g.fillRect(658, 220, 90, 400); g.globalAlpha = 1;
    g.fillStyle = item.color; g.fillRect(147, 155, 474, 540);
    g.fillStyle = '#ffffff16'; g.fillRect(157, 155, 6, 540);
    g.fillStyle = '#eaeade'; g.font = '20px Helvetica, sans-serif'; g.fillText('THE READING COLLECTION', 185, 218);
    let size = 52, lines;
    do { g.font = `${size}px Georgia, "Songti SC", serif`; lines = measuredWrap(g, item.title, 390); if (lines.length <= 5 || size <= 34) break; size -= 2; } while (true);
    const lineHeight = size * 1.3;
    const startY = 355 - (lines.length - 1) * lineHeight / 2;
    lines.forEach((line, i) => g.fillText(line, 185, startY + i * lineHeight));
    g.font = '27px -apple-system, Helvetica, sans-serif';
    measuredWrap(g, item.author, 390).forEach((line,i) => g.fillText(line, 185, 580 + i * 35));
    g.font = '23px Helvetica, sans-serif'; g.fillText(`${item.releaseYear} · ${item.language}`, 185, 650);
    g.fillStyle = '#304d52'; g.font = '25px -apple-system, Helvetica, sans-serif';
    g.fillText(`Completed ${item.finished}`, 45, 758);
    g.fillStyle = '#6c817e'; g.font = '23px Helvetica, sans-serif';
    g.fillText(`${item.wordCount.toLocaleString('en-US')} words · ${item.duration}`, 45, 802);
    g.fillText('Swipe to browse the shelf', 45, 838);
  } else {
    g.fillStyle = '#304d52'; g.font = '48px Georgia, serif'; g.fillText(item.title, 45, 162);
    g.save(); g.beginPath(); g.rect(45, 204, 654, 570); g.clip();
    g.font = '42px Helvetica, sans-serif';
    textLines.forEach((line, i) => { const y = 235 + i * 58 - state.thought; if (y > 175 && y < 820) g.fillText(line, 45, y); });
    g.restore();
    const limit = textLimit(); g.fillStyle = '#d5dbd2'; g.fillRect(722, 204, 3, 570);
    g.fillStyle = '#637e79'; g.fillRect(720, 204 + (limit ? state.thought / limit : 0) * 480, 7, 90);
    g.fillStyle = '#6c817e'; g.font = '22px Helvetica, sans-serif';
    g.fillText('Scroll or swipe vertically to read', 45, 828);
  }
  g.fillStyle = '#d6ddd5'; g.fillRect(25, 865, 718, 1);
  g.fillStyle = '#3d595b'; g.font = '26px Helvetica, sans-serif';
  if (key !== 'thought') {
    g.fillText('‹', 52, 920); g.fillText('›', 262, 920);
    g.font = '22px Helvetica, sans-serif'; g.fillText(`${String(state[key] + 1).padStart(2, '0')} / ${String(key === 'read' ? books.length : photos.length).padStart(2, '0')}`, 114, 919);
  } else { g.fillText('↑', 50, 920); g.fillText('↓', 250, 920); }
  g.font = '24px Helvetica, sans-serif'; g.fillText('Open detail  ⊕', 493, 919);
  return canvas;
}
