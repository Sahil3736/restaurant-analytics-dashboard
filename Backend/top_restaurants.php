<?php
require_once 'config.php';

// Get top restaurants by revenue
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $start_date = isset($_GET['start_date']) ? $_GET['start_date'] : date('Y-m-d', strtotime('-7 days'));
        $end_date = isset($_GET['end_date']) ? $_GET['end_date'] : date('Y-m-d');
        
        $sql = "
            SELECT 
                r.id,
                r.name,
                r.location,
                r.cuisine,
                SUM(o.order_amount) as revenue,
                COUNT(o.id) as orders,
                AVG(o.order_amount) as aov
            FROM restaurants r
            JOIN orders o ON r.id = o.restaurant_id
            WHERE DATE(o.order_time) BETWEEN :start_date AND :end_date
            GROUP BY r.id
            ORDER BY revenue DESC
            LIMIT 3
        ";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':start_date' => $start_date,
            ':end_date' => $end_date
        ]);
        
        $top_restaurants = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        header('Content-Type: application/json');
        echo json_encode($top_restaurants);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to fetch top restaurants: ' . $e->getMessage()]);
    }
}
?>