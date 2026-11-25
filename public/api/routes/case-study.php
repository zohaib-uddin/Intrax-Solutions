<?php
declare(strict_types=1);

function sanitizeMetrics($rawMetrics): array
{
    if (!is_array($rawMetrics)) {
        return [];
    }
    $clean = [];
    foreach ($rawMetrics as $m) {
        if (!is_array($m)) {
            continue;
        }
        $label = trim((string) ($m['label'] ?? ''));
        $value = trim((string) ($m['value'] ?? ''));
        if ($label !== '' && $value !== '') {
            $clean[] = ['label' => $label, 'value' => $value];
        }
        if (count($clean) >= 8) {
            break;
        }
    }
    return $clean;
}

function handleCaseStudyRoute(string $method, string $path): bool
{
    $storage = getStorage();
    $isPg = ($storage['driver'] === 'neon-http' || $storage['driver'] === 'pgsql');

    if ($method === 'GET' && $path === '/case-studies') {
        if ($storage['driver'] === 'json') {
            $rows = withJsonStore(static function (array $data): array {
                return is_array($data['caseStudies'] ?? null) ? $data['caseStudies'] : [];
            }, false);
            usort($rows, static function (array $a, array $b): int {
                return ((int) ($a['id'] ?? 0)) <=> ((int) ($b['id'] ?? 0));
            });
            jsonResponse(array_map('formatCaseStudyRow', $rows));
        }

        $rows = dbQueryAll('SELECT * FROM case_studies ORDER BY id ASC');
        jsonResponse(array_map('formatCaseStudyRow', $rows));
    }

    if ($method === 'POST' && $path === '/admin/case-studies') {
        requireAdmin($method);
        $body = readJsonBody();

        if ($storage['driver'] === 'json') {
            $existingCount = withJsonStore(static function (array $data): int {
                return count($data['caseStudies'] ?? []);
            }, false);
        } else {
            $existingCount = (int) dbQueryValue('SELECT COUNT(*) FROM case_studies');
        }

        $nextNum = str_pad((string) ($existingCount + 1), 2, '0', STR_PAD_LEFT);
        $title = trim((string) ($body['title'] ?? ('Case Study ' . $nextNum)));
        $storyLabel = trim((string) ($body['storyLabel'] ?? ('Success Story ' . $nextNum)));
        $code = trim((string) ($body['code'] ?? $nextNum));
        $badge = trim((string) ($body['badge'] ?? ''));
        $storeNameRaw = trim((string) ($body['storeName'] ?? ''));
        $storeName = $storeNameRaw !== '' ? $storeNameRaw : null;
        $period = trim((string) ($body['period'] ?? ''));
        $summary = trim((string) ($body['summary'] ?? ''));
        $image = trim((string) ($body['image'] ?? ''));
        $metrics = sanitizeMetrics($body['metrics'] ?? []);

        if ($title === '' || $badge === '' || $summary === '') {
            jsonResponse(['error' => 'Title, badge metric, and description are required.'], 400);
        }
        if (!isSafeImageSource($image, false)) {
            jsonResponse(['error' => 'Please provide a valid single image URL or upload an image.'], 400);
        }

        if ($storage['driver'] === 'json') {
            $created = withJsonStore(static function (array &$data) use ($code, $storyLabel, $title, $badge, $storeName, $period, $summary, $image, $metrics): array {
                $nextId = (int) ($data['nextIds']['caseStudies'] ?? 1);
                $data['nextIds']['caseStudies'] = $nextId + 1;
                $now = gmdate('Y-m-d\TH:i:s\Z');
                $entry = [
                    'id' => $nextId,
                    'code' => $code,
                    'story_label' => $storyLabel,
                    'title' => $title,
                    'badge' => $badge,
                    'store_name' => $storeName,
                    'period' => $period,
                    'summary' => $summary,
                    'image' => $image,
                    'metrics' => $metrics,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                $data['caseStudies'][] = $entry;
                return $entry;
            }, true);
            jsonResponse(formatCaseStudyRow($created), 201);
        }

        $metricsJson = json_encode($metrics, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $pgSql = 'INSERT INTO case_studies (code, story_label, title, badge, store_name, period, summary, image, metrics) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb) RETURNING *';
        $genSql = 'INSERT INTO case_studies (code, story_label, title, badge, store_name, period, summary, image, metrics) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
        $created = dbInsertReturningRow($pgSql, $genSql, [
            $code,
            $storyLabel,
            $title,
            $badge,
            $storeName,
            $period,
            $summary,
            $image,
            $metricsJson,
        ], 'case_studies');

        jsonResponse(formatCaseStudyRow($created), 201);
    }

    if (preg_match('#^/admin/case-studies/(\d+)$#', $path, $matches)) {
        $id = (int) $matches[1];
        if ($id <= 0) {
            jsonResponse(['error' => 'Invalid case study ID'], 400);
        }

        if ($method === 'PUT') {
            requireAdmin($method);
            $body = readJsonBody();

            $title = trim((string) ($body['title'] ?? ''));
            $storyLabel = trim((string) ($body['storyLabel'] ?? $title));
            $badge = trim((string) ($body['badge'] ?? ''));
            $storeNameRaw = trim((string) ($body['storeName'] ?? ''));
            $storeName = $storeNameRaw !== '' ? $storeNameRaw : null;
            $period = trim((string) ($body['period'] ?? ''));
            $summary = trim((string) ($body['summary'] ?? ''));
            $image = trim((string) ($body['image'] ?? ''));
            $metrics = sanitizeMetrics($body['metrics'] ?? []);

            if ($title === '' || $badge === '' || $summary === '') {
                jsonResponse(['error' => 'Title, badge, and summary are required.'], 400);
            }
            if (!isSafeImageSource($image, false)) {
                jsonResponse(['error' => 'Please provide a valid image.'], 400);
            }

            if ($storage['driver'] === 'json') {
                $updated = withJsonStore(static function (array &$data) use ($id, $storyLabel, $title, $badge, $storeName, $period, $summary, $image, $metrics) {
                    foreach ($data['caseStudies'] as &$item) {
                        if ((int) ($item['id'] ?? 0) === $id) {
                            $item['story_label'] = $storyLabel;
                            $item['title'] = $title;
                            $item['badge'] = $badge;
                            $item['store_name'] = $storeName;
                            $item['period'] = $period;
                            $item['summary'] = $summary;
                            $item['image'] = $image;
                            $item['metrics'] = $metrics;
                            $item['updated_at'] = gmdate('Y-m-d\TH:i:s\Z');
                            return $item;
                        }
                    }
                    return null;
                }, true);
                if ($updated === null) {
                    jsonResponse(['error' => 'Case study not found'], 404);
                }
                jsonResponse(formatCaseStudyRow($updated));
            }

            $metricsJson = json_encode($metrics, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            $now = gmdate('Y-m-d H:i:s');
            if ($isPg) {
                $updated = dbQueryOne(
                    'UPDATE case_studies SET story_label = ?, title = ?, badge = ?, store_name = ?, period = ?, summary = ?, image = ?, metrics = ?::jsonb, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *',
                    [$storyLabel, $title, $badge, $storeName, $period, $summary, $image, $metricsJson, $id]
                );
            } else {
                $existing = dbQueryOne('SELECT id FROM case_studies WHERE id = ? LIMIT 1', [$id]);
                if ($existing === null) {
                    jsonResponse(['error' => 'Case study not found'], 404);
                }
                dbExecute(
                    'UPDATE case_studies SET story_label = ?, title = ?, badge = ?, store_name = ?, period = ?, summary = ?, image = ?, metrics = ?, updated_at = ? WHERE id = ?',
                    [$storyLabel, $title, $badge, $storeName, $period, $summary, $image, $metricsJson, $now, $id]
                );
                $updated = dbQueryOne('SELECT * FROM case_studies WHERE id = ? LIMIT 1', [$id]);
            }

            if ($updated === null) {
                jsonResponse(['error' => 'Case study not found'], 404);
            }
            jsonResponse(formatCaseStudyRow($updated));
        }

        if ($method === 'DELETE') {
            requireAdmin($method);
            if ($storage['driver'] === 'json') {
                $deleted = withJsonStore(static function (array &$data) use ($id): bool {
                    foreach ($data['caseStudies'] as $idx => $item) {
                        if ((int) ($item['id'] ?? 0) === $id) {
                            array_splice($data['caseStudies'], $idx, 1);
                            return true;
                        }
                    }
                    return false;
                }, true);
                if (!$deleted) {
                    jsonResponse(['error' => 'Case study not found'], 404);
                }
                jsonResponse(['deletedId' => $id]);
            }

            $existing = dbQueryOne('SELECT id FROM case_studies WHERE id = ? LIMIT 1', [$id]);
            if ($existing === null) {
                jsonResponse(['error' => 'Case study not found'], 404);
            }
            dbExecute('DELETE FROM case_studies WHERE id = ?', [$id]);
            jsonResponse(['deletedId' => $id]);
        }
    }

    return false;
}
