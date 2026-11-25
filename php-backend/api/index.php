<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/xlsx.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

// Extract route path relative to /api (works at root or in subdirectories)
$apiPos = strpos($requestPath, '/api');
$route = $apiPos !== false ? substr($requestPath, $apiPos + 4) : $requestPath;
$route = '/' . trim($route, '/');

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$pdo = getDatabaseConnection();

// ---------------- Health ----------------
if ($method === 'GET' && $route === '/health') {
    if (!$pdo) {
        jsonResponse([
            'status' => 'error',
            'dbConfigured' => false,
            'message' => 'Database credentials not configured in .env',
        ], 503);
    }
    try {
        $csCount = (int) $pdo->query('SELECT COUNT(*) FROM case_studies')->fetchColumn();
        jsonResponse([
            'status' => 'ok',
            'dbConfigured' => true,
            'caseStudiesCount' => $csCount,
        ]);
    } catch (Throwable) {
        jsonResponse(['status' => 'error'], 500);
    }
}

// ---------------- Public APIs ----------------
if ($method === 'GET' && $route === '/case-studies') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable. Check .env credentials.'], 503);
    }
    $rows = $pdo->query('SELECT * FROM case_studies ORDER BY id ASC')->fetchAll();
    jsonResponse(array_map('formatCaseStudyRow', $rows));
}

if ($method === 'GET' && $route === '/portfolios') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable. Check .env credentials.'], 503);
    }
    $rows = $pdo->query('SELECT * FROM portfolios ORDER BY id ASC')->fetchAll();
    jsonResponse(array_map('formatPortfolioRow', $rows));
}

if ($method === 'GET' && $route === '/testimonials') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable. Check .env credentials.'], 503);
    }
    $rows = $pdo->query('SELECT * FROM testimonials ORDER BY id ASC')->fetchAll();
    jsonResponse(array_map('formatTestimonialRow', $rows));
}

if ($method === 'POST' && $route === '/contact') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable. Check .env credentials.'], 503);
    }
    $body = readJsonBody();
    $fullName = trim((string) ($body['fullName'] ?? ''));
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $phone = trim((string) ($body['phone'] ?? ''));
    $subject = trim((string) ($body['subject'] ?? ''));
    $message = trim((string) ($body['message'] ?? ''));

    if (mb_strlen($fullName) < 2 || mb_strlen($fullName) > 120) {
        jsonResponse(['error' => 'Please provide a valid full name.'], 400);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['error' => 'Please provide a valid email address.'], 400);
    }
    if (mb_strlen($phone) < 7 || mb_strlen($phone) > 40) {
        jsonResponse(['error' => 'Please provide a valid phone number.'], 400);
    }
    if (mb_strlen($subject) < 2 || mb_strlen($subject) > 200) {
        jsonResponse(['error' => 'Please provide a message subject.'], 400);
    }
    if (mb_strlen($message) < 5 || mb_strlen($message) > 5000) {
        jsonResponse(['error' => 'Please enter a valid project message.'], 400);
    }

    try {
        $stmt = $pdo->prepare('
            INSERT INTO contact_messages (full_name, email, phone, subject, message, synced_to_sheet)
            VALUES (:full_name, :email, :phone, :subject, :message, 0)
        ');
        $stmt->execute([
            ':full_name' => $fullName,
            ':email' => $email,
            ':phone' => $phone,
            ':subject' => $subject,
            ':message' => $message,
        ]);
        $insertedId = (int) $pdo->lastInsertId();

        $syncedToSheet = false;
        $sheetWebhookUrl = envVal('GOOGLE_SHEETS_WEBHOOK_URL');
        if ($sheetWebhookUrl !== '' && isSafeWebhookUrl($sheetWebhookUrl)) {
            $payloadJson = json_encode([
                'id' => $insertedId,
                'fullName' => $fullName,
                'email' => $email,
                'phone' => $phone,
                'subject' => $subject,
                'message' => $message,
                'createdAt' => gmdate('c'),
            ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

            if (function_exists('curl_init') && $payloadJson !== false) {
                $ch = curl_init($sheetWebhookUrl);
                if ($ch !== false) {
                    curl_setopt_array($ch, [
                        CURLOPT_POST => true,
                        CURLOPT_POSTFIELDS => $payloadJson,
                        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
                        CURLOPT_RETURNTRANSFER => true,
                        CURLOPT_TIMEOUT => 5,
                        CURLOPT_SSL_VERIFYPEER => true,
                    ]);
                    curl_exec($ch);
                    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
                    curl_close($ch);
                    if ($httpCode >= 200 && $httpCode < 300) {
                        $syncedToSheet = true;
                        $upd = $pdo->prepare('UPDATE contact_messages SET synced_to_sheet = 1 WHERE id = :id');
                        $upd->execute([':id' => $insertedId]);
                    }
                }
            }
        }

        jsonResponse([
            'message' => 'Message submitted successfully.',
            'id' => $insertedId,
            'syncedToSheet' => $syncedToSheet,
        ], 201);
    } catch (Throwable) {
        jsonResponse(['error' => 'Failed to save your message. Please try again.'], 500);
    }
}

// ---------------- Admin Auth APIs ----------------
if ($method === 'GET' && $route === '/admin/status') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable. Check .env credentials.'], 503);
    }
    $envPasscodeSet = envVal('ADMIN_PASSCODE') !== '';
    $adminCount = (int) $pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
    jsonResponse([
        'needsClaim' => $adminCount === 0 && !$envPasscodeSet,
        'envConfigured' => $envPasscodeSet,
    ]);
}

