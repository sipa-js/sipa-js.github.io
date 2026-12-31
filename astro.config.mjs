// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightBlog from 'starlight-blog';
import starlightSidebarTopics from 'starlight-sidebar-topics';

export default defineConfig({
  site: 'https://sipa-js.github.io',
  redirects: {
    '/docs/guides/guides-extras/sipacomponent/sipa-component/': '/docs/guides/elements/sipa-component/',
    '/docs/guides/guides-extras/mobile-ionic/': '/docs/guides/mobile/overview/',
  },
  integrations: [
    starlight({
      title: 'SIPA',
      description: 'Particularly simple old-school single-page lightweight web framework for clever JavaScript developers.',
      favicon: '/img/sipa/favicon.svg',
      logo: {
        src: './src/assets/sipa-favicon.svg',
        alt: 'SIPA',
      },
      editLink: {
        baseUrl: 'https://github.com/sipa-js/sipa-js.github.io/edit/master/',
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/sipa-js/sipa' },
      ],
      customCss: ['./src/styles/custom.css'],
      components: {
        ContentPanel: './src/components/overrides/ContentPanel.astro',
        Header: './src/components/overrides/Header.astro',
        MobileMenuFooter: './src/components/overrides/MobileMenuFooter.astro',
        SiteTitle: './src/components/overrides/SiteTitle.astro',
      },
      plugins: [
        starlightBlog({
          title: 'Blog',
          navigation: 'none',
          metrics: {
            readingTime: true,
          },
          authors: {
            sipa: {
              name: 'Sipa',
              title: 'Particularly simple web framework',
              url: 'https://github.com/sipa-js',
              picture: '/img/sipa/icon512.png',
            },
          },
        }),
        starlightSidebarTopics(
          [
            {
              id: 'guides',
              label: 'Guides',
              link: '/docs/guides/overview/',
              icon: 'open-book',
              items: [
                {
                  label: 'Getting Started',
                  items: [
                    { label: 'Overview', slug: 'docs/guides/overview' },
                    { label: 'History & Why Sipa', slug: 'docs/guides/history-and-why' },
                    { label: 'Framework Comparison', slug: 'docs/guides/framework-comparison' },
                    { label: 'Installation', slug: 'docs/guides/installation' },
                  ],
                },
                {
                  label: 'Basics',
                  items: [
                    { label: 'Sipa CLI', slug: 'docs/guides/guides-basics/sipa-cli' },
                    { label: 'Create a new project', slug: 'docs/guides/guides-basics/create-a-new-project' },
                    { label: 'Create a new page', slug: 'docs/guides/guides-basics/create-a-new-page' },
                    { label: 'Create a new layout', slug: 'docs/guides/guides-basics/create-a-new-layout' },
                    { label: 'Create a new JavaScript file', slug: 'docs/guides/guides-basics/create-a-new-javascript' },
                    { label: 'Create a new stylesheet', slug: 'docs/guides/guides-basics/create-a-new-style-sheet' },
                    { label: 'Add or remove libraries', slug: 'docs/guides/guides-basics/add-or-remove-libraries' },
                    { label: 'Build your project', slug: 'docs/guides/guides-basics/build-your-project' },
                  ],
                },
                {
                  label: 'Components & Elements',
                  items: [
                    { label: 'SipaElement', slug: 'docs/guides/elements/sipa-element', badge: { text: 'New', variant: 'success' } },
                    { label: 'Hot Live Reload (HMR)', slug: 'docs/guides/elements/hot-reload', badge: { text: 'New', variant: 'success' } },
                    { label: 'Migration from SipaComponent', slug: 'docs/guides/elements/migration-from-sipa-component' },
                    { label: 'SipaComponent', slug: 'docs/guides/elements/sipa-component', badge: { text: 'Legacy', variant: 'caution' } },
                  ],
                },
                {
                  label: 'Desktop',
                  items: [
                    { label: 'Desktop Apps (SipaPage)', slug: 'docs/guides/desktop/overview' },
                  ],
                },
                {
                  label: 'Mobile (Ionic)',
                  items: [
                    { label: 'Overview & Setup', slug: 'docs/guides/mobile/overview', badge: { text: 'New', variant: 'success' } },
                    { label: 'Navigation & Android Back', slug: 'docs/guides/mobile/navigation-and-back-button' },
                    { label: 'Tabs (page_tab & data-page)', slug: 'docs/guides/mobile/tabs', badge: { text: 'New', variant: 'success' } },
                  ],
                },
                {
                  label: 'Advanced',
                  items: [
                    {
                      label: 'Project configuration',
                      items: [
                        { label: 'Project & build (sipa.json)', slug: 'docs/guides/guides-extras/project-configuration/project-and-build' },
                        { label: 'App (config.js)', slug: 'docs/guides/guides-extras/project-configuration/app' },
                      ],
                    },
                    { label: 'State management', slug: 'docs/guides/guides-extras/state-management' },
                    { label: 'Navigation & URL handling', slug: 'docs/guides/guides-extras/navigation-and-url-handling' },
                    { label: 'Lifecycle hooks', slug: 'docs/guides/guides-extras/lifecycle-hooks' },
                    { label: 'Event management', slug: 'docs/guides/guides-extras/event-management' },
                    { label: 'Templating with EJS', slug: 'docs/guides/guides-extras/templating-with-ejs' },
                    { label: 'Testing your app', slug: 'docs/guides/guides-extras/testing-your-app' },
                    { label: 'CLI hooks', slug: 'docs/guides/guides-extras/cli-hooks' },
                    { label: 'Using translations', slug: 'docs/guides/guides-extras/using-translations' },
                  ],
                },
              ],
            },
            {
              id: 'api',
              label: 'API Reference',
              link: '/docs/api/sipa/',
              icon: 'document',
              items: [
                {
                  label: 'Core',
                  items: [
                    { label: 'Sipa', slug: 'docs/api/sipa' },
                    { label: 'SipaElement', slug: 'docs/api/sipaelement', badge: { text: 'New', variant: 'success' } },
                    { label: 'SipaComponent', slug: 'docs/api/sipacomponent', badge: { text: 'Legacy', variant: 'caution' } },
                    { label: 'SipaBasicView', slug: 'docs/api/sipabasicview' },
                    { label: 'SipaEvents', slug: 'docs/api/sipaevents' },
                    { label: 'SipaSerializer', slug: 'docs/api/sipaserializer' },
                    { label: 'SipaState', slug: 'docs/api/sipastate' },
                  ],
                },
                {
                  label: 'Tools',
                  items: [
                    { label: 'SipaHmr', slug: 'docs/api/sipahmr', badge: { text: 'New', variant: 'success' } },
                    { label: 'SipaEnv', slug: 'docs/api/sipaenv' },
                    { label: 'SipaHelper', slug: 'docs/api/sipahelper' },
                    { label: 'SipaHooks', slug: 'docs/api/sipahooks' },
                    { label: 'SipaPage', slug: 'docs/api/sipapage' },
                    { label: 'SipaTest', slug: 'docs/api/sipatest' },
                    { label: 'SipaUrl', slug: 'docs/api/sipaurl' },
                  ],
                },
                {
                  label: 'Mobile (Ionic)',
                  items: [
                    { label: 'SipaIonic', slug: 'docs/api/sipaionic', badge: { text: 'New', variant: 'success' } },
                    { label: 'SipaIonicHooks', slug: 'docs/api/sipaionichooks', badge: { text: 'New', variant: 'success' } },
                    { label: 'SipaIonicPage', slug: 'docs/api/sipaionicpage', badge: { text: 'New', variant: 'success' } },
                  ],
                },
                {
                  label: 'Mobile (OnsenUI)',
                  items: [
                    { label: 'SipaOnsen', slug: 'docs/api/sipaonsen', badge: { text: 'Legacy', variant: 'caution' } },
                    { label: 'SipaOnsenHooks', slug: 'docs/api/sipaonsenhooks', badge: { text: 'Legacy', variant: 'caution' } },
                    { label: 'SipaOnsenPage', slug: 'docs/api/sipaonsenpage', badge: { text: 'Legacy', variant: 'caution' } },
                  ],
                },
              ],
            },
          ],
          {
            exclude: ['/blog', '/blog/**/*'],
          }
        ),
      ],
    }),
  ],
});
