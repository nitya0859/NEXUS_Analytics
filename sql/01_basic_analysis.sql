
-- 1. Total number of orders/records
SELECT COUNT(*) AS total_records
FROM superstore;

-- 2. Total sales
SELECT SUM(sales) AS total_sales
FROM superstore;

-- 3. Total profit
SELECT SUM(profit) AS total_profit
FROM superstore;

-- 4. Average discount
SELECT AVG(discount) AS average_discount
FROM superstore;

-- 5. Sales by category
SELECT
    category,
    SUM(sales) AS total_sales,
    SUM(profit) AS total_profit
FROM superstore
GROUP BY category
ORDER BY total_sales DESC;
