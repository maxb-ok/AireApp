import { defineManifest } from '@crxjs/vite-plugin';

export default defineManifest({
  manifest_version: 3,
  name: 'Aire',
  version: '1.0.2',
  description: 'A calm breathing overlay on the page you are on. No account needed.',
  action: {
    default_title: 'Aire',
    default_icon: {
      16: 'icons/icon16.png',
      32: 'icons/icon32.png',
      48: 'icons/icon48.png',
      128: 'icons/icon128.png',
    },
  },
  icons: {
    16: 'icons/icon16.png',
    32: 'icons/icon32.png',
    48: 'icons/icon48.png',
    128: 'icons/icon128.png',
  },
  background: {
    service_worker: 'src/background.ts',
    type: 'module',
  },
  commands: {
    _execute_action: {
      suggested_key: {
        default: 'Ctrl+Shift+A',
        mac: 'Command+Shift+A',
      },
      description: 'Open Aire',
    },
  },
  permissions: ['activeTab', 'scripting', 'storage', 'alarms', 'notifications'],
  content_scripts: [
    {
      matches: ['http://*/*', 'https://*/*'],
      js: ['src/overlay/hotkey.ts'],
      run_at: 'document_start',
    },
  ],
  web_accessible_resources: [
    {
      resources: ['src/breathe.html', 'forest.png', 'audio/*', 'icons/*', 'assets/*'],
      matches: ['http://*/*', 'https://*/*'],
      use_dynamic_url: false,
    },
  ],
});
