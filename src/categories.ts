/** The categories of the blog. The key goes into the article and into the address, like /blog/#analytics. */
export const categories = {
  'tag-management': { de: 'Tag Management', en: 'Tag management' },
  analytics: { de: 'Analytics', en: 'Analytics' },
  'web-development': { de: 'Webentwicklung', en: 'Web development' },
  theology: { de: 'Theologie', en: 'Theology' },
  general: { de: 'Allgemein', en: 'General' },
} as const;

export type Category = keyof typeof categories;
export const categoryNames = Object.keys(categories) as [Category, ...Category[]];
