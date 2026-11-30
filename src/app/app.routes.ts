import type { Routes } from '@angular/router';
import { AboutPage } from './pages/about/about';
import { HomePage } from './pages/home/home';
import { LegalPage } from './pages/legal/legal';
import { ListPage } from './pages/list/list';
import { NotFoundPage } from './pages/not-found/not-found';
import { PostPage } from './pages/post/post';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Pomme Banane - La gourmandise au végétal !' },
  { path: 'recettes', component: ListPage, data: { type: 'recipe' } },
  { path: 'recettes/categorie/articles', redirectTo: '/articles' },
  { path: 'recettes/categorie/:slug', component: ListPage, data: { type: 'recipe' } },
  { path: 'recettes/:slug', component: PostPage, data: { type: 'recipe' } },
  { path: 'articles', component: ListPage, data: { type: 'article' } },
  { path: 'articles/:slug', component: PostPage, data: { type: 'article' } },
  { path: 'a-propos', component: AboutPage, title: 'À propos - Pomme Banane' },
  { path: 'mentions-legales', component: LegalPage, title: 'Mentions légales - Pomme Banane' },
  { path: '**', component: NotFoundPage, title: 'Page introuvable - Pomme Banane' },
];
