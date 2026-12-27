import type { StorybookConfig } from '@storybook/react-vite'
import type { PluginOption } from 'vite'

function stripCrxPlugins(plugins: PluginOption[]): PluginOption[] {
  return plugins
    .map((p): PluginOption => {
      if (Array.isArray(p)) {
        return stripCrxPlugins(p)
      }
      if (p && typeof p === 'object' && 'name' in p && String(p.name).includes('crx')) {
        return false
      }
      return p
    })
    .filter(Boolean)
}

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-interactions',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  async viteFinal(config) {
    // Remove CRXJS plugin array — it breaks Storybook's Vite build
    config.plugins = stripCrxPlugins(config.plugins ?? [])
    return config
  },
}

export default config
