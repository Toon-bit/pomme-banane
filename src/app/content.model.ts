export interface Content {
  categories: Category[];
  posts: Post[];
}

export interface Category {
  slug: string;
  name: string;
  parent: string | null;
  oldPath: string;
  description: string;
}

export interface Post {
  type: 'recipe' | 'article';
  slug: string;
  oldPath: string;
  title: string;
  date: string;
  excerpt: string;
  description: string;
  categories: string[];
  tags: string[];
  image: { src: string; alt: string; width: number; height: number };
  html: string;
  recipe: Recipe | null;
}

export interface Recipe {
  summary: string;
  servings: string | null;
  prepMinutes: number | null;
  cookMinutes: number | null;
  otherTime: { label: string; minutes: number } | null;
  courses: string[];
  ingredients: Group[];
  steps: Group[];
  notes: string;
}

export interface Group {
  name: string;
  items: string[];
}
