
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import "./App.css";

function App() {
  const [page, setPage] = useState("Overview");
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const responses = await Promise.all([
          fetch("http://localhost:5001/api/summary"),
          fetch("http://localhost:5001/api/category"),
          fetch("http://localhost:5001/api/region"),
          fetch("http://localhost:5001/api/monthly"),
        ]);

        if (responses.some((response) => !response.ok)) {
          throw new Error("Unable to load dashboard data");
        }

        const [summaryData, categoryData, regionData, monthlyData] =
          await Promise.all(responses.map((response) => response.json()));

        setSummary(summaryData);
        setCategories(categoryData);

        setRegions(
          regionData.map((item) => ({
            region: item.region,
            totalSales: Number(item._sum.sales || 0),
            totalProfit: Number(item._sum.profit || 0),
          }))
        );

        setMonthly(
          monthlyData.map((item) => ({
            month: new Date(item.month).toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            }),
            totalSales: Number(item.total_sales || 0),
          }))
        );
      } catch (err) {
        setError(err.message);
      }
    }

    fetchData();
  }, []);

  const money = (value) =>
    "$" +
    Number(value || 0).toLocaleString("en-US", {
      maximumFractionDigits: 2,
    });

  const number = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  const BarList = ({ items, labelKey, valueKey, title }) => {
    const max = Math.max(
      ...items.map((item) => Number(item[valueKey] || 0)),
      1
    );

    return (
      <section className="chart-card">
        <div className="chart-heading">
          <div>
            <p className="eyebrow">PERFORMANCE</p>
            <h2>{title}</h2>
          </div>
        </div>

        {items.length === 0 ? (
          <p className="loading">No data available.</p>
        ) : (
          items.map((item) => (
            <div className="category-row" key={item[labelKey]}>
              <div className="category-info">
                <strong>{item[labelKey]}</strong>
                <span>{money(item[valueKey])}</span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${(Number(item[valueKey] || 0) / max) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))
        )}
      </section>
    );
  };

  const menu = [
    { name: "Overview", icon: "▦" },
    { name: "Sales Analysis", icon: "▤" },
    { name: "Profit Analysis", icon: "◈" },
    { name: "Categories", icon: "▥" },
  ];

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2 className="brand">
          NEXUS<span>.</span>
        </h2>

        <p className="side-label">MENU</p>

        {menu.map((item) => (
          <button
            key={item.name}
            className={`nav-item ${page === item.name ? "active" : ""}`}
            onClick={() => setPage(item.name)}
          >
            {item.icon} &nbsp; {item.name}
          </button>
        ))}

        <div className="side-bottom">Analytics Dashboard</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">BUSINESS INTELLIGENCE</p>
            <h1>{page}</h1>
          </div>
          <div className="status">● Live Data</div>
        </header>

        {error && <p className="error">{error}</p>}

        {page === "Overview" && (
          <>
            <section className="welcome">
              <div>
                <p>WELCOME TO NEXUS ANALYTICS</p>
                <h2>Understand your business better.</h2>
                <span>Explore your Superstore performance at a glance.</span>
              </div>
              <div className="welcome-icon">✦</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <p>Total Records</p>
                <h2>{summary ? number(summary.totalRecords) : "Loading..."}</h2>
                <span>Dataset entries</span>
              </div>

              <div className="stat-card">
                <p>Total Sales</p>
                <h2>{summary ? money(summary.totalSales) : "Loading..."}</h2>
                <span>Overall revenue (USD)</span>
              </div>

              <div className="stat-card">
                <p>Total Profit</p>
                <h2>{summary ? money(summary.totalProfit) : "Loading..."}</h2>
                <span>Overall earnings (USD)</span>
              </div>
            </section>

            <BarList
              items={categories.map((item) => ({
                category: item.category,
                sales: item._sum.sales,
              }))}
              labelKey="category"
              valueKey="sales"
              title="Sales by Category"
            />
          </>
        )}

        {page === "Sales Analysis" && (
          <>
            <section className="welcome">
              <div>
                <p>SALES PERFORMANCE</p>
                <h2>Track your sales growth.</h2>
                <span>Explore monthly and regional sales performance.</span>
              </div>
              <div className="welcome-icon">↗</div>
            </section>

            <section className="chart-card">
              <div className="chart-heading">
                <div>
                  <p className="eyebrow">SALES TREND</p>
                  <h2>Monthly Sales</h2>
                </div>
                <span className="chart-tag">48 Months</span>
              </div>

              <div style={{ width: "100%", height: 320 }}>
                {monthly.length > 0 ? (
                  <ResponsiveContainer>
                    <LineChart data={monthly}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
                      <Tooltip formatter={(value) => money(value)} />
                      <Line
                        type="monotone"
                        dataKey="totalSales"
                        stroke="#6366f1"
                        strokeWidth={3}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="loading">Loading monthly sales...</p>
                )}
              </div>
            </section>

            <BarList
              items={regions}
              labelKey="region"
              valueKey="totalSales"
              title="Sales by Region"
            />
          </>
        )}

        {page === "Profit Analysis" && (
          <>
            <section className="welcome">
              <div>
                <p>PROFITABILITY INSIGHTS</p>
                <h2>Understand your business profits.</h2>
                <span>Compare profit across categories and regions.</span>
              </div>
              <div className="welcome-icon">◈</div>
            </section>

            <BarList
              items={categories.map((item) => ({
                category: item.category,
                profit: item._sum.profit,
              }))}
              labelKey="category"
              valueKey="profit"
              title="Profit by Category"
            />

            <BarList
              items={regions}
              labelKey="region"
              valueKey="totalProfit"
              title="Profit by Region"
            />
          </>
        )}

        {page === "Categories" && (
          <>
            <section className="welcome">
              <div>
                <p>PRODUCT INSIGHTS</p>
                <h2>Explore product categories.</h2>
                <span>Compare sales and profit across categories.</span>
              </div>
              <div className="welcome-icon">▥</div>
            </section>

            {categories.map((item) => (
              <section className="chart-card" key={item.category}>
                <div className="chart-heading">
                  <h2>{item.category}</h2>
                  <span className="chart-tag">Category</span>
                </div>

                <div className="stats-grid">
                  <div>
                    <p>Total Sales</p>
                    <h2>{money(item._sum.sales)}</h2>
                  </div>
                  <div>
                    <p>Total Profit</p>
                    <h2>{money(item._sum.profit)}</h2>
                  </div>
                </div>
              </section>
            ))}
          </>
        )}

        <footer>© 2026 NEXUS Analytics · Built with React & Prisma</footer>
      </main>
    </div>
  );
}

export default App;

// temporary change 49