if ($method === 'POST' && $route === '/admin/claim') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable. Check .env credentials.'], 503);
    }
    $envPasscodeSet = envVal('ADMIN_PASSCODE') !== '';
    $adminCount = (int) $pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
    if ($adminCount > 0 || $envPasscodeSet) {
        jsonResponse(['error' => 'Admin access is already configured. Please sign in.'], 403);
    }

    $body = readJsonBody();
    $name = trim((string) ($body['name'] ?? 'Admin'));
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['error' => 'Enter a valid admin email address.'], 400);
    }
    if (strlen($password) < 8) {
        jsonResponse(['error' => 'Password must be at least 8 characters long.'], 400);
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO admin_users (name, email, password_hash) VALUES (:name, :email, :password_hash)');
    $stmt->execute([
        ':name' => $name !== '' ? $name : 'Intrax Admin',
        ':email' => $email,
        ':password_hash' => $passwordHash,
    ]);
    $createdId = (int) $pdo->lastInsertId();
    $displayName = $name !== '' ? $name : 'Intrax Admin';

    $token = signAdminToken($pdo, [
        'sub' => (string) $createdId,
        'email' => $email,
        'name' => $displayName,
    ]);

    setSessionCookie($token);
    jsonResponse([
        'token' => $token,
        'admin' => ['id' => $createdId, 'name' => $displayName, 'email' => $email],
    ], 201);
}

if ($method === 'POST' && $route === '/admin/login') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable. Check .env credentials.'], 503);
    }
    $body = readJsonBody();
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    if ($email === '' || $password === '') {
        jsonResponse(['error' => 'Email and password are required.'], 400);
    }

    $envPasscode = envVal('ADMIN_PASSCODE');
    $envEmail = strtolower(envVal('ADMIN_EMAIL'));
    if ($envPasscode !== '' && hash_equals($envPasscode, $password)) {
        if ($envEmail === '' || hash_equals($envEmail, $email)) {
            $token = signAdminToken($pdo, [
                'sub' => 'env-admin',
                'email' => $email,
                'name' => 'Intrax Solutions Admin',
            ]);
            setSessionCookie($token);
            jsonResponse([
                'token' => $token,
                'admin' => ['id' => 0, 'name' => 'Intrax Solutions Admin', 'email' => $email],
            ]);
        }
    }

    $stmt = $pdo->prepare('SELECT * FROM admin_users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $admin = $stmt->fetch();

    if (!$admin || !password_verify($password, (string) $admin['password_hash'])) {
        jsonResponse(['error' => 'Invalid email or password.'], 401);
    }

    $token = signAdminToken($pdo, [
        'sub' => (string) $admin['id'],
        'email' => (string) $admin['email'],
        'name' => (string) $admin['name'],
    ]);

    setSessionCookie($token);
    jsonResponse([
        'token' => $token,
        'admin' => [
            'id' => (int) $admin['id'],
            'name' => (string) $admin['name'],
            'email' => (string) $admin['email'],
        ],
    ]);
}

