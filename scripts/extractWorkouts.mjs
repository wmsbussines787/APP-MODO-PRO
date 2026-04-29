import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const inputPath = resolve(root, 'public/plan.html');
const outputPath = resolve(root, 'src/data/workouts.json');

function decodeEntities(value = '') {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function stripTags(value = '') {
  return decodeEntities(value.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function matchAll(value, regex) {
  return Array.from(value.matchAll(regex));
}

function firstText(value, regex, fallback = '') {
  const match = value.match(regex);
  return match ? stripTags(match[1]) : fallback;
}

function attr(value, name) {
  const match = value.match(new RegExp(`${name}="([^"]+)"`));
  return match ? decodeEntities(match[1]) : '';
}

function parseStats(panelHtml) {
  const headerHtml = panelHtml.match(/<header>([\s\S]*?)<\/header>/)?.[1] || panelHtml;
  return matchAll(
    headerHtml,
    /<div class="stat"><div class="stat-val">([\s\S]*?)<\/div><div class="stat-lbl">([\s\S]*?)<\/div><\/div>/g
  ).map(([, value, label]) => ({
    value: stripTags(value),
    label: stripTags(label),
  }));
}

function parseNav(panelHtml) {
  return matchAll(panelHtml, /<button class="tab[^"]*"[^>]*>([\s\S]*?)<\/button>/g).map(([, block]) => ({
    label: firstText(block, /<span class="tab-day">([\s\S]*?)<\/span>/),
    name: firstText(block, /<span class="tab-name">([\s\S]*?)<\/span>/),
  }));
}

function parseWarmups(sectionHtml) {
  return matchAll(sectionHtml, /<div class="warmup-card">([\s\S]*?)(?=<div class="warmup-card">|<\/div>\s*<div class="section-title"|<\/div>\s*<section|<div class="section-title">Entrenamiento)/g)
    .map(([, block]) => ({
      name: firstText(block, /<div class="warmup-name">([\s\S]*?)<\/div>/),
      reps: firstText(block, /<div class="warmup-reps">([\s\S]*?)<\/div>/),
    }))
    .filter((warmup) => warmup.name);
}

function parseTags(block = '') {
  return matchAll(block, /<span class="muscle-tag">([\s\S]*?)<\/span>/g)
    .map(([, tag]) => stripTags(tag))
    .filter(Boolean);
}

function parseExercises(sectionHtml, sectionId) {
  return matchAll(sectionHtml, /<tr>([\s\S]*?)<\/tr>/g)
    .map(([, row]) => row)
    .filter((row) => row.includes('class="ex-name"'))
    .map((row, index) => {
      const cells = matchAll(row, /<td(?:\s[^>]*)?>([\s\S]*?)<\/td>/g).map(([, cell]) => cell);
      const nameCell = cells[0] || '';
      return {
        id: `${sectionId}-ex-${index}`,
        name: firstText(nameCell, /<div class="ex-name">([\s\S]*?)<\/div>/),
        tags: parseTags(nameCell),
        muscles: parseTags(cells[1] || ''),
        sets: firstText(row, /<span class="sets-badge">([\s\S]*?)<\/span>/),
        reps: firstText(row, /<div class="reps-text">([\s\S]*?)<\/div>/),
        details: firstText(row, /<div class="reps-detail">([\s\S]*?)<\/div>/),
        rest: firstText(row, /<div class="rest-badge">([\s\S]*?)<\/div>/).replace('⏱', '').trim(),
        notes: firstText(row, /<td class="notes-text">([\s\S]*?)<\/td>/),
      };
    });
}

function parseDays(panelHtml, weekIndex) {
  const nav = parseNav(panelHtml);
  return matchAll(panelHtml, /<section id="([^"]+)" class="day-section[^"]*">([\s\S]*?)<\/section>/g).map(
    ([, sectionId, sectionHtml], dayIndex) => {
      const header = sectionHtml.match(/<div class="day-header">([\s\S]*?)<\/div>\s*<\/div>/);
      const isRest = !header || sectionId.includes('dia4');
      return {
        id: sectionId,
        shortId: `dia${dayIndex + 1}`,
        label: nav[dayIndex]?.label || `Día ${dayIndex + 1}`,
        name: nav[dayIndex]?.name || 'Descanso',
        title: firstText(sectionHtml, /<h2[^>]*>([\s\S]*?)<\/h2>/, `Día ${dayIndex + 1} - Descanso Activo`),
        subtitle: firstText(sectionHtml, /<div class="day-header-left">[\s\S]*?<p>([\s\S]*?)<\/p>/) || firstText(sectionHtml, /<p[^>]*>([\s\S]*?)<\/p>/),
        badges: matchAll(sectionHtml, /<span class="badge[^"]*">([\s\S]*?)<\/span>/g).map(([, badge]) => stripTags(badge)),
        warmups: parseWarmups(sectionHtml),
        exercises: parseExercises(sectionHtml, sectionId),
        isRest,
        weekIndex,
      };
    }
  );
}

function parseWeeks(html) {
  return matchAll(html, /<div id="(semana\d+)" class="week-panel[^"]*"[^>]*>([\s\S]*?)(?=<div id="semana\d+" class="week-panel|<div id="imageZoomModal")/g).map(
    ([, weekId, panelHtml], index) => ({
      id: weekId,
      number: index + 1,
      title: firstText(panelHtml, /<header>[\s\S]*?<h1>([\s\S]*?)<\/h1>/).replace('💪', '').trim() || `Semana ${index + 1}`,
      subtitle: firstText(panelHtml, /<header>[\s\S]*?<p>([\s\S]*?)<\/p>/),
      stats: parseStats(panelHtml),
      days: parseDays(panelHtml, index + 1),
    })
  );
}

const html = readFileSync(inputPath, 'utf8');
const workouts = parseWeeks(html);

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(workouts, null, 2)}\n`);

const exerciseCount = workouts.reduce(
  (sum, week) => sum + week.days.reduce((daySum, day) => daySum + day.exercises.length, 0),
  0
);

console.log(`Generated ${outputPath}`);
console.log(`Weeks: ${workouts.length}`);
console.log(`Days: ${workouts.reduce((sum, week) => sum + week.days.length, 0)}`);
console.log(`Exercises: ${exerciseCount}`);
