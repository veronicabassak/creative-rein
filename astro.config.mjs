// @ts-check
import { defineConfig } from 'astro/config';
import tina from '@tinacms/astro/integration';
import { tinaAdminDevRedirect } from '@tinacms/astro/vite';

/**
 * Every page is built as static HTML. The one exception is /tina-island/,
 * the endpoint TinaCMS's visual editor calls to preview unsaved changes;
 * it needs a server, so on Netlify it becomes a Netlify Function.
 */
async function getAdapter() {
  // imageCDN off: photos are resized at build time, as before.
  if (process.env.NETLIFY) return (await import('@astrojs/netlify')).default({ imageCDN: false });
  return (await import('@astrojs/node')).default({ mode: 'standalone' });
}

export default defineConfig({
  // Used for canonical URLs and the sitemap. Change if the domain changes.
  site: 'https://creativerein.co.uk',
  output: 'static',
  adapter: await getAdapter(),
  // 'ignore' rather than 'always' because Tina's editor calls /tina-island/page without a slash.
  trailingSlash: 'ignore',
  integrations: [tina()],
  // Photos just uploaded in the editor are previewed from Tina's media server.
  image: {
    remotePatterns: [{ protocol: 'https', hostname: 'assets.tina.io' }],
  },
  vite: {
    plugins: [tinaAdminDevRedirect()],
    ssr: {
      noExternal: ['@tinacms/astro', '@tinacms/bridge'],
    },
  },
});
