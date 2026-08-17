import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

function Analytics({ transactions }) {

  // -----------------------------
  // MONTHLY INCOME / EXPENSE
  // -----------------------------

  const monthlyData = {};

  transactions.forEach((transaction) => {
    const date = new Date(transaction.date);

    const month = date.toLocaleString("en-IN", {
      month: "short",
      year: "numeric",
    });

    if (!monthlyData[month]) {
      monthlyData[month] = {
        income: 0,
        expense: 0,
      };
    }

    if (transaction.type === "income") {
      monthlyData[month].income += transaction.amount;
    } else {
      monthlyData[month].expense += transaction.amount;
    }
  });

  const months = Object.keys(monthlyData);

  const incomeData = months.map(
    (month) => monthlyData[month].income
  );

  const expenseData = months.map(
    (month) => monthlyData[month].expense
  );

  const monthlyChartData = {
    labels: months,
    datasets: [
      {
        label: "Income",
        data: incomeData,
      },
      {
        label: "Expenses",
        data: expenseData,
      },
    ],
  };

  // -----------------------------
  // CATEGORY EXPENSE
  // -----------------------------

  const categoryData = {};

  transactions
    .filter((transaction) => transaction.type === "expense")
    .forEach((transaction) => {
      if (!categoryData[transaction.category]) {
        categoryData[transaction.category] = 0;
      }

      categoryData[transaction.category] +=
        transaction.amount;
    });

  const categories = Object.keys(categoryData);

  const categoryAmounts = categories.map(
    (category) => categoryData[category]
  );

  const categoryChartData = {
    labels: categories,
    datasets: [
      {
        label: "Expenses",
        data: categoryAmounts,
      },
    ],
  };

  // -----------------------------
  // TOTALS
  // -----------------------------

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const savingsRate =
    totalIncome > 0
      ? ((totalIncome - totalExpense) /
          totalIncome) *
        100
      : 0;

  // -----------------------------
  // HIGHEST CATEGORY
  // -----------------------------

  let highestCategory = "None";
  let highestAmount = 0;

  Object.entries(categoryData).forEach(
    ([category, amount]) => {
      if (amount > highestAmount) {
        highestCategory = category;
        highestAmount = amount;
      }
    }
  );

  return (
    <section className="analytics-section">

      <div className="analytics-header">
        <div>
          <h2>Financial Analytics</h2>
          <p>
            Understand where your money is going.
          </p>
        </div>
      </div>

      {/* ANALYTICS CARDS */}

      <div className="analytics-summary">

        <div className="analytics-card">
          <p>Total Income</p>
          <h3>
            ₹{totalIncome.toLocaleString("en-IN")}
          </h3>
        </div>

        <div className="analytics-card">
          <p>Total Expenses</p>
          <h3>
            ₹{totalExpense.toLocaleString("en-IN")}
          </h3>
        </div>

        <div className="analytics-card">
          <p>Savings Rate</p>
          <h3>
            {savingsRate.toFixed(1)}%
          </h3>
        </div>

        <div className="analytics-card">
          <p>Highest Spending</p>
          <h3>{highestCategory}</h3>
          <small>
            ₹{highestAmount.toLocaleString("en-IN")}
          </small>
        </div>

      </div>

      {/* CHARTS */}

      <div className="charts-grid">

        <div className="chart-card">

          <h3>
            Monthly Income vs Expenses
          </h3>

          {months.length > 0 ? (
            <Bar
              data={monthlyChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
              }}
            />
          ) : (
            <p>No data available</p>
          )}

        </div>

        <div className="chart-card">

          <h3>
            Expense by Category
          </h3>

          {categories.length > 0 ? (
            <Doughnut
              data={categoryChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
              }}
            />
          ) : (
            <p>No expense data available</p>
          )}

        </div>

      </div>

    </section>
  );
}

export default Analytics;