<?php
require_once 'config.php';

// Allow JSON response
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        // Query params
        $restaurant_id = isset($_GET['restaurant_id']) ? intval($_GET['restaurant_id']) : null;
        $start_date    = isset($_GET['start_date']) ? $_GET['start_date'] : date('Y-m-d', strtotime('-7 days'));
        $end_date      = isset($_GET['end_date']) ? $_GET['end_date'] : date('Y-m-d');
        $min_amount    = isset($_GET['min_amount']) ? floatval($_GET['min_amount']) : 0;
        $max_amount    = isset($_GET['max_amount']) ? floatval($_GET['max_amount']) : 100000;
        $start_hour    = isset($_GET['start_hour']) ? intval($_GET['start_hour']) : 0;
        $end_hour      = isset($_GET['end_hour']) ? intval($_GET['end_hour']) : 23;

        if (!$restaurant_id) {
            http_response_code(400);
            echo json_encode(['error' => 'Restaurant ID is required']);
            exit();
        }

        // ✅ Daily orders, revenue & AOV
        $sql = "
            SELECT 
                DATE(order_time) as date,
                COUNT(*) as orders,
                SUM(order_amount) as revenue,
                AVG(order_amount) as aov
            FROM orders 
            WHERE restaurant_id = :restaurant_id
              AND DATE(order_time) BETWEEN :start_date AND :end_date
              AND order_amount BETWEEN :min_amount AND :max_amount
              AND HOUR(order_time) BETWEEN :start_hour AND :end_hour
            GROUP BY DATE(order_time)
            ORDER BY date
        ";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':restaurant_id' => $restaurant_id,
            ':start_date'    => $start_date,
            ':end_date'      => $end_date,
            ':min_amount'    => $min_amount,
            ':max_amount'    => $max_amount,
            ':start_hour'    => $start_hour,
            ':end_hour'      => $end_hour
        ]);
        $daily_data = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Format data for frontend
        $daily_orders = [];
        $daily_revenue = [];
        $peak_hours = [];
        
        foreach ($daily_data as $day) {
            $daily_orders[$day['date']] = (int)$day['orders'];
            $daily_revenue[$day['date']] = (float)$day['revenue'];
            
            // ✅ Peak order hour per day
            $peak_hour_sql = "
                SELECT HOUR(order_time) as hour, COUNT(*) as order_count
                FROM orders 
                WHERE restaurant_id = :restaurant_id
                  AND DATE(order_time) = :date
                  AND order_amount BETWEEN :min_amount AND :max_amount
                  AND HOUR(order_time) BETWEEN :start_hour AND :end_hour
                GROUP BY HOUR(order_time)
                ORDER BY order_count DESC
                LIMIT 1
            ";

            $peak_stmt = $pdo->prepare($peak_hour_sql);
            $peak_stmt->execute([
                ':restaurant_id' => $restaurant_id,
                ':date'          => $day['date'],
                ':min_amount'    => $min_amount,
                ':max_amount'    => $max_amount,
                ':start_hour'    => $start_hour,
                ':end_hour'      => $end_hour
            ]);

            $peak_hour = $peak_stmt->fetch(PDO::FETCH_ASSOC);
            $peak_hours[$day['date']] = $peak_hour ? (int)$peak_hour['hour'] : null;
        }

        // ✅ Summary totals
        $total_sql = "
            SELECT COUNT(*) as total_orders,
                   SUM(order_amount) as total_revenue,
                   AVG(order_amount) as avg_order_value
            FROM orders
            WHERE restaurant_id = :restaurant_id
              AND DATE(order_time) BETWEEN :start_date AND :end_date
              AND order_amount BETWEEN :min_amount AND :max_amount
              AND HOUR(order_time) BETWEEN :start_hour AND :end_hour
        ";

        $total_stmt = $pdo->prepare($total_sql);
        $total_stmt->execute([
            ':restaurant_id' => $restaurant_id,
            ':start_date'    => $start_date,
            ':end_date'      => $end_date,
            ':min_amount'    => $min_amount,
            ':max_amount'    => $max_amount,
            ':start_hour'    => $start_hour,
            ':end_hour'      => $end_hour
        ]);
        $summary = $total_stmt->fetch(PDO::FETCH_ASSOC);

        // ✅ Response in the format expected by frontend
        $response = [
            "restaurant_id" => $restaurant_id,
            "start_date" => $start_date,
            "end_date" => $end_date,
            "daily_orders" => $daily_orders,
            "daily_revenue" => $daily_revenue,
            "avg_order_value" => (float)$summary['avg_order_value'],
            "peak_hours" => $peak_hours,
            "total_orders" => (int)$summary['total_orders'],
            "total_revenue" => (float)$summary['total_revenue']
        ];

        echo json_encode($response);

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to fetch analytics: ' . $e->getMessage()]);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
}
?>