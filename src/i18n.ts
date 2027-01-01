import type { CollectionEntry } from 'astro:content';

export type Lang = 'en' | 'de';

export const social = {
  linkedin: 'https://www.linkedin.com/in/andreas-hoch/',
  github: 'https://github.com/Andy-Hoch',
};

export const t = {
  en: {
    title: 'Andreas Hoch · Tag Management Expert & Web Developer',
    description: 'Andreas Hoch designs tracking setups and builds web applications. See his projects and read his thoughts on technology and theology.',
    headline: ['Tag Management Expert', '& Web Developer'],
    intro: "Hi, I'm Andy. Let's improve the internet, one step at a time.",
    skip: 'Skip to content',
    home: 'Home',
    menu: 'Menu',
    contact: 'Contact',
    close: 'Close',
    switchTo: 'Deutsch',
    sound: 'Sound (M)',
    email: 'hello@andy-hoch.me',
    allProjects: 'All projects',
    previousProject: 'Previous project',
    nextProject: 'Next project',
    projects: 'Projects',
    projectsIntro: "Things I've built, on my own and in teams.",
    blog: 'Blog',
    blogIntro: 'Thoughts on technology and theology.',
    blogEmpty: 'The first articles are on their way.',
    allPosts: 'All articles',
    backToBlog: 'All articles',
    filter: 'Filter by category',
    all: 'All',
    draft: 'Draft',
    shareIntro: "If you enjoyed this post, I'd be happy if you shared it with friends or colleagues!",
    share: 'Share blog post',
    linkCopied: 'Link copied',
    about: {
      kicker: 'About me',
      title: ['Technology in mind.', 'Theology at heart.'],
      text: 'I work at Credera Germany, designing tracking setups. On the side, I build my own web applications, from the database to an intuitive interface. And because I care not only about how things work but also what they are for, I write about technology and theology on the blog.',
      cta: 'Say hi',
    },
    contactText: "A question, a project or a thought on technology and theology? Write to me, I'd love to hear from you.",
    legal: [
      { label: 'Imprint', url: '/law-stuff/imprint.html' },
      { label: 'Privacy', url: '/law-stuff/privacy.html' },
    ],
  },
  de: {
    title: 'Andreas Hoch · Tag-Management-Experte & Webentwickler',
    description: 'Andreas Hoch konzipiert Tracking-Setups und baut Webanwendungen. Hier zeigt er seine Projekte und schreibt über Technologie und Theologie.',
    headline: ['Tag-Management-Experte', '& Webentwickler'],
    intro: 'Hi, ich bin Andy. Lass uns das Internet besser machen, Schritt für Schritt.',
    skip: 'Zum Inhalt springen',
    home: 'Startseite',
    menu: 'Menü',
    contact: 'Kontakt',
    close: 'Schließen',
    switchTo: 'English',
    sound: 'Ton (M)',
    email: 'hallo@andy-hoch.me',
    allProjects: 'Alle Projekte',
    previousProject: 'Vorheriges Projekt',
    nextProject: 'Nächstes Projekt',
    projects: 'Projekte',
    projectsIntro: 'Was ich gebaut habe, allein und im Team.',
    blog: 'Blog',
    blogIntro: 'Gedanken zu Technologie und Theologie.',
    blogEmpty: 'Die ersten Artikel sind unterwegs.',
    allPosts: 'Alle Artikel',
    backToBlog: 'Alle Artikel',
    filter: 'Nach Kategorie filtern',
    all: 'Alle',
    draft: 'Entwurf',
    shareIntro: 'Wenn dir dieser Post gefallen hat, dann freue ich mich, wenn du den Post mit Freunden oder Kollegen teilst!',
    share: 'Blogpost teilen',
    linkCopied: 'Link kopiert',
    about: {
      kicker: 'Über mich',
      title: ['Technologie im Kopf.', 'Theologie im Herzen.'],
      text: 'Ich arbeite bei Credera Germany und konzipiere Tracking-Setups. Nebenbei baue ich eigene Webanwendungen, von der Datenbank bis zur intuitiven Bedienung. Und weil mich nicht nur beschäftigt, wie Dinge funktionieren, sondern auch, wozu, schreibe ich im Blog über Technologie und Theologie.',
      cta: 'Sag Hallo',
    },
    contactText: 'Eine Frage, ein Projekt oder ein Gedanke zu Technologie und Theologie? Schreib mir, ich freue mich.',
    legal: [
      { label: 'Impressum', url: '/law-stuff/impressum.html' },
      { label: 'Datenschutz', url: '/law-stuff/datenschutz.html' },
    ],
  },
} as const;

/** German is the default, English lives below /en/. */
export const root = (lang: Lang) => (lang === 'en' ? '/en/' : '/');

/** Sections and pages of this site exist per language, so prefix them. */
export function resolveTarget(target: string, lang: Lang) {
  return target.startsWith('http') ? target : root(lang) + target.replace(/^\//, '');
}

export const formatDate = (date: Date, lang: Lang) =>
  date.toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export const byDate = (a: CollectionEntry<'blog'>, b: CollectionEntry<'blog'>) =>
  b.data.date.getTime() - a.data.date.getTime();

export const isVisible = (post: CollectionEntry<'blog'>) => import.meta.env.DEV || !post.data.draft;
