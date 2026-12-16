import {defineConfig,envField} from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import config from './astro-paper.config';
import {unified} from '@astrojs/markdown-remark';
import aliases from './src/legacy-aliases.json';
import legacyHeadings from './src/utils/rehype-legacy-headings.mjs';
import siteLinks from './src/utils/rehype-site-links.mjs';
import staticMermaid from './src/utils/remark-static-mermaid.mjs';
export default defineConfig({
 site:config.site.url,
 trailingSlash:'always',
 output:'static',
 integrations:[sitemap({filter:page=>!page.endsWith('/404/')&&!page.endsWith('/404.html')&&!page.endsWith('/archives/')&&!Object.hasOwn(aliases,new URL(page).pathname)&&!/\/posts\/.+/.test(new URL(page).pathname)})],
 i18n:{locales:['en'],defaultLocale:'en',routing:{prefixDefaultLocale:false}},
 markdown:{processor:unified({remarkPlugins:[staticMermaid],rehypePlugins:[legacyHeadings,siteLinks]}),shikiConfig:{themes:{light:'min-light',dark:'night-owl'},defaultColor:false,wrap:false,
  transformers:[{span(node) {
   if(typeof node.properties.style !== 'string') return;
   node.properties.style = node.properties.style
    .replace(/--shiki-light:\s*#c2c3c5\b/gi,'--shiki-light: var(--muted-foreground)')
    .replace(/--shiki-dark:\s*#637777\b/gi,'--shiki-dark: var(--muted-foreground)');
  }}]
 }},
 vite:{plugins:[tailwindcss()]},
 env:{schema:{PUBLIC_GOOGLE_SITE_VERIFICATION:envField.string({access:'public',context:'client',optional:true})}}
});
