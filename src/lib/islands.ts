/**
 * Editable regions for Tina's visual editor. Each entry tells
 * /tina-island/[name] how to fetch and re-render one region.
 */
import type { IslandRegistry } from '@tinacms/astro/experimental';
import PageBody from '@/components/islands/PageBody.astro';
import { getPage, type TinaPageResult } from './tina';

export const islands: IslandRegistry = {
  page: {
    fetch: (_request, params) => getPage(params.get('slug') ?? 'home'),
    component: PageBody,
    wrapper: { tag: 'div' },
    propsFromData: (data) => ({ page: (data as TinaPageResult).data?.page }),
  },
};
