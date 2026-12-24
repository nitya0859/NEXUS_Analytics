-- 1. Monthly sales analysis
SELECT
    DATE_TRUNC('month', "orderDate") AS month,
    SUM(sales) AS total_sales
FROM superstore
GROUP BY month
ORDER BY month;

-- 2. Sales by region
SELECT
    region,
    SUM(sales) AS total_sales
FROM superstore
GROUP BY region
ORDER BY total_sales DESC;

-- 3. Top 10 products by sales
SELECT
    "productName",
    SUM(sales) AS total_sales
FROM superstore
GROUP BY "productName"
ORDER BY total_sales DESC
LIMIT 10;

-- 4. Sales by segment
SELECT
    segment,
    SUM(sales) AS total_sales,
    SUM(profit) AS total_profit
FROM superstore
GROUP BY segment
ORDER BY total_sales DESC;