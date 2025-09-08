<?php
require_once 'config.php'; // ✅ has $pdo
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

$restaurant_id = isset($_GET['restaurant_id']) ? intval($_GET['restaurant_id']) : null;
$start_date = isset($_GET['start_date']) ? $_GET['start_date'] : null;
$end_date = isset($_GET['end_date']) ? $_GET['end_date'] : null;
$min_amount = isset($_GET['min_amount']) ? floatval($_GET['min_amount']) : null;
$max_amount = isset($_GET['max_amount']) ? floatval($_GET['max_amount']) : null;
$start_hour = isset($_GET['start_hour']) ? intval($_GET['start_hour']) : null;
$end_hour = isset($_GET['end_hour']) ? intval($_GET['end_hour']) : null;

try {
    // ✅ Base query
    $sql = "SELECT id, restaurant_id, order_amount, order_time FROM orders WHERE 1=1";
    $params = [];
    
    // ✅ Add restaurant filter if provided
    if ($restaurant_id !== null && $restaurant_id > 0) {
        $sql .= " AND restaurant_id = :restaurant_id";
        $params[':restaurant_id'] = $restaurant_id;
    }
    
    // ✅ Date filters if provided
    if ($start_date) {
        $sql .= " AND DATE(order_time) >= :start_date";
        $params[':start_date'] = $start_date;
    }
    
    if ($end_date) {
        $sql .= " AND DATE(order_time) <= :end_date";
        $params[':end_date'] = $end_date;
    }
    
    // ✅ Amount filters if provided
    if ($min_amount !== null) {
        $sql .= " AND order_amount >= :min_amount";
        $params[':min_amount'] = $min_amount;
    }
    
    if ($max_amount !== null) {
        $sql .= " AND order_amount <= :max_amount";
        $params[':max_amount'] = $max_amount;
    }
    
    // ✅ Hour filters if provided
    if ($start_hour !== null) {
        $sql .= " AND HOUR(order_time) >= :start_hour";
        $params[':start_hour'] = $start_hour;
    }
    
    if ($end_hour !== null) {
        $sql .= " AND HOUR(order_time) <= :end_hour";
        $params[':end_hour'] = $end_hour;
    }
    
    $sql .= " ORDER BY order_time DESC";
    
    // ✅ Fetch orders
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // ✅ Total revenue with same filters
    $sumSql = "SELECT SUM(order_amount) as total_revenue FROM orders WHERE 1=1";
    $sumParams = [];
    
    // Add the same filters to the revenue query
    if ($restaurant_id !== null && $restaurant_id > 0) {
        $sumSql .= " AND restaurant_id = :restaurant_id";
        $sumParams[':restaurant_id'] = $restaurant_id;
    }
    
    if ($start_date) {
        $sumSql .= " AND DATE(order_time) >= :start_date";
        $sumParams[':start_date'] = $start_date;
    }
    
    if ($end_date) {
        $sumSql .= " AND DATE(order_time) <= :end_date";
        $sumParams[':end_date'] = $end_date;
    }
    
    if ($min_amount !== null) {
        $sumSql .= " AND order_amount >= :min_amount";
        $sumParams[':min_amount'] = $min_amount;
    }
    
    if ($max_amount !== null) {
        $sumSql .= " AND order_amount <= :max_amount";
        $sumParams[':max_amount'] = $max_amount;
    }
    
    if ($start_hour !== null) {
        $sumSql .= " AND HOUR(order_time) >= :start_hour";
        $sumParams[':start_hour'] = $start_hour;
    }
    
    if ($end_hour !== null) {
        $sumSql .= " AND HOUR(order_time) <= :end_hour";
        $sumParams[':end_hour'] = $end_hour;
    }
    
    $sumStmt = $pdo->prepare($sumSql);
    $sumStmt->execute($sumParams);
    $sumResult = $sumStmt->fetch(PDO::FETCH_ASSOC);
    
    $response = [
        "success" => true,
        "data" => [
            "orders" => $orders,
            "total_orders" => count($orders),
            "total_revenue" => $sumResult['total_revenue'] ?? 0
        ]
    ];
    
    echo json_encode($response);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Database error: " . $e->getMessage()]);
}
?>