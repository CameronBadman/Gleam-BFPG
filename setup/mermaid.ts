import { defineMermaidSetup } from '@slidev/types'

export default defineMermaidSetup(() => {
  return {
    theme: 'default',
    themeVariables: {
      primaryColor: '#4f46e5',
      primaryTextColor: '#1f2937',
      primaryBorderColor: '#6366f1',
      lineColor: '#374151',
      sectionBkgColor: '#f9fafb',
      altSectionBkgColor: '#ffffff',
      gridColor: '#e5e7eb',
      tertiaryColor: '#f3f4f6'
    }
  }
})
