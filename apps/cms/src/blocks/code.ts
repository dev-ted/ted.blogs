import { CodeBlock } from '@payloadcms/richtext-lexical'

/** Keys are Shiki language ids, so the HTML converter can highlight them as-is. */
const languages = {
  typescript: 'TypeScript',
  tsx: 'TSX',
  javascript: 'JavaScript',
  jsx: 'JSX',
  html: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  json: 'JSON',
  bash: 'Shell',
  sql: 'SQL',
  graphql: 'GraphQL',
  yaml: 'YAML',
  markdown: 'Markdown',
  diff: 'Diff',
  python: 'Python',
  go: 'Go',
  rust: 'Rust',
  dockerfile: 'Dockerfile',
  text: 'Plain text',
}

const base = CodeBlock({ languages, defaultLanguage: 'typescript' })

type Fence = NonNullable<typeof base.jsx>

/** Markdown fences may carry a file name: ```tsx title="src/app.tsx" (used by `pnpm post:import`). */
const jsx: Fence = {
  ...base.jsx!,
  customStartRegex: /^[ \t]*```(\w+)?(?:[ \t]+title="([^"]*)")?/,
  import: ({ children, openMatch }) => ({
    code: children.replace(/^\n/, '').replace(/\n$/, ''),
    language: openMatch?.[1] ?? 'text',
    filename: openMatch?.[2],
  }),
  export: ({ fields }) => '```' + String(fields.language ?? '') + (fields.filename ? ` title="${String(fields.filename)}"` : '') + '\n' + String(fields.code ?? '') + '\n```',
}

export const codeBlock = {
  ...base,
  jsx,
  fields: [
    { name: 'filename', type: 'text', admin: { placeholder: 'Optional file name, e.g. src/routes/index.tsx' } },
    ...base.fields,
  ],
} satisfies typeof base
