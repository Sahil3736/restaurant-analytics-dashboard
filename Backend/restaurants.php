<?php
require_once 'config.php';

// Get all restaurants with optional filters
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $search = isset($_GET['search']) ? $_GET['search'] : '';
        $cuisine = isset($_GET['cuisine']) ? $_GET['cuisine'] : '';
        $location = isset($_GET['location']) ? $_GET['location'] : '';
        
        $sql = "SELECT * FROM restaurants WHERE 1=1";
        $params = [];
        
        if (!empty($search)) {
            $sql .= " AND name LIKE :search";
            $params[':search'] = "%$search%";
        }
        
        if (!empty($cuisine) && $cuisine !== 'all') {
            $sql .= " AND cuisine = :cuisine";
            $params[':cuisine'] = $cuisine;
        }
        
        if (!empty($location) && $location !== 'all') {
            $sql .= " AND location = :location";
            $params[':location'] = $location;
        }
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $restaurants = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        header('Content-Type: application/json');
        echo json_encode($restaurants);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to fetch restaurants: ' . $e->getMessage()]);
    }
}
?>