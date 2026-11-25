<?php
declare(strict_types=1);

function postContactWebhook(string $webhookUrl, array $payload): bool
{
    if (!isSafeWebhookUrl($webhookUrl)) {
        return false;
    }

    $jsonBody = (string) json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    if (function_exists('curl_init')) {
        $ch = curl_init($webhookUrl);
        if ($ch === false) {
            return false;
        }
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POSTFIELDS => $jsonBody,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 5,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
        ]);
        curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_errno($ch);
        curl_close($ch);
        return $err === 0 && $code >= 200 && $code < 300;
    }

    $ctx = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\n",
            'content' => $jsonBody,
            'timeout' => 5,
            'ignore_errors' => true,
        ],
    ]);
    $res = @file_get_contents($webhookUrl, false, $ctx);
    return $res !== false;
}

function handleAdminRoute(string $method, string $path): bool
{
    $storage = getStorage();
    $isPg = ($storage['driver'] === 'neon-http' || $storage['driver'] === 'pgsql');

    // ---------------- Dashboard Stats ----------------
    if ($method === 'GET' && $path === '/admin/stats') {
        requireAdmin($method);

        if ($storage['driver'] === 'json') {
            $stats = withJsonStore(static function (array $data): array {
                $msgs = is_array($data['contactMessages'] ?? null) ? $data['contactMessages'] : [];
                usort($msgs, static function (array $a, array $b): int {
                    return strcmp((string) ($b['created_at'] ?? ''), (string) ($a['created_at'] ?? ''));
                });
                $recent = array_slice($msgs, 0, 5);
                return [
                    'totalCaseStudies' => count($data['caseStudies'] ?? []),
                    'totalPortfolios' => count($data['portfolios'] ?? []),
                    'totalReviews' => count($data['testimonials'] ?? []),
                    'totalMessages' => count($msgs),
                    'recentMessages' => array_map('formatContactMessageRow', $recent),
                ];
            }, false);
            jsonResponse($stats);
        }

        $totalCaseStudies = (int) dbQueryValue('SELECT COUNT(*) FROM case_studies');
        $totalPortfolios = (int) dbQueryValue('SELECT COUNT(*) FROM portfolios');
        $totalReviews = (int) dbQueryValue('SELECT COUNT(*) FROM testimonials');
        $totalMessages = (int) dbQueryValue('SELECT COUNT(*) FROM contact_messages');
        $recentRows = dbQueryAll('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 5');

        jsonResponse([
            'totalCaseStudies' => $totalCaseStudies,
            'totalPortfolios' => $totalPortfolios,
            'totalReviews' => $totalReviews,
            'totalMessages' => $totalMessages,
            'recentMessages' => array_map('formatContactMessageRow', $recentRows),
        ]);
    }

    // ---------------- Testimonials / Reviews ----------------
    if ($method === 'GET' && $path === '/testimonials') {
        if ($storage['driver'] === 'json') {
            $rows = withJsonStore(static function (array $data): array {
                return is_array($data['testimonials'] ?? null) ? $data['testimonials'] : [];
            }, false);
            usort($rows, static function (array $a, array $b): int {
                return ((int) ($a['id'] ?? 0)) <=> ((int) ($b['id'] ?? 0));
            });
            jsonResponse(array_map('formatTestimonialRow', $rows));
        }

        $rows = dbQueryAll('SELECT * FROM testimonials ORDER BY id ASC');
        jsonResponse(array_map('formatTestimonialRow', $rows));
    }

    if ($method === 'POST' && $path === '/admin/testimonials') {
        requireAdmin($method);
        $body = readJsonBody();

        $name = trim((string) ($body['name'] ?? ''));
        $role = trim((string) ($body['role'] ?? ''));
        $company = trim((string) ($body['company'] ?? ''));
        $rating = min(5, max(1, (int) ($body['rating'] ?? 5)));
        $text = trim((string) ($body['text'] ?? ''));
        $profileImageRaw = trim((string) ($body['profileImage'] ?? ''));
        $outcomeRaw = trim((string) ($body['outcome'] ?? ''));

        if ($name === '' || $role === '' || $text === '') {
            jsonResponse(['error' => 'Client name, role, and review text are required.'], 400);
        }
        if ($profileImageRaw !== '' && !isSafeImageSource($profileImageRaw, true)) {
            jsonResponse(['error' => 'Invalid profile image URL or upload format.'], 400);
        }

        $profileImage = $profileImageRaw !== '' ? $profileImageRaw : null;
        $outcome = $outcomeRaw !== '' ? $outcomeRaw : null;
        $initials = getInitials($name);

        if ($storage['driver'] === 'json') {
            $created = withJsonStore(static function (array &$data) use ($name, $role, $company, $rating, $text, $profileImage, $outcome, $initials): array {
                $tCount = count($data['testimonials'] ?? []);
                $avatarBg = AVATAR_GRADIENTS[$tCount % count(AVATAR_GRADIENTS)];
                $nextId = (int) ($data['nextIds']['testimonials'] ?? 1);
                $data['nextIds']['testimonials'] = $nextId + 1;
                $now = gmdate('Y-m-d\TH:i:s\Z');
                $entry = [
                    'id' => $nextId,
                    'name' => $name,
                    'role' => $role,
                    'company' => $company,
                    'rating' => $rating,
                    'text' => $text,
                    'profile_image' => $profileImage,
                    'outcome' => $outcome,
                    'avatar_bg' => $avatarBg,
                    'initials' => $initials,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                $data['testimonials'][] = $entry;
                return $entry;
            }, true);
            jsonResponse(formatTestimonialRow($created), 201);
        }

        $tCount = (int) dbQueryValue('SELECT COUNT(*) FROM testimonials');
        $avatarBg = AVATAR_GRADIENTS[$tCount % count(AVATAR_GRADIENTS)];

        $pgSql = 'INSERT INTO testimonials (name, role, company, rating, text, profile_image, outcome, avatar_bg, initials) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *';
        $genSql = 'INSERT INTO testimonials (name, role, company, rating, text, profile_image, outcome, avatar_bg, initials) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
        $created = dbInsertReturningRow($pgSql, $genSql, [
            $name,
            $role,
            $company,
            $rating,
            $text,
            $profileImage,
            $outcome,
            $avatarBg,
            $initials,
        ], 'testimonials');

        jsonResponse(formatTestimonialRow($created), 201);
    }

    if (preg_match('#^/admin/testimonials/(\d+)$#', $path, $matches)) {
        $id = (int) $matches[1];
        if ($id <= 0) {
            jsonResponse(['error' => 'Invalid review ID'], 400);
        }

        if ($method === 'PUT') {
            requireAdmin($method);
            $body = readJsonBody();

            $name = trim((string) ($body['name'] ?? ''));
            $role = trim((string) ($body['role'] ?? ''));
            $company = trim((string) ($body['company'] ?? ''));
            $rating = min(5, max(1, (int) ($body['rating'] ?? 5)));
            $text = trim((string) ($body['text'] ?? ''));
            $profileImageRaw = trim((string) ($body['profileImage'] ?? ''));
            $outcomeRaw = trim((string) ($body['outcome'] ?? ''));

            if ($name === '' || $role === '' || $text === '') {
                jsonResponse(['error' => 'Name, role, and review message are required.'], 400);
            }
            if ($profileImageRaw !== '' && !isSafeImageSource($profileImageRaw, true)) {
                jsonResponse(['error' => 'Invalid profile image URL or format.'], 400);
            }

            $profileImage = $profileImageRaw !== '' ? $profileImageRaw : null;
            $outcome = $outcomeRaw !== '' ? $outcomeRaw : null;
            $initials = getInitials($name);

            if ($storage['driver'] === 'json') {
                $updated = withJsonStore(static function (array &$data) use ($id, $name, $role, $company, $rating, $text, $profileImage, $outcome, $initials) {
                    foreach ($data['testimonials'] as &$item) {
                        if ((int) ($item['id'] ?? 0) === $id) {
                            $item['name'] = $name;
                            $item['role'] = $role;
                            $item['company'] = $company;
                            $item['rating'] = $rating;
                            $item['text'] = $text;
                            $item['profile_image'] = $profileImage;
                            $item['outcome'] = $outcome;
                            $item['initials'] = $initials;
                            $item['updated_at'] = gmdate('Y-m-d\TH:i:s\Z');
                            return $item;
                        }
                    }
                    return null;
                }, true);
                if ($updated === null) {
                    jsonResponse(['error' => 'Review not found'], 404);
                }
                jsonResponse(formatTestimonialRow($updated));
            }

            $now = gmdate('Y-m-d H:i:s');
            if ($isPg) {
                $updated = dbQueryOne(
                    'UPDATE testimonials SET name = ?, role = ?, company = ?, rating = ?, text = ?, profile_image = ?, outcome = ?, initials = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *',
                    [$name, $role, $company, $rating, $text, $profileImage, $outcome, $initials, $id]
                );
            } else {
                $existing = dbQueryOne('SELECT id FROM testimonials WHERE id = ? LIMIT 1', [$id]);
                if ($existing === null) {
                    jsonResponse(['error' => 'Review not found'], 404);
                }
                dbExecute(
                    'UPDATE testimonials SET name = ?, role = ?, company = ?, rating = ?, text = ?, profile_image = ?, outcome = ?, initials = ?, updated_at = ? WHERE id = ?',
                    [$name, $role, $company, $rating, $text, $profileImage, $outcome, $initials, $now, $id]
                );
                $updated = dbQueryOne('SELECT * FROM testimonials WHERE id = ? LIMIT 1', [$id]);
            }

            if ($updated === null) {
                jsonResponse(['error' => 'Review not found'], 404);
            }
            jsonResponse(formatTestimonialRow($updated));
        }

        if ($method === 'DELETE') {
            requireAdmin($method);
            if ($storage['driver'] === 'json') {
                $deleted = withJsonStore(static function (array &$data) use ($id): bool {
                    foreach ($data['testimonials'] as $idx => $item) {
                        if ((int) ($item['id'] ?? 0) === $id) {
                            array_splice($data['testimonials'], $idx, 1);
                            return true;
                        }
                    }
                    return false;
                }, true);
                if (!$deleted) {
                    jsonResponse(['error' => 'Review not found'], 404);
                }
                jsonResponse(['deletedId' => $id]);
            }

            $existing = dbQueryOne('SELECT id FROM testimonials WHERE id = ? LIMIT 1', [$id]);
            if ($existing === null) {
                jsonResponse(['error' => 'Review not found'], 404);
            }
            dbExecute('DELETE FROM testimonials WHERE id = ?', [$id]);
            jsonResponse(['deletedId' => $id]);
        }
    }

    // ---------------- Public Contact Submission ----------------
    if ($method === 'POST' && $path === '/contact') {
        $body = readJsonBody();
        $fullName = trim((string) ($body['fullName'] ?? ''));
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $phone = trim((string) ($body['phone'] ?? ''));
        $subject = trim((string) ($body['subject'] ?? ''));
        $message = trim((string) ($body['message'] ?? ''));

        if (strlen($fullName) < 2 || strlen($fullName) > 120) {
            jsonResponse(['error' => 'Please provide a valid full name.'], 400);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Please provide a valid email address.'], 400);
        }
        if (strlen($phone) < 7 || strlen($phone) > 40) {
            jsonResponse(['error' => 'Please provide a valid phone number.'], 400);
        }
        if (strlen($subject) < 2 || strlen($subject) > 200) {
            jsonResponse(['error' => 'Please provide a message subject.'], 400);
        }
        if (strlen($message) < 5 || strlen($message) > 5000) {
            jsonResponse(['error' => 'Please enter a valid project message.'], 400);
        }

        $webhookUrl = envVal('GOOGLE_SHEETS_WEBHOOK_URL', '');
        $syncedToSheet = false;

        if ($storage['driver'] === 'json') {
            $created = withJsonStore(static function (array &$data) use ($fullName, $email, $phone, $subject, $message): array {
                $nextId = (int) ($data['nextIds']['contactMessages'] ?? 1);
                $data['nextIds']['contactMessages'] = $nextId + 1;
                $now = gmdate('Y-m-d\TH:i:s\Z');
                $entry = [
                    'id' => $nextId,
                    'full_name' => $fullName,
                    'email' => $email,
                    'phone' => $phone,
                    'subject' => $subject,
                    'message' => $message,
                    'synced_to_sheet' => false,
                    'created_at' => $now,
                ];
                array_unshift($data['contactMessages'], $entry);
                return $entry;
            }, true);

            $createdId = (int) $created['id'];
            if ($webhookUrl !== '') {
                $syncedToSheet = postContactWebhook($webhookUrl, [
                    'id' => $createdId,
                    'fullName' => $fullName,
                    'email' => $email,
                    'phone' => $phone,
                    'subject' => $subject,
                    'message' => $message,
                    'createdAt' => $created['created_at'],
                ]);
                if ($syncedToSheet) {
                    withJsonStore(static function (array &$data) use ($createdId): void {
                        foreach ($data['contactMessages'] as &$m) {
                            if ((int) ($m['id'] ?? 0) === $createdId) {
                                $m['synced_to_sheet'] = true;
                            }
                        }
                    }, true);
                }
            }

            jsonResponse([
                'message' => 'Message submitted successfully.',
                'id' => $createdId,
                'syncedToSheet' => $syncedToSheet,
            ], 201);
        }

        $pgSql = 'INSERT INTO contact_messages (full_name, email, phone, subject, message, synced_to_sheet) VALUES (?, ?, ?, ?, ?, ?) RETURNING *';
        $genSql = 'INSERT INTO contact_messages (full_name, email, phone, subject, message, synced_to_sheet) VALUES (?, ?, ?, ?, ?, ?)';
        $created = dbInsertReturningRow($pgSql, $genSql, [
            $fullName,
            $email,
            $phone,
            $subject,
            $message,
            $isPg ? false : 0,
        ], 'contact_messages');

        $createdId = (int) ($created['id'] ?? 0);
        if ($webhookUrl !== '' && $createdId > 0) {
            $syncedToSheet = postContactWebhook($webhookUrl, [
                'id' => $createdId,
                'fullName' => $fullName,
                'email' => $email,
                'phone' => $phone,
                'subject' => $subject,
                'message' => $message,
                'createdAt' => toIsoDateTime($created['created_at'] ?? ''),
            ]);
            if ($syncedToSheet) {
                dbExecute(
                    'UPDATE contact_messages SET synced_to_sheet = ? WHERE id = ?',
                    [$isPg ? true : 1, $createdId]
                );
            }
        }

        jsonResponse([
            'message' => 'Message submitted successfully.',
            'id' => $createdId,
            'syncedToSheet' => $syncedToSheet,
        ], 201);
    }

    // ---------------- Admin Contact Messages & Export ----------------
    if ($method === 'GET' && $path === '/admin/messages') {
        requireAdmin($method);
        if ($storage['driver'] === 'json') {
            $rows = withJsonStore(static function (array $data): array {
                $msgs = is_array($data['contactMessages'] ?? null) ? $data['contactMessages'] : [];
                usort($msgs, static function (array $a, array $b): int {
                    return strcmp((string) ($b['created_at'] ?? ''), (string) ($a['created_at'] ?? ''));
                });
                return $msgs;
            }, false);
            jsonResponse(array_map('formatContactMessageRow', $rows));
        }

        $rows = dbQueryAll('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC');
        jsonResponse(array_map('formatContactMessageRow', $rows));
    }

    if ($method === 'GET' && $path === '/admin/messages/export') {
        requireAdmin($method);
        if ($storage['driver'] === 'json') {
            $rawRows = withJsonStore(static function (array $data): array {
                $msgs = is_array($data['contactMessages'] ?? null) ? $data['contactMessages'] : [];
                usort($msgs, static function (array $a, array $b): int {
                    return strcmp((string) ($b['created_at'] ?? ''), (string) ($a['created_at'] ?? ''));
                });
                return $msgs;
            }, false);
        } else {
            $rawRows = dbQueryAll('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC');
        }

        $formatted = array_map('formatContactMessageRow', $rawRows);
        $export = buildContactMessagesXlsx($formatted);

        header('Content-Type: ' . $export['contentType']);
        header('Content-Disposition: attachment; filename="' . $export['filename'] . '"');
        header('Cache-Control: no-store, no-cache, must-revalidate');
        echo $export['content'];
        exit;
    }

    if ($method === 'DELETE' && preg_match('#^/admin/messages/(\d+)$#', $path, $matches)) {
        requireAdmin($method);
        $id = (int) $matches[1];
        if ($id <= 0) {
            jsonResponse(['error' => 'Invalid message ID'], 400);
        }

        if ($storage['driver'] === 'json') {
            $deleted = withJsonStore(static function (array &$data) use ($id): bool {
                foreach ($data['contactMessages'] as $idx => $item) {
                    if ((int) ($item['id'] ?? 0) === $id) {
                        array_splice($data['contactMessages'], $idx, 1);
                        return true;
                    }
                }
                return false;
            }, true);
            if (!$deleted) {
                jsonResponse(['error' => 'Message not found'], 404);
            }
            jsonResponse(['deletedId' => $id]);
        }

        $existing = dbQueryOne('SELECT id FROM contact_messages WHERE id = ? LIMIT 1', [$id]);
        if ($existing === null) {
            jsonResponse(['error' => 'Message not found'], 404);
        }
        dbExecute('DELETE FROM contact_messages WHERE id = ?', [$id]);
        jsonResponse(['deletedId' => $id]);
    }

    return false;
}
