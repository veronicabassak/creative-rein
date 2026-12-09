/**
 * Page data for the site and for the visual editor.
 *
 * Pages are read through Tina's generated client rather than straight from
 * the JSON files, because in the editor the same call returns Charlie's
 * unsaved changes (the "overlay") so the preview updates as she types.
 *
 * Tina returns its own shape (null for empty fields, `__typename` instead of
 * `_template`), so `toPage()` converts it back to the shape the section
 * components already use and applies the same checks and defaults as
 * src/content.config.ts.
 */
import { requestWithMetadata } from '@tinacms/astro/data';
import client from '../../tina/__generated__/client';
import { pageSchema, type PageData } from '@/content.config';

export const getPage = (slug: string) =>
  requestWithMetadata(client.queries.page({ relativePath: `${slug}.json` }), { priority: 'primary' });

export type TinaPageResult = Awaited<ReturnType<typeof getPage>>;
export type TinaPage = TinaPageResult['data']['page'];

/** "PageSectionsTextPhoto" → "textPhoto" */
function templateName(typename: string): string {
  const name = typename.replace(/^PageSections/, '');
  return name.charAt(0).toLowerCase() + name.slice(1);
}

/** The page's sections exactly as Tina returned them (used for click-to-edit). */
export function rawSections(page: TinaPage | null | undefined): unknown[] {
  return ((page?.sections ?? []) as unknown[]).filter((section) => section != null);
}

export function toPage(page: TinaPage | null | undefined): PageData | null {
  if (!page) return null;
  const sections = rawSections(page).map((section) => {
    const { __typename, ...rest } = section as { __typename?: string } & Record<string, unknown>;
    return __typename ? { ...rest, _template: templateName(__typename) } : rest;
  });
  const parsed = pageSchema.safeParse({ ...page, sections });
  if (!parsed.success) {
    console.warn('[tina] page data did not match the schema', parsed.error.issues);
    return null;
  }
  return parsed.data;
}
