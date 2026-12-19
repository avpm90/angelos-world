// Gera src/data/cv.json a partir do objeto CV de ../curriculo/estilos.html (fonte da verdade do currículo)
// e copia o PDF oficial para public/. Telefone não vai para o site; o e-mail vai embaralhado (só vira link no clique).
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', 'curriculo');
if (!existsSync(join(root, 'estilos.html'))) { console.log('cv: skip: source folder not found, keeping committed cv.json'); process.exit(0); }
const html = readFileSync(join(root, 'estilos.html'), 'utf8');
const a = html.indexOf('const CV = {'), b = html.indexOf('\n};', a);
const CV = new Function(`${html.slice(a, b + 3)}\nreturn CV;`)();

const email = CV.contact.find(c => c.includes('@')) || '';
const [user, domain] = email.split('@');
const out = {
  name: 'Angelo Martins', role: CV.role, summary: CV.summary,
  location: CV.contact.find(c => !c.includes('@') && !/^\+?[\d\s()-]+$/.test(c) && !c.includes('.com')) || '',
  github: CV.contact.find(c => c.includes('github.com')) || '',
  mail: email ? [[...user].reverse().join(''), [...domain].reverse().join('')] : null,
  jobs: CV.jobs, projects: CV.projects, skills: CV.skills, education: CV.education, langs: CV.langs,
};
mkdirSync(join(here, '..', 'src', 'data'), { recursive: true });
writeFileSync(join(here, '..', 'src', 'data', 'cv.json'), JSON.stringify(out));
const pdf = join(root, 'Angelo Martins - CV.pdf');
if (existsSync(pdf)) { mkdirSync(join(here, '..', 'public'), { recursive: true }); copyFileSync(pdf, join(here, '..', 'public', 'Angelo-Martins-CV.pdf')); }
console.log(`cv: ${out.jobs.length} jobs, ${out.projects.length} projects, pdf ${existsSync(pdf) ? 'copied' : 'missing'}`);