if ($method === 'POST' && $route === '/admin/logout') {
    $authHeader = getAuthorizationHeader();
    $bearerToken = str_starts_with($authHeader, 'Bearer ') ? trim(substr($authHeader, 7)) : '';
    $cookieToken = readSessionCookie() ?? '';

    if ($bearerToken === '' && $cookieToken !== '' && !passesCsrfCheck($method)) {
        jsonResponse(['error' => 'Forbidden: CSRF verification failed'], 403);
    }

    if ($pdo) {
        foreach ([$bearerToken, $cookieToken] as $candidate) {
            if ($candidate === '') {
                continue;
            }
            $decoded = verifyAdminToken($pdo, $candidate);
            if ($decoded && !empty($decoded['jti'])) {
                revokeTokenJti($pdo, (string) $decoded['jti'], (int) ($decoded['exp'] ?? 0));
            }
        }
    }

    clearSessionCookie();
    jsonResponse(['success' => true]);
}

if ($method === 'GET' && $route === '/admin/me') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    $adminPayload = requireAdmin($pdo, $method);
    jsonResponse([
        'admin' => [
            'id' => is_numeric($adminPayload['sub'] ?? '') ? (int) $adminPayload['sub'] : 0,
            'name' => (string) ($adminPayload['name'] ?? 'Administrator'),
            'email' => (string) ($adminPayload['email'] ?? ''),
        ],
    ]);
}

// ---------------- Admin Stats ----------------
if ($method === 'GET' && $route === '/admin/stats') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);

    $totalCaseStudies = (int) $pdo->query('SELECT COUNT(*) FROM case_studies')->fetchColumn();
    $totalPortfolios = (int) $pdo->query('SELECT COUNT(*) FROM portfolios')->fetchColumn();
    $totalReviews = (int) $pdo->query('SELECT COUNT(*) FROM testimonials')->fetchColumn();
    $totalMessages = (int) $pdo->query('SELECT COUNT(*) FROM contact_messages')->fetchColumn();

    $recentRows = $pdo->query('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 5')->fetchAll();

    jsonResponse([
        'totalCaseStudies' => $totalCaseStudies,
        'totalPortfolios' => $totalPortfolios,
        'totalReviews' => $totalReviews,
        'totalMessages' => $totalMessages,
        'recentMessages' => array_map('formatContactMessageRow', $recentRows),
    ]);
}

// ---------------- Admin Case Studies CRUD ----------------
if ($method === 'POST' && $route === '/admin/case-studies') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);

    $body = readJsonBody();
    $countExisting = (int) $pdo->query('SELECT COUNT(*) FROM case_studies')->fetchColumn();
    $nextNum = str_pad((string) ($countExisting + 1), 2, '0', STR_PAD_LEFT);

    $title = trim((string) ($body['title'] ?? "Case Study {$nextNum}"));
    $storyLabel = trim((string) ($body['storyLabel'] ?? "Success Story {$nextNum}"));
    $code = trim((string) ($body['code'] ?? $nextNum));
    $badge = trim((string) ($body['badge'] ?? ''));
    $storeNameRaw = trim((string) ($body['storeName'] ?? ''));
    $storeName = $storeNameRaw !== '' ? $storeNameRaw : null;
    $period = trim((string) ($body['period'] ?? ''));
    $summary = trim((string) ($body['summary'] ?? ''));
    $image = trim((string) ($body['image'] ?? ''));
    $rawMetrics = is_array($body['metrics'] ?? null) ? $body['metrics'] : [];

    if ($title === '' || $badge === '' || $summary === '') {
        jsonResponse(['error' => 'Title, badge metric, and description are required.'], 400);
    }
    if (!isSafeImageSource($image, false)) {
        jsonResponse(['error' => 'Please provide a valid single image URL or upload an image.'], 400);
    }

    $metrics = [];
    foreach ($rawMetrics as $m) {
        if (!is_array($m)) {
            continue;
        }
        $label = trim((string) ($m['label'] ?? ''));
        $value = trim((string) ($m['value'] ?? ''));
        if ($label !== '' && $value !== '') {
            $metrics[] = ['label' => $label, 'value' => $value];
        }
        if (count($metrics) >= 8) {
            break;
        }
    }

    $stmt = $pdo->prepare('
        INSERT INTO case_studies (code, story_label, title, badge, store_name, period, summary, image, metrics)
        VALUES (:code, :story_label, :title, :badge, :store_name, :period, :summary, :image, :metrics)
    ');
    $stmt->execute([
        ':code' => $code,
        ':story_label' => $storyLabel,
        ':title' => $title,
        ':badge' => $badge,
        ':store_name' => $storeName,
        ':period' => $period,
        ':summary' => $summary,
        ':image' => $image,
        ':metrics' => json_encode($metrics, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);

    $id = (int) $pdo->lastInsertId();
    $sel = $pdo->prepare('SELECT * FROM case_studies WHERE id = :id');
    $sel->execute([':id' => $id]);
    $created = $sel->fetch();
    jsonResponse($created ? formatCaseStudyRow($created) : ['id' => $id], 201);
}

if (preg_match('#^/admin/case-studies/(\d+)$#', $route, $matches) === 1) {
    $id = (int) $matches[1];
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);

    if ($method === 'PUT') {
        $body = readJsonBody();
        $title = trim((string) ($body['title'] ?? ''));
        $storyLabel = trim((string) ($body['storyLabel'] ?? $title));
        $badge = trim((string) ($body['badge'] ?? ''));
        $storeNameRaw = trim((string) ($body['storeName'] ?? ''));
        $storeName = $storeNameRaw !== '' ? $storeNameRaw : null;
        $period = trim((string) ($body['period'] ?? ''));
        $summary = trim((string) ($body['summary'] ?? ''));
        $image = trim((string) ($body['image'] ?? ''));
        $rawMetrics = is_array($body['metrics'] ?? null) ? $body['metrics'] : [];

        if ($title === '' || $badge === '' || $summary === '') {
            jsonResponse(['error' => 'Title, badge, and summary are required.'], 400);
        }
        if (!isSafeImageSource($image, false)) {
            jsonResponse(['error' => 'Please provide a valid image.'], 400);
        }

        $metrics = [];
        foreach ($rawMetrics as $m) {
            if (!is_array($m)) {
                continue;
            }
            $label = trim((string) ($m['label'] ?? ''));
            $value = trim((string) ($m['value'] ?? ''));
            if ($label !== '' && $value !== '') {
                $metrics[] = ['label' => $label, 'value' => $value];
            }
            if (count($metrics) >= 8) {
                break;
            }
        }

        $stmt = $pdo->prepare('
            UPDATE case_studies
            SET story_label = :story_label, title = :title, badge = :badge, store_name = :store_name,
                period = :period, summary = :summary, image = :image, metrics = :metrics, updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
        ');
        $stmt->execute([
            ':story_label' => $storyLabel !== '' ? $storyLabel : $title,
            ':title' => $title,
            ':badge' => $badge,
            ':store_name' => $storeName,
            ':period' => $period,
            ':summary' => $summary,
            ':image' => $image,
            ':metrics' => json_encode($metrics, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':id' => $id,
        ]);

        $sel = $pdo->prepare('SELECT * FROM case_studies WHERE id = :id');
        $sel->execute([':id' => $id]);
        $updated = $sel->fetch();
        if (!$updated) {
            jsonResponse(['error' => 'Case study not found'], 404);
        }
        jsonResponse(formatCaseStudyRow($updated));
    }

    if ($method === 'DELETE') {
        $stmt = $pdo->prepare('DELETE FROM case_studies WHERE id = :id');
        $stmt->execute([':id' => $id]);
        if ($stmt->rowCount() === 0) {
            jsonResponse(['error' => 'Case study not found'], 404);
        }
        jsonResponse(['deletedId' => $id]);
    }
}

// ---------------- Admin Portfolios CRUD ----------------
if ($method === 'POST' && $route === '/admin/portfolios') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);

    $body = readJsonBody();
    $name = trim((string) ($body['name'] ?? ''));
    $description = trim((string) ($body['description'] ?? ''));
    $rawStats = is_array($body['stats'] ?? null) ? $body['stats'] : [];
    $rawImages = is_array($body['images'] ?? null) ? $body['images'] : [];

    if ($name === '') {
        jsonResponse(['error' => 'Portfolio brand name is required.'], 400);
    }

    $images = [];
    foreach ($rawImages as $img) {
        $trimmed = trim((string) $img);
        if (isSafeImageSource($trimmed, false)) {
            $images[] = $trimmed;
        }
        if (count($images) >= 12) {
            break;
        }
    }

    if (count($images) === 0) {
        jsonResponse(['error' => 'Please add at least one valid image.'], 400);
    }

    $stats = [];
    foreach ($rawStats as $s) {
        if (!is_array($s)) {
            continue;
        }
        $val = trim((string) ($s['value'] ?? ''));
        $lbl = trim((string) ($s['label'] ?? ''));
        if ($val !== '' && $lbl !== '') {
            $stats[] = ['value' => $val, 'label' => $lbl];
        }
        if (count($stats) >= 8) {
            break;
        }
    }

    $slug = toSlug($name);
    if ($slug === '') {
        $slug = 'brand-' . time();
    }

    $stmt = $pdo->prepare('
        INSERT INTO portfolios (name, slug, description, stats, images)
        VALUES (:name, :slug, :description, :stats, :images)
    ');
    $stmt->execute([
        ':name' => $name,
        ':slug' => $slug,
        ':description' => $description,
        ':stats' => json_encode($stats, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ':images' => json_encode($images, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);

    $id = (int) $pdo->lastInsertId();
    $sel = $pdo->prepare('SELECT * FROM portfolios WHERE id = :id');
    $sel->execute([':id' => $id]);
    $created = $sel->fetch();
    jsonResponse($created ? formatPortfolioRow($created) : ['id' => $id], 201);
}

if (preg_match('#^/admin/portfolios/(\d+)$#', $route, $matches) === 1) {
    $id = (int) $matches[1];
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);

    if ($method === 'PUT') {
        $body = readJsonBody();
        $name = trim((string) ($body['name'] ?? ''));
        $description = trim((string) ($body['description'] ?? ''));
        $rawStats = is_array($body['stats'] ?? null) ? $body['stats'] : [];
        $rawImages = is_array($body['images'] ?? null) ? $body['images'] : [];

        if ($name === '') {
            jsonResponse(['error' => 'Brand name is required.'], 400);
        }

        $images = [];
        foreach ($rawImages as $img) {
            $trimmed = trim((string) $img);
            if (isSafeImageSource($trimmed, false)) {
                $images[] = $trimmed;
            }
            if (count($images) >= 12) {
                break;
            }
        }

        if (count($images) === 0) {
            jsonResponse(['error' => 'Please include at least one valid image.'], 400);
        }

        $stats = [];
        foreach ($rawStats as $s) {
            if (!is_array($s)) {
                continue;
            }
            $val = trim((string) ($s['value'] ?? ''));
            $lbl = trim((string) ($s['label'] ?? ''));
            if ($val !== '' && $lbl !== '') {
                $stats[] = ['value' => $val, 'label' => $lbl];
            }
            if (count($stats) >= 8) {
                break;
            }
        }

        $slug = toSlug($name);
        if ($slug === '') {
            $slug = 'brand-' . $id;
        }

        $stmt = $pdo->prepare('
            UPDATE portfolios
            SET name = :name, slug = :slug, description = :description, stats = :stats, images = :images, updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
        ');
        $stmt->execute([
            ':name' => $name,
            ':slug' => $slug,
            ':description' => $description,
            ':stats' => json_encode($stats, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':images' => json_encode($images, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':id' => $id,
        ]);

        $sel = $pdo->prepare('SELECT * FROM portfolios WHERE id = :id');
        $sel->execute([':id' => $id]);
        $updated = $sel->fetch();
        if (!$updated) {
            jsonResponse(['error' => 'Portfolio item not found'], 404);
        }
        jsonResponse(formatPortfolioRow($updated));
    }

    if ($method === 'DELETE') {
        $stmt = $pdo->prepare('DELETE FROM portfolios WHERE id = :id');
        $stmt->execute([':id' => $id]);
        if ($stmt->rowCount() === 0) {
            jsonResponse(['error' => 'Portfolio item not found'], 404);
        }
        jsonResponse(['deletedId' => $id]);
    }
}

// ---------------- Admin Testimonials CRUD ----------------
if ($method === 'POST' && $route === '/admin/testimonials') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);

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

    $tCount = (int) $pdo->query('SELECT COUNT(*) FROM testimonials')->fetchColumn();
    $avatarBg = AVATAR_GRADIENTS[$tCount % count(AVATAR_GRADIENTS)];

    $stmt = $pdo->prepare('
        INSERT INTO testimonials (name, role, company, rating, text, profile_image, outcome, avatar_bg, initials)
        VALUES (:name, :role, :company, :rating, :text, :profile_image, :outcome, :avatar_bg, :initials)
    ');
    $stmt->execute([
        ':name' => $name,
        ':role' => $role,
        ':company' => $company,
        ':rating' => $rating,
        ':text' => $text,
        ':profile_image' => $profileImageRaw !== '' ? $profileImageRaw : null,
        ':outcome' => $outcomeRaw !== '' ? $outcomeRaw : null,
        ':avatar_bg' => $avatarBg,
        ':initials' => getInitials($name),
    ]);

    $id = (int) $pdo->lastInsertId();
    $sel = $pdo->prepare('SELECT * FROM testimonials WHERE id = :id');
    $sel->execute([':id' => $id]);
    $created = $sel->fetch();
    jsonResponse($created ? formatTestimonialRow($created) : ['id' => $id], 201);
}

if (preg_match('#^/admin/testimonials/(\d+)$#', $route, $matches) === 1) {
    $id = (int) $matches[1];
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);

    if ($method === 'PUT') {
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

        $stmt = $pdo->prepare('
            UPDATE testimonials
            SET name = :name, role = :role, company = :company, rating = :rating, text = :text,
                profile_image = :profile_image, outcome = :outcome, initials = :initials, updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
        ');
        $stmt->execute([
            ':name' => $name,
            ':role' => $role,
            ':company' => $company,
            ':rating' => $rating,
            ':text' => $text,
            ':profile_image' => $profileImageRaw !== '' ? $profileImageRaw : null,
            ':outcome' => $outcomeRaw !== '' ? $outcomeRaw : null,
            ':initials' => getInitials($name),
            ':id' => $id,
        ]);

        $sel = $pdo->prepare('SELECT * FROM testimonials WHERE id = :id');
        $sel->execute([':id' => $id]);
        $updated = $sel->fetch();
        if (!$updated) {
            jsonResponse(['error' => 'Review not found'], 404);
        }
        jsonResponse(formatTestimonialRow($updated));
    }

    if ($method === 'DELETE') {
        $stmt = $pdo->prepare('DELETE FROM testimonials WHERE id = :id');
        $stmt->execute([':id' => $id]);
        if ($stmt->rowCount() === 0) {
            jsonResponse(['error' => 'Review not found'], 404);
        }
        jsonResponse(['deletedId' => $id]);
    }
}

// ---------------- Admin Contact Messages & Excel Export ----------------
if ($method === 'GET' && $route === '/admin/messages') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);
    $rows = $pdo->query('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC')->fetchAll();
    jsonResponse(array_map('formatContactMessageRow', $rows));
}

if ($method === 'DELETE' && preg_match('#^/admin/messages/(\d+)$#', $route, $matches) === 1) {
    $id = (int) $matches[1];
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);
    $stmt = $pdo->prepare('DELETE FROM contact_messages WHERE id = :id');
    $stmt->execute([':id' => $id]);
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Message not found'], 404);
    }
    jsonResponse(['deletedId' => $id]);
}

if ($method === 'GET' && $route === '/admin/messages/export') {
    if (!$pdo) {
        jsonResponse(['error' => 'Database unavailable'], 503);
    }
    requireAdmin($pdo, $method);
    $rows = $pdo->query('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC')->fetchAll();
    $formatted = array_map('formatContactMessageRow', $rows);
    $export = buildContactMessagesXlsx($formatted);

    header('Content-Type: ' . $export['contentType']);
    header('Content-Disposition: attachment; filename="' . $export['filename'] . '"');
    header('Cache-Control: no-store');
    echo $export['body'];
    exit;
}

jsonResponse(['error' => 'API endpoint not found'], 404);
