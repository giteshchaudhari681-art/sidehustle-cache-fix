# Changes

## Issues identified

- The list endpoint used a single global cache key, so unrelated responses could overwrite each other and return inconsistent data.
- The cache stored unresolved Prisma promises instead of resolved database results, which made request behavior unpredictable.
- Task detail responses cached `null`, causing missing tasks to be served forever even after valid data could exist later.
- Cache entries had no TTL or cleanup, so memory usage grew without bounds.
- Create and delete operations never invalidated cached list/detail entries, so stale tasks remained visible.
- Error handling only logged failures and often returned no HTTP response, which could leave clients hanging.
- Status codes were incorrect for create, delete, invalid input, and missing records.

## Improvements implemented

- Moved cache responsibilities into `backend/src/services/cacheService.js`.
- Added namespaced keys: `tasks:list` for the collection and `task:{id}` for individual records.
- Added TTL and periodic cleanup for all cached entries to prevent unbounded memory growth.
- Refactored task data access into `backend/src/services/taskService.js`.
- Ensured only resolved, non-null results are cached.
- Added cache invalidation after create, update, and delete operations.
- Added a `PUT /tasks/:id` endpoint so update flows now correctly refresh both database and cache.
- Added request validation and proper HTTP responses:
  - `200` for successful reads and updates
  - `201` for successful creation
  - `204` for successful deletion
  - `400` for invalid input
  - `404` for missing tasks
  - `500` for unexpected server errors

## Why this fixes reliability

- Reads now use stable, scoped cache keys, so one endpoint cannot poison another endpoint's cached data.
- The cache only stores final database results, which removes promise-related race conditions.
- TTL plus cleanup prevents stale entries from living forever and controls memory growth.
- Write operations explicitly invalidate or refresh affected cache entries, so subsequent reads stay consistent with the database.
- Invalid or missing task responses are no longer cached, which avoids long-lived false negatives.
