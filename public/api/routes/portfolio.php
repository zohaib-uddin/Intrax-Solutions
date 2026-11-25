<?php
declare(strict_types=1);

function sanitizePortfolioStats($rawStats): array
{
    if (!is_array($rawStats)) {
        return [];
    }
    $clean = [];
    foreach ($rawStats as $s) {
        if (!is_array($s)) {
            continue;
        }
        $value = trim((string) ($s['value'] ?? ''));
        $label = trim((string) ($s['label'] ?? ''));
        if ($value !== '' && $label !== '') {
            $clean[] = ['value' => $value, 'label' => $label];
        }
        if (count($clean) >= 8) {
            break;
        }
    }
    return $clean;
}

function sanitizePortfolioImages($rawImages): array
{
    if (!is_array($rawImages)) {
        return [];
    }
    $clean = [];
    foreach ($rawImages as $img) {
        $candidate = trim((string) $img);
        if ($candidate !== '' && isSafeImageSource($candidate, false)) {
            $clean[] = $candidate;
        }
        if (count($clean) >= 12) {
            break;
        }
    }
    return $clean;
}

function handlePortfolioRoute(string $method, string $path): bool
{
    $storage = getStorage();
    $isPg = ($storage['driver'] === 'neon-http' || $storage['driver'] === 'pgsql');

    if ($method === 'GET' && $path === '/portfolios') {
        if ($storage['driver'] === 'json') {
            $rows = withJsonStore(static function (array $data): array {
                return is_array($data['portfolios'] ?? null) ? $data['portfolios'] : [];
            }, false);
            usort($rows, static function (array $a, array $b): int {
                return ((int) ($a['id'] ?? 0)) <=> ((int) ($b['id'] ?? 0));
            });
            jsonResponse(array_map('formatPortfolioRow', $rows));
        }

        $rows = dbQueryAll('SELECT * FROM portfolios ORDER BY id ASC');
        jsonResponse(array_map('formatPortfolioRow', $rows));
    }

    if ($method === 'POST' && $path === '/admin/portfolios') {
        requireAdmin($method);
        $body = readJsonBody();

        $name = trim((string) ($body['name'] ?? ''));
        $description = trim((string) ($body['description'] ?? ''));
        $stats = sanitizePortfolioStats($body['stats'] ?? []);
        $images = sanitizePortfolioImages($body['images'] ?? []);

        if ($name === '') {
            jsonResponse(['error' => 'Portfolio brand name is required.'], 400);
        }
        if (count($images) === 0) {
            jsonResponse(['error' => 'Please add at least one valid image.'], 400);
        }

        $slug = toSlug($name);
        if ($slug === '') {
            $slug = 'brand-' . time();
        }

        if ($storage['driver'] === 'json') {
            $created = withJsonStore(static function (array &$data) use ($name, $slug, $description, $stats, $images): array {
                $nextId = (int) ($data['nextIds']['portfolios'] ?? 1);
                $data['nextIds']['portfolios'] = $nextId + 1;
                $now = gmdate('Y-m-d\TH:i:s\Z');
                $entry = [
                    'id' => $nextId,
                    'name' => $name,
                    'slug' => $slug,
                    'description' => $description,
                    'stats' => $stats,
                    'images' => $images,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                $data['portfolios'][] = $entry;
                return $entry;
            }, true);
            jsonResponse(formatPortfolioRow($created), 201);
        }

        $statsJson = json_encode($stats, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $imagesJson = json_encode($images, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $pgSql = 'INSERT INTO portfolios (name, slug, description, stats, images) VALUES (?, ?, ?, ?::jsonb, ?::jsonb) RETURNING *';
        $genSql = 'INSERT INTO portfolios (name, slug, description, stats, images) VALUES (?, ?, ?, ?, ?)';
        $created = dbInsertReturningRow($pgSql, $genSql, [
            $name,
            $slug,
            $description,
            $statsJson,
            $imagesJson,
        ], 'portfolios');

        jsonResponse(formatPortfolioRow($created), 201);
    }

    if (preg_match('#^/admin/portfolios/(\d+)$#', $path, $matches)) {
        $id = (int) $matches[1];
        if ($id <= 0) {
            jsonResponse(['error' => 'Invalid portfolio ID'], 400);
        }

        if ($method === 'PUT') {
            requireAdmin($method);
            $body = readJsonBody();

            $name = trim((string) ($body['name'] ?? ''));
            $description = trim((string) ($body['description'] ?? ''));
            $stats = sanitizePortfolioStats($body['stats'] ?? []);
            $images = sanitizePortfolioImages($body['images'] ?? []);

            if ($name === '') {
                jsonResponse(['error' => 'Brand name is required.'], 400);
            }
            if (count($images) === 0) {
                jsonResponse(['error' => 'Please include at least one valid image.'], 400);
            }

            $slug = toSlug($name);
            if ($slug === '') {
                $slug = 'brand-' . $id;
            }

            if ($storage['driver'] === 'json') {
                $updated = withJsonStore(static function (array &$data) use ($id, $name, $slug, $description, $stats, $images) {
                    foreach ($data['portfolios'] as &$item) {
                        if ((int) ($item['id'] ?? 0) === $id) {
                            $item['name'] = $name;
                            $item['slug'] = $slug;
                            $item['description'] = $description;
                            $item['stats'] = $stats;
                            $item['images'] = $images;
                            $item['updated_at'] = gmdate('Y-m-d\TH:i:s\Z');
                            return $item;
                        }
                    }
                    return null;
                }, true);
                if ($updated === null) {
                    jsonResponse(['error' => 'Portfolio item not found'], 404);
                }
                jsonResponse(formatPortfolioRow($updated));
            }

            $statsJson = json_encode($stats, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            $imagesJson = json_encode($images, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            $now = gmdate('Y-m-d H:i:s');
            if ($isPg) {
                $updated = dbQueryOne(
                    'UPDATE portfolios SET name = ?, slug = ?, description = ?, stats = ?::jsonb, images = ?::jsonb, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *',
                    [$name, $slug, $description, $statsJson, $imagesJson, $id]
                );
            } else {
                $existing = dbQueryOne('SELECT id FROM portfolios WHERE id = ? LIMIT 1', [$id]);
                if ($existing === null) {
                    jsonResponse(['error' => 'Portfolio item not found'], 404);
                }
                dbExecute(
                    'UPDATE portfolios SET name = ?, slug = ?, description = ?, stats = ?, images = ?, updated_at = ? WHERE id = ?',
                    [$name, $slug, $description, $statsJson, $imagesJson, $now, $id]
                );
                $updated = dbQueryOne('SELECT * FROM portfolios WHERE id = ? LIMIT 1', [$id]);
            }

            if ($updated === null) {
                jsonResponse(['error' => 'Portfolio item not found'], 404);
            }
            jsonResponse(formatPortfolioRow($updated));
        }

        if ($method === 'DELETE') {
            requireAdmin($method);
            if ($storage['driver'] === 'json') {
                $deleted = withJsonStore(static function (array &$data) use ($id): bool {
                    foreach ($data['portfolios'] as $idx => $item) {
                        if ((int) ($item['id'] ?? 0) === $id) {
                            array_splice($data['portfolios'], $idx, 1);
                            return true;
                        }
                    }
                    return false;
                }, true);
                if (!$deleted) {
                    jsonResponse(['error' => 'Portfolio item not found'], 404);
                }
                jsonResponse(['deletedId' => $id]);
            }

            $existing = dbQueryOne('SELECT id FROM portfolios WHERE id = ? LIMIT 1', [$id]);
            if ($existing === null) {
                jsonResponse(['error' => 'Portfolio item not found'], 404);
            }
            dbExecute('DELETE FROM portfolios WHERE id = ?', [$id]);
            jsonResponse(['deletedId' => $id]);
        }
    }

    return false;
}
