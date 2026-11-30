// Shared placeholder collection: replace these entries when the year is ready.
export const photos = [
  { title: 'Sea & light', subtitle: 'A study in blue', sky: '#abcbd4', sea: '#638d9b', sun: '#f8e2b4' },
  { title: 'The quiet hour', subtitle: 'A study in rose', sky: '#cbb6b4', sea: '#7b8299', sun: '#ffe0b4' },
  { title: 'After the rain', subtitle: 'A study in green', sky: '#c9d4c4', sea: '#648d83', sun: '#f1eed2' }
];
export const books = [
  { title: 'Book 01', subtitle: 'A place for a beginning', color: '#526f70' },
  { title: 'Book 02', subtitle: 'A place for another perspective', color: '#896d66' },
  { title: 'Book 03', subtitle: 'A place for a question', color: '#747b59' }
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
export function subscribe(listener) { listeners.add(listener); }
export function change(key, delta) {
  if (key === 'thought') state.thought = Math.max(0, Math.min(textLimit(), state.thought + delta));
  else { const count = key === 'seen' ? photos.length : books.length; state[key] = (state[key] + delta % count + count) % count; }
  for (const listener of listeners) listener(key);
}
export function selected(key) {
  if (key === 'thought') return { title: 'Still becoming.', copy: paragraphs.join('\n\n') };
  const item = key === 'seen' ? photos[state.seen] : books[state.read];
  return { ...item, copy: key === 'seen' ? 'Abstract image placeholder. A photograph and its caption will live here.' : 'Book placeholder. A title, author, and personal reading note will live here.' };
}
function wrap(text, width = 35) {
  const lines = []; let line = '';
  for (const word of text.split(' ')) { if ((line + word).length > width && line) { lines.push(line.trim()); line = ''; } line += word + ' '; }
  if (line) lines.push(line.trim()); return lines;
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
  g.fillStyle = '#81918d'; g.font = '18px Helvetica, sans-serif'; g.fillText('2026 · PLACEHOLDER', 45, 91);
  if (key === 'seen') {
    const p = photos[state.seen]; const grad = g.createLinearGradient(0, 125, 0, 716);
    grad.addColorStop(0, p.sky); grad.addColorStop(.52, '#ede0c5'); grad.addColorStop(.525, p.sea); grad.addColorStop(1, p.sky);
    g.fillStyle = grad; g.fillRect(25, 125, 718, 590);
    g.fillStyle = p.sun; g.beginPath(); g.arc(530, 365, 35, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 38; i++) { g.fillStyle = '#f7f2d61a'; g.fillRect(25, 440 + i * 7, 718, 1); }
    g.fillStyle = '#304d52'; g.font = '40px Helvetica, sans-serif'; g.fillText(p.title, 45, 775);
    g.font = '25px Helvetica, sans-serif'; g.fillText(p.subtitle, 45, 815);
  } else if (key === 'read') {
    // Neighbouring covers make the horizontal card sequence visible.
    g.fillStyle = '#d3d6ca'; g.fillRect(20, 220, 90, 400); g.fillRect(658, 220, 90, 400);
    g.fillStyle = books[state.read].color; g.fillRect(147, 155, 474, 540);
    g.fillStyle = '#ffffff16'; g.fillRect(157, 155, 6, 540);
    g.fillStyle = '#eaeade'; g.font = '21px Helvetica, sans-serif'; g.fillText('THE READING COLLECTION', 190, 218);
    g.font = '64px Georgia, serif'; g.fillText(item.title, 190, 400);
    g.font = '24px Helvetica, sans-serif'; g.fillText('TITLE & AUTHOR TO COME', 190, 635);
    g.fillStyle = '#304d52'; g.font = '30px Helvetica, sans-serif';
    wrap(item.subtitle, 34).forEach((line, i) => g.fillText(line, 45, 760 + i * 38));
    g.font = '23px Helvetica, sans-serif'; g.fillText('Swipe to browse the shelf', 45, 837);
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
    g.font = '22px Helvetica, sans-serif'; g.fillText(`${String(state[key] + 1).padStart(2, '0')} / 03`, 114, 919);
  } else { g.fillText('↑', 50, 920); g.fillText('↓', 250, 920); }
  g.font = '24px Helvetica, sans-serif'; g.fillText('Open detail  ⊕', 493, 919);
  return canvas;
}
