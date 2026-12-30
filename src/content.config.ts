import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categoryNames } from './categories';
import { iconNames } from './icons';

const localized = z.object({ en: z.string(), de: z.string() });
/** Position of the dot in percent of the background picture, plus the length of the line above it. */
const position = z.object({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  stem: z.number().min(0).max(40).default(14),
});

/** The buttons on the start page. One file per button. */
const pins = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/pins' }),
  schema: z.object({
    label: localized,
    /** "#section" on the start page, "/path/" on this site, or a full URL. */
    target: z.string().regex(/^(#|\/|https?:\/\/)/),
    icon: z.enum(iconNames),
    order: z.number(),
    desktop: position,
    mobile: position,
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '{en,de}/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      kicker: z.string(),
      /** A small label next to the kicker, for example that an app is discontinued. */
      notice: z.string().optional(),
      summary: z.string(),
      tags: z.array(z.string()),
      image: image(),
      imageAlt: z.string(),
      /** "browser" draws a window around the image, "none" shows it as it is. */
      frame: z.enum(['browser', 'none']).default('browser'),
      links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
      order: z.number(),
      /** Featured projects are shown on the start page. */
      featured: z.boolean().default(false),
    }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    lang: z.enum(['en', 'de']),
    /** Any number of keys from src/categories.ts. */
    categories: z.array(z.enum(categoryNames)).default([]),
    /** Drafts are only visible with "npm run dev". */
    draft: z.boolean().default(false),
  }),
});

export const collections = { pins, projects, blog };
