/**
 * Used only by the visual editor: re-renders a page's sections with
 * Charlie's unsaved changes. Runs on demand (a Netlify Function); every
 * other page on the site is plain static HTML.
 */
import type { APIRoute } from 'astro';
import { experimental_createIslandRoute } from '@tinacms/astro/experimental';
import { islands } from '@/lib/islands';

export const prerender = false;
export const ALL: APIRoute = experimental_createIslandRoute(islands);
