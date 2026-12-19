/**
 * Generates public/jobel-golde-resume.pdf — a one-pager built from the same
 * data shown on the site, rendered in the HIFI brand:
 *
 *   Void Black canvas · Paper White type · Lemon Signal accent
 *   Space Grotesk for reading · Space Mono for the console labels
 *   1px white-at-20% hairlines · square geometry · no shadows
 *
 * The fonts live in `fonts/` (Space Grotesk and Space Mono, OFL-licensed) and
 * are embedded straight into the PDF, so the file renders identically
 * everywhere.
 *
 * Usage: npm run generate:resume
 */
import PDFDocument from 'pdfkit';
import { createWriteStream, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fontDir = join(root, 'fonts');

/* ── Brand palette (mirrors app/globals.css) ─────────────── */
const VOID = '#000000';
const LEMON = '#f2ff66';
const PAPER = '#ffffff';
const MIST = '#b2b2b2';
const ASH = '#808080';
const HAIRLINE = '#333333';

const doc = new PDFDocument({
  size: 'LETTER',
  margins: { top: 52, bottom: 52, left: 60, right: 60 },
  info: { Title: 'Jobel V. Golde — Resume', Author: 'Jobel V. Golde' },
  autoFirstPage: true,
});

doc.pipe(createWriteStream(join(root, 'public', 'jobel-golde-resume.pdf')));

/* ── Fonts ─────────────────────────────────────────────────── */
const FONT_FILES = {
  grotesk: 'SpaceGrotesk-Regular.ttf',
  groteskMedium: 'SpaceGrotesk-Medium.ttf',
  groteskSemiBold: 'SpaceGrotesk-SemiBold.ttf',
  mono: 'SpaceMono-Regular.ttf',
  monoBold: 'SpaceMono-Bold.ttf',
};

const fontAvailable = Object.values(FONT_FILES).every((file) =>
  existsSync(join(fontDir, file)),
);

if (fontAvailable) {
  doc.registerFont('Grotesk', join(fontDir, FONT_FILES.grotesk));
  doc.registerFont('GroteskMedium', join(fontDir, FONT_FILES.groteskMedium));
  doc.registerFont('GroteskSemiBold', join(fontDir, FONT_FILES.groteskSemiBold));
  doc.registerFont('Mono', join(fontDir, FONT_FILES.mono));
  doc.registerFont('MonoBold', join(fontDir, FONT_FILES.monoBold));
} else {
  console.warn('· fonts/ missing — falling back to the PDF core fonts.');
}

const GROTESK = fontAvailable ? 'Grotesk' : 'Helvetica';
const GROTESK_SEMI = fontAvailable ? 'GroteskSemiBold' : 'Helvetica-Bold';
const MONO = fontAvailable ? 'Mono' : 'Courier';
const MONO_BOLD = fontAvailable ? 'MonoBold' : 'Courier-Bold';

const pageW = doc.page.width - doc.page.margins.left - doc.page.margins.right;

/* ── Void Black canvas ─────────────────────────────────────── */
function paintPage() {
  doc.rect(0, 0, doc.page.width, doc.page.height).fill(VOID);
}
paintPage();
doc.on('pageAdded', paintPage);

/* ── Helpers ────────────────────────────────────────────────── */
function sectionTitle(text) {
  doc
    .fillColor(LEMON)
    .font(MONO_BOLD)
    .fontSize(9)
    .text(text.toUpperCase(), { characterSpacing: 1.6 })
    .moveDown(0.3);
  doc
    .moveTo(doc.x, doc.y)
    .lineTo(doc.x + pageW, doc.y)
    .lineWidth(0.6)
    .strokeColor(HAIRLINE)
    .stroke()
    .moveDown(0.55);
}

/* ── Header ─────────────────────────────────────────────────── */
doc
  .fillColor(PAPER)
  .font(GROTESK)
  .fontSize(30)
  .text('Jobel V. Golde', { characterSpacing: 0.5 })
  .moveDown(0.1);

doc
  .fillColor(LEMON)
  .font(GROTESK_SEMI)
  .fontSize(12)
  .text('Full Stack Developer', { characterSpacing: 0.4 })
  .moveDown(0.3);

doc
  .fillColor(ASH)
  .font(MONO)
  .fontSize(8.5)
  .text(
    'Bulan, Sorsogon, Philippines  ·  +63 993 054 3293  ·  jobelgolde45@gmail.com',
  )
  .text(
    'github.com/jobelGolde12  ·  linkedin.com/in/jobel-golde-6a8822411  ·  jobelgolde.dev',
    { link: 'https://jobelgolde.dev' },
  )
  .moveDown(0.45);

// The Lemon Signal rule under the header
doc
  .moveTo(doc.x, doc.y)
  .lineTo(doc.x + 72, doc.y)
  .lineWidth(3)
  .strokeColor(LEMON)
  .stroke()
  .moveDown(0.8);

/* ── Summary ────────────────────────────────────────────────── */
sectionTitle('Summary');
doc
  .fillColor(MIST)
  .font(GROTESK)
  .fontSize(10)
  .text(
    'Full-stack developer building systems that stay boring under load. Experienced across Laravel, Vue.js, React, and Next.js — from schema design and REST APIs to deployment. BSIT student at Sorsogon State University (2022–2026), contributing to meaningful projects while deepening my knowledge of software development.',
    { lineGap: 2.5 },
  )
  .moveDown(0.5);

/* ── Skills ─────────────────────────────────────────────────── */
sectionTitle('Skills');
const skillRows = [
  ['Programming', 'JavaScript, PHP, Java, C++'],
  ['Web Development', 'Laravel, Vue.js, React.js, Next.js, HTML, CSS, Bootstrap, Tailwind, Inertia.js, TypeScript'],
  ['Databases', 'MySQL, phpMyAdmin'],
  ['Tools', 'Git/GitHub, VS Code, XAMPP, Postman, Figma, Docker'],
  ['Networking', 'LAN/WAN, IP Addressing, Wireshark'],
];
for (const [label, value] of skillRows) {
  doc
    .font(GROTESK_SEMI)
    .fontSize(9.5)
    .fillColor(PAPER)
    .text(`${label}: `, { continued: true })
    .font(GROTESK)
    .fillColor(MIST)
    .text(value); // default width = remaining line space (wraps at right margin)
}
doc.moveDown(0.5);

/* ── Projects ───────────────────────────────────────────────── */
sectionTitle('Selected Projects');
const projects = [
  {
    name: 'Profanity Detection API',
    tech: 'Laravel · REST API · React',
    desc: 'Custom profanity detection API specialized in Tagalog and regional Filipino terms. Designed to integrate with posts, comments, and messaging systems to automatically detect and block inappropriate language. Deployed and integrated by external services.',
  },
  {
    name: 'Lost and Found System',
    tech: 'Laravel · Vue.js · Inertia',
    desc: 'Capstone project — community platform for reporting and recovering lost items with real-time status updates and searchable categorized listings.',
  },
  {
    name: 'Protec Damayan',
    tech: 'Laravel · Vue.js · SMS Integration',
    desc: 'Mutual-aid system for fund records and disbursements with automated SMS death announcements via Semaphore.',
  },
  {
    name: 'School Portal',
    tech: 'Laravel · Vue.js · Inertia.js',
    desc: 'Student information and access system with role-based authentication for students, teachers, and administrators.',
  },
];
for (const p of projects) {
  doc
    .fillColor(PAPER)
    .font(GROTESK_SEMI)
    .fontSize(10)
    .text(p.name, { continued: true })
    .fillColor(LEMON)
    .font(MONO)
    .fontSize(8)
    .text(`   ${p.tech}`)
    .fillColor(MIST)
    .font(GROTESK)
    .fontSize(9)
    .text(p.desc, { lineGap: 1.5 })
    .moveDown(0.35);
}

/* ── Education & Languages ──────────────────────────────────── */
sectionTitle('Education & Languages');
doc
  .font(GROTESK_SEMI)
  .fontSize(9.5)
  .fillColor(PAPER)
  .text('Bachelor of Science in Information Technology', { continued: true })
  .fillColor(MIST)
  .font(GROTESK)
  .text('   (2022–2026)', { width: pageW })
  .font(GROTESK)
  .fontSize(9)
  .text('Sorsogon State University — Bulan Campus')
  .moveDown(0.35)
  .font(GROTESK_SEMI)
  .fontSize(9.5)
  .fillColor(PAPER)
  .text('Languages: ', { continued: true })
  .font(GROTESK)
  .fillColor(MIST)
  .text('English, Filipino');

/* ── Footer rule ────────────────────────────────────────────── */
const footerY = doc.page.height - 46;

// Writing below the bottom margin makes PDFKit open a new page, so the
// margin is lifted for the footer and restored straight after.
const bottomMargin = doc.page.margins.bottom;
doc.page.margins.bottom = 0;

doc
  .moveTo(doc.page.margins.left, footerY)
  .lineTo(doc.page.width - doc.page.margins.right, footerY)
  .lineWidth(0.6)
  .strokeColor(HAIRLINE)
  .stroke();

doc
  .fillColor(ASH)
  .font(MONO)
  .fontSize(7.5)
  .text('jobelgolde.dev', doc.page.margins.left, footerY + 10, {
    width: pageW,
    align: 'center',
    characterSpacing: 0.8,
    lineBreak: false,
  });

doc.page.margins.bottom = bottomMargin;

doc.end();
console.log('Generated public/jobel-golde-resume.pdf');
