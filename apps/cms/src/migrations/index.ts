import * as migration_20261210_093544_initial from './20261210_093544_initial';
import * as migration_20261210_101826_references_and_code from './20261210_101826_references_and_code';
import * as migration_20261210_104840_post_views from './20261210_104840_post_views';
import * as migration_20261210_105659_post_views_dedupe from './20261210_105659_post_views_dedupe';
import * as migration_20261210_135105_media_object_key from './20261210_135105_media_object_key';

export const migrations = [
  {
    up: migration_20261210_093544_initial.up,
    down: migration_20261210_093544_initial.down,
    name: '20261210_093544_initial',
  },
  {
    up: migration_20261210_101826_references_and_code.up,
    down: migration_20261210_101826_references_and_code.down,
    name: '20261210_101826_references_and_code',
  },
  {
    up: migration_20261210_104840_post_views.up,
    down: migration_20261210_104840_post_views.down,
    name: '20261210_104840_post_views',
  },
  {
    up: migration_20261210_105659_post_views_dedupe.up,
    down: migration_20261210_105659_post_views_dedupe.down,
    name: '20261210_105659_post_views_dedupe',
  },
  {
    up: migration_20261210_135105_media_object_key.up,
    down: migration_20261210_135105_media_object_key.down,
    name: '20261210_135105_media_object_key'
  },
];
