import type { PayloadRequest } from 'payload'

/** The web app's API user (see lib/web-user.ts). Its key lives on the web server, so it only ever reads. */
export const WEB_USER_EMAIL = 'web@ted.blogs.local'

/** A signed-in person, not the web app's API user. Required for every write and for the admin panel. */
export const isEditor = ({ req: { user } }: { req: PayloadRequest }): boolean => Boolean(user) && user?.email !== WEB_USER_EMAIL

export const editorWrites = { create: isEditor, update: isEditor, delete: isEditor }
