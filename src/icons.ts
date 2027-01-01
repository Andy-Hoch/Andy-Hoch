/** Stroke icons on a 24 × 24 grid. Add a path here to make a new icon available. */
export const icons = {
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  pen: 'M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4',
  spark: 'M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.6-6 8-6s8 2 8 6',
  star: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3 7.6 14 3 9.6l6.3-.8z',
  link: 'M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1',
  arrow: 'M7 17L17 7M8 7h9v9',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  sound: 'M3 10v4M7.5 7v10M12 3v18M16.5 7v10M21 10v4',
  silent: 'M3 10v4M7.5 7.5v9M12 12v9M12 3v4M16.5 7v5M21 10v4M3 3l18 18',
  share: 'M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1',
  close: 'M6 6l12 12M18 6L6 18',
} as const;

export type IconName = keyof typeof icons;
export const iconNames = Object.keys(icons) as [IconName, ...IconName[]];
