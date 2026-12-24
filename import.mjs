
import "dotenv/config";
import fs from "fs";
import csv from "csv-parser";
import { PrismaClient } from "./generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";

// Date conversion function
function parseDate(value) {
    if (!value) {
        throw new Error("Date value is missing");
    }

    const [month, day, year] = value.trim().split("/").map(Number);

    const date = new Date(Date.UTC(year, month - 1, day));

    if (
        isNaN(date.getTime()) ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day ||
        date.getUTCFullYear() !== year
    ) {
        throw new Error(`Invalid date: ${value}`);
    }

    return date;
}

// Database connection
const adapter = new PrismaPg({
    connectionString: process.env.DIRECT_URL,
});

const prisma = new PrismaClient({ adapter });

const records = [];

// Read CSV file
fs.createReadStream("./dataset/superstore.csv")
    .pipe(csv())
    .on("data", (row) => {
        records.push({
            rowId: Number(row["Row ID"]),
            orderId: row["Order ID"],
            orderDate: parseDate(row["Order Date"]),
            shipDate: parseDate(row["Ship Date"]),
            shipMode: row["Ship Mode"],
            customerId: row["Customer ID"],
            customerName: row["Customer Name"],
            segment: row["Segment"],
            country: row["Country"],
            city: row["City"],
            state: row["State"],
            postalCode: row["Postal Code"] || null,
            region: row["Region"],
            productId: row["Product ID"],
            category: row["Category"],
            subCategory: row["Sub-Category"],
            productName: row["Product Name"],
            sales: Number(row["Sales"]),
            quantity: Number(row["Quantity"]),
            discount: Number(row["Discount"]),
            profit: Number(row["Profit"]),
        });
    })
    .on("end", async () => {
        try {
            const result = await prisma.superstore.createMany({
                data: records,
                skipDuplicates: true,
            });

            console.log("Import successful!");
            console.log("Records imported:", result.count);
        } catch (error) {
            console.error("Import failed:", error);
        } finally {
            await prisma.$disconnect();
        }
    })
    .on("error", async (error) => {
        console.error("CSV reading failed:", error);
        await prisma.$disconnect();
    });
