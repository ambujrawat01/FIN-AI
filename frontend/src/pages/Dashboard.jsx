import Analytics from "../components/Analytics";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    type: "expense",
    amount: "",
    category: "Food",
    description: "",
    paymentMethod: "upi",
    date: "",
  });

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await api.get("/transactions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTransactions(response.data.transactions);
    } catch (error) {
      console.error("Failed to fetch transactions");

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.amount || Number(formData.amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    if (!formData.category) {
      alert("Please select a category");
      return;
    }

    try {
      setSubmitting(true);

      const token = localStorage.getItem("token");

      const response = await api.post(
        "/transactions",
        {
          ...formData,
          amount: Number(formData.amount),
          date: formData.date || undefined,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTransactions((prev) => [
        response.data.transaction,
        ...prev,
      ]);

      // Reset form after successful transaction
      setFormData({
        type: "expense",
        amount: "",
        category: "Food",
        description: "",
        paymentMethod: "upi",
        date: "",
      });

      setShowModal(false);
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Failed to add transaction"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const deleteTransaction = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/transactions/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTransactions((prev) =>
        prev.filter((item) => item._id !== id)
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to delete transaction"
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpense;

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="logo">
          Fin<span>AI</span>
        </div>

        <nav>
          <button className="active">
            Dashboard
          </button>

          <button>
            Transactions
          </button>

          <button>
            Budget
          </button>

          <button>
            Goals
          </button>

          <button>
            AI Assistant
          </button>

          <button>
            Settings
          </button>
        </nav>

        <button
          className="logout-btn"
          onClick={logout}
        >
          Logout
        </button>

      </aside>

      {/* MAIN */}
      <main className="dashboard-main">

        <header className="dashboard-header">

          <div>
            <h1>Dashboard</h1>

            <p>
              Welcome back, {user?.name || "User"} 👋
            </p>
          </div>

          <div className="profile">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

        </header>

        {/* SUMMARY */}
        <section className="summary-grid">

          <div className="summary-card">
            <p>Total Balance</p>

            <h2>
              ₹{balance.toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="summary-card">
            <p>Total Income</p>

            <h2 className="income">
              ₹{totalIncome.toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="summary-card">
            <p>Total Expenses</p>

            <h2 className="expense">
              ₹{totalExpense.toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="summary-card">
            <p>Transactions</p>

            <h2>
              {transactions.length}
            </h2>
          </div>

        </section>

        {/* ADD BUTTON */}
        <div className="add-transaction-container">

          <button
            className="add-transaction-btn"
            onClick={() => setShowModal(true)}
          >
            + Add Transaction
          </button>

        </div>

        {/* TRANSACTIONS */}
        <section className="transactions-section">

          <div className="section-header">
            <h2>Recent Transactions</h2>
          </div>

          {loading ? (
            <p>Loading transactions...</p>

          ) : transactions.length === 0 ? (

            <div className="empty-state">

              <h3>
                No transactions yet
              </h3>

              <p>
                Add your first income or expense.
              </p>

            </div>

          ) : (

            <div className="transaction-list">

              {transactions
                .slice(0, 10)
                .map((transaction) => (

                  <div
                    className="transaction-item"
                    key={transaction._id}
                  >

                    <div>

                      <h3>
                        {transaction.category}
                      </h3>

                      <p>
                        {transaction.description ||
                          "No description"}
                      </p>

                      <small>
                        {new Date(
                          transaction.date
                        ).toLocaleDateString("en-IN")}
                      </small>

                    </div>

                    <div className="transaction-right">

                      <strong
                        className={
                          transaction.type === "income"
                            ? "income"
                            : "expense"
                        }
                      >
                        {transaction.type === "income"
                          ? "+"
                          : "-"}
                        ₹
                        {transaction.amount.toLocaleString(
                          "en-IN"
                        )}
                      </strong>

                      <button
                        className="delete-btn"
                        onClick={() =>
                          deleteTransaction(
                            transaction._id
                          )
                        }
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                ))}

            </div>

          )}

        </section>
        <Analytics transactions={transactions} />

      </main>

      {/* MODAL */}
      {showModal && (

        <div className="modal-overlay">

          <div className="transaction-modal">

            <div className="modal-header">

              <h2>
                Add Transaction
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="close-btn"
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              {/* TYPE */}
              <label>
                Transaction Type
              </label>

              <div className="type-buttons">

                {/* EXPENSE BUTTON */}
                <button
                  type="button"
                  className={
                    formData.type === "expense"
                      ? "type-active expense-type"
                      : ""
                  }
                  onClick={() =>
                    setFormData({
                      ...formData,
                      type: "expense",
                      category: "Food",
                    })
                  }
                >
                  Expense
                </button>

                {/* INCOME BUTTON */}
                <button
                  type="button"
                  className={
                    formData.type === "income"
                      ? "type-active income-type"
                      : ""
                  }
                  onClick={() =>
                    setFormData({
                      ...formData,
                      type: "income",
                      category: "Salary",
                    })
                  }
                >
                  Income
                </button>

              </div>

              {/* AMOUNT */}
              <label>
                Amount
              </label>

              <input
                type="number"
                name="amount"
                placeholder="Enter amount"
                value={formData.amount}
                onChange={handleChange}
                min="1"
                required
              />

              {/* CATEGORY */}
              <label>
                Category
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >

                {formData.type === "expense" ? (
                  <>
                    <option value="Food">
                      Food
                    </option>

                    <option value="Shopping">
                      Shopping
                    </option>

                    <option value="Transport">
                      Transport
                    </option>

                    <option value="Rent">
                      Rent
                    </option>

                    <option value="Bills">
                      Bills
                    </option>

                    <option value="Education">
                      Education
                    </option>

                    <option value="Entertainment">
                      Entertainment
                    </option>

                    <option value="Healthcare">
                      Healthcare
                    </option>

                    <option value="Travel">
                      Travel
                    </option>

                    <option value="Other">
                      Other
                    </option>
                  </>
                ) : (
                  <>
                    <option value="Salary">
                      Salary
                    </option>

                    <option value="Freelance">
                      Freelance
                    </option>

                    <option value="Business">
                      Business
                    </option>

                    <option value="Investment">
                      Investment
                    </option>

                    <option value="Gift">
                      Gift
                    </option>

                    <option value="Other">
                      Other
                    </option>
                  </>
                )}

              </select>

              {/* DESCRIPTION */}
              <label>
                Description
              </label>

              <input
                type="text"
                name="description"
                placeholder="Example: Lunch at restaurant"
                value={formData.description}
                onChange={handleChange}
              />

              {/* PAYMENT METHOD */}
              <label>
                Payment Method
              </label>

              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
              >

                <option value="upi">
                  UPI
                </option>

                <option value="cash">
                  Cash
                </option>

                <option value="debit_card">
                  Debit Card
                </option>

                <option value="credit_card">
                  Credit Card
                </option>

                <option value="net_banking">
                  Net Banking
                </option>

                <option value="other">
                  Other
                </option>

              </select>

              {/* DATE */}
              <label>
                Date
              </label>

              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
              />

              {/* SUBMIT */}
              <button
                className="submit-transaction"
                type="submit"
                disabled={submitting}
              >
                {submitting
                  ? "Adding..."
                  : "Add Transaction"}
              </button>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Dashboard;