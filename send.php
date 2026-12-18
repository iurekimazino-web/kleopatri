<?php
header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Invalid JSON']);
  exit;
}

// ================ НАСТРОЙКИ (только на сервере) ================
$BOT_TOKEN = '9179370844:AAEnx6hva3TeN9_iSUPKskPKU76grDdptH0';
$CHAT_ID = '1714244601';
// ===============================================================

$name = htmlspecialchars($input['name'] ?? '', ENT_QUOTES);
$phone = htmlspecialchars($input['phone'] ?? '', ENT_QUOTES);
$email = htmlspecialchars($input['email'] ?? '', ENT_QUOTES);
$date = htmlspecialchars($input['date'] ?? '', ENT_QUOTES);
$time = htmlspecialchars($input['time'] ?? '', ENT_QUOTES);
$comment = htmlspecialchars($input['comment'] ?? '', ENT_QUOTES);
$tariff = htmlspecialchars($input['tariff'] ?? '', ENT_QUOTES);

$tariffLabels = ['smart' => 'Smart', 'pro' => 'Pro', 'vip' => 'VIP'];
$tariffLabel = $tariffLabels[$tariff] ?? 'Smart';

$text = "📝 Новая запись на курс визажа:\n\n";
$text .= "🎯 Тариф: $tariffLabel\n";
$text .= "👤 Имя: $name\n";
$text .= "📱 Телефон: $phone\n";
if ($email) $text .= "📧 Email: $email\n";
$text .= "📅 Дата: $date\n";
$text .= "🕒 Время: $time\n";
if ($comment) $text .= "💬 Комментарий: $comment\n";

$url = "https://api.telegram.org/bot$BOT_TOKEN/sendMessage";
$data = [
  'chat_id' => $CHAT_ID,
  'text' => $text,
  'parse_mode' => 'HTML',
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 10);

$result = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($result === false || $httpCode !== 200) {
  http_response_code(502);
  echo json_encode(['ok' => false, 'error' => 'Telegram API error']);
  exit;
}

echo json_encode(['ok' => true]);
