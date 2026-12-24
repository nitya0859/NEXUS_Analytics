
import "dotenv/config";
import express from "express";
import cors from "cors";
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const app = express();

app.use(cors());
app.use(express.json());

// Database connection
const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

// Home route
app.get("/", (req, res) => {
    res.send("NEXUS Analytics API is running!");
});

// 1. Summary API
app.get("/api/summary", async (req, res) => {
    try {
        const totalRecords = await prisma.superstore.count();

        const totalSales = await prisma.superstore.aggregate({
            _sum: { sales: true },
        });

        const totalProfit = await prisma.superstore.aggregate({
            _sum: { profit: true },
        });

        res.json({
            totalRecords,
            totalSales: totalSales._sum.sales,
            totalProfit: totalProfit._sum.profit,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to fetch summary" });
    }
});

// 2. Category API
app.get("/api/category", async (req, res) => {
    try {
        const data = await prisma.superstore.groupBy({
            by: ["category"],
            _sum: {
                sales: true,
                profit: true,
            },
            orderBy: {
                _sum: {
                    sales: "desc",
                },
            },
        });

        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to fetch category data" });
    }
});

// 3. Region API
app.get("/api/region", async (req, res) => {
    try {
        const data = await prisma.superstore.groupBy({
            by: ["region"],
            _sum: {
                sales: true,
                profit: true,
            },
            orderBy: {
                _sum: {
                    sales: "desc",
                },
            },
        });

        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to fetch region data" });
    }
});

// 4. Monthly Sales API
app.get("/api/monthly", async (req, res) => {
    try {
        const data = await prisma.$queryRaw`
            SELECT
                DATE_TRUNC('month', "orderDate") AS month,
                SUM(sales) AS total_sales
            FROM superstore
            GROUP BY DATE_TRUNC('month', "orderDate")
            ORDER BY month ASC
        `;

        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to fetch monthly data" });
    }
});

// Start server
app.listen(5001, () => {
    console.log("NEXUS Analytics API running on port 5001");
});
