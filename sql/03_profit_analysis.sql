-- 1. Total profit by category
SELECT
    category,
    SUM(profit) AS total_profit
FROM superstore
GROUP BY category
ORDER BY total_profit DESC;


-- 2. Profit by region
SELECT
    region,
    SUM(profit) AS total_profit
FROM superstore
GROUP BY region
ORDER BY total_profit DESC;


-- 3. Top 10 most profitable products
SELECT
    "productName",
    SUM(profit) AS total_profit
FROM superstore
GROUP BY "productName"
ORDER BY total_profit DESC
LIMIT 10;


-- 4. Loss-making products
SELECT
    "productName",
    SUM(profit) AS total_profit
FROM superstore
GROUP BY "productName"
HAVING SUM(profit) < 0
ORDER BY total_profit ASC;