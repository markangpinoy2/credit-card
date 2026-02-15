import React, { useState, useMemo, Fragment } from "react";
import {
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  DollarSign,
  Calendar,
  ChevronRight,
  Calculator,
  LayoutDashboard,
  ArrowRightLeft,
  Receipt,
  BarChart3,
  Edit2,
  Save,
  X,
  PieChart,
  Lock,
  LogOut,
  Moon,
  Sun,
  User,
  Mail,
} from "lucide-react";

// --- Utility Functions ---
const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
};

const getDaysUntilDue = (dueDay, lastPaidMonth) => {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  let targetMonth = currentMonth;
  let targetYear = currentYear;

  if (lastPaidMonth === currentMonth || today.getDate() > dueDay) {
    targetMonth++;
    if (targetMonth > 11) {
      targetMonth = 0;
      targetYear++;
    }
  }

  const nextDueDate = new Date(targetYear, targetMonth, dueDay);
  const todayDateOnly = new Date(currentYear, currentMonth, today.getDate());
  const diffTime = nextDueDate - todayDateOnly;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// --- Custom Logo Component (M-Shaped Credit Card) ---
const AppLogo = ({ size = "small" }) => {
  const dim = size === "large" ? 120 : 40;

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-md transition-transform hover:scale-105"
    >
      <defs>
        <linearGradient
          id="logoGradient"
          x1="0"
          y1="0"
          x2="100"
          y2="100"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
      </defs>

      <path
        d="M15 85 V 15 L 50 50 L 85 15 V 85 H 65 V 45 L 50 60 L 35 45 V 85 H 15 Z"
        fill="url(#logoGradient)"
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      <rect
        x="20"
        y="55"
        width="10"
        height="8"
        rx="1"
        fill="#FBBF24"
        stroke="#B45309"
        strokeWidth="0.5"
      />

      <path
        d="M70 55 H 80"
        stroke="white"
        strokeWidth="2"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />
      <path
        d="M70 62 H 80"
        stroke="white"
        strokeWidth="2"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />
      <path
        d="M70 69 H 80"
        stroke="white"
        strokeWidth="2"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default function App() {
  // --- UI State ---
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState("signin"); // 'signin' or 'signup'

  // --- User State ---
  const [username, setUsername] = useState("");
  const [inputUsername, setInputUsername] = useState("");

  // --- Dashboard State ---
  const [cards, setCards] = useState([
    {
      id: 1,
      type: "credit",
      name: "Sapphire Reserve",
      bank: "Chase",
      balance: 225000.0,
      creditLimit: 500000.0,
      statementBalance: 60000.0,
      minPayment: 1750.0,
      dueDay: 15,
      apr: 19.99,
      lastPaidMonth: -1,
    },
    {
      id: 2,
      type: "credit",
      name: "Gold Card",
      bank: "Amex",
      balance: 40000.0,
      creditLimit: 150000.0,
      statementBalance: 40000.0,
      minPayment: 1250.0,
      dueDay: 3,
      apr: 24.99,
      lastPaidMonth: new Date().getMonth(),
    },
    {
      id: 3,
      type: "credit",
      name: "Cash Magnet",
      bank: "Discover",
      balance: 107500.0,
      creditLimit: 120000.0,
      statementBalance: 22500.0,
      minPayment: 2000.0,
      dueDay: 28,
      apr: 22.99,
      lastPaidMonth: -1,
    },
    {
      id: 5,
      type: "loan",
      name: "Personal Term Loan",
      bank: "BPI",
      balance: 150000.0,
      creditLimit: 0,
      statementBalance: 5500.0,
      minPayment: 5500.0,
      dueDay: 5,
      apr: 10.5,
      lastPaidMonth: -1,
    },
  ]);

  const [paymentStrategy, setPaymentStrategy] = useState("minimum");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCard, setNewCard] = useState({
    type: "credit",
    name: "",
    bank: "",
    balance: "",
    creditLimit: "",
    statementBalance: "",
    minPayment: "",
    installment: "",
    dueDay: "",
    apr: "",
  });

  const [activeTab, setActiveTab] = useState("dashboard");
  const [expandedCardId, setExpandedCardId] = useState(null);
  const [scheduleTxId, setScheduleTxId] = useState(null);

  const [transactions, setTransactions] = useState([
    {
      id: 101,
      cardId: 1,
      type: "purchase",
      amount: 225000.0,
      date: new Date(new Date().setMonth(new Date().getMonth() - 2))
        .toISOString()
        .split("T")[0],
      description: "Initial Balance (Mock)",
    },
    {
      id: 105,
      cardId: 1,
      type: "installment",
      amount: 60000.0,
      date: new Date(new Date().setMonth(new Date().getMonth() - 1))
        .toISOString()
        .split("T")[0],
      description: "Appliance (0% BNPL)",
      term: 12,
      annualInterest: 0,
      deferredMonths: 3,
    },
    {
      id: 102,
      cardId: 2,
      type: "purchase",
      amount: 31250.0,
      date: new Date(new Date().setMonth(new Date().getMonth() - 1))
        .toISOString()
        .split("T")[0],
      description: "Initial Balance (Mock)",
    },
    {
      id: 104,
      cardId: 2,
      type: "cash_advance",
      amount: 10000.0,
      date: new Date(new Date().setMonth(new Date().getMonth() - 1))
        .toISOString()
        .split("T")[0],
      description: "Credit-to-Cash Loan",
      term: 12,
      annualInterest: 12.0,
      deferredMonths: 0,
    },
    {
      id: 103,
      cardId: 2,
      type: "payment",
      amount: 1250.0,
      date: new Date().toISOString().split("T")[0],
      description: "Monthly Payment (Mock)",
      linkedLoanId: 104,
    },
  ]);

  const [showAddTxModal, setShowAddTxModal] = useState(false);
  const [newTx, setNewTx] = useState({
    cardId: "",
    type: "purchase",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
    term: "",
    annualInterest: "",
    deferredMonths: "",
    linkedLoanId: "",
  });

  const [maxRepaymentLimit, setMaxRepaymentLimit] = useState(25000);
  const [isEditingLimit, setIsEditingLimit] = useState(false);
  const [tempLimit, setTempLimit] = useState(25000);

  const [maxProjectedLimit, setMaxProjectedLimit] = useState(15000);
  const [isEditingProjLimit, setIsEditingProjLimit] = useState(false);
  const [tempProjLimit, setTempProjLimit] = useState(15000);

  // --- Dynamic Greeting Logic ---
  const greeting = useMemo(() => {
    const phrases = [
      "Kamusta",
      "It's a good day today",
      "We meet again",
      "Welcome back",
      "It's nice to see you again",
      "You look amazing",
    ];
    return phrases[Math.floor(Math.random() * phrases.length)];
  }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    setUsername(inputUsername);
    setIsAuthenticated(true);
  };

  const monthlyStats = useMemo(() => {
    const stats = {};
    transactions.forEach((tx) => {
      const date = new Date(tx.date);
      const monthYear = `${date.toLocaleString("default", {
        month: "short",
      })} ${date.getFullYear()}`;
      if (!stats[monthYear]) {
        stats[monthYear] = { monthYear, purchases: 0, payments: 0, dateObj: date };
      }
      if (
        ["purchase", "loan", "cash_advance", "installment", "interest_installment"].includes(
          tx.type
        )
      ) {
        stats[monthYear].purchases += tx.amount;
      } else if (tx.type === "payment") {
        stats[monthYear].payments += tx.amount;
      }
    });
    return Object.values(stats).sort((a, b) => a.dateObj - b.dateObj);
  }, [transactions]);

  const projectedLoanPayments = useMemo(() => {
    const projections = {};
    const today = new Date();
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    transactions
      .filter((tx) => ["cash_advance", "installment", "interest_installment"].includes(tx.type) && tx.term > 0)
      .forEach((tx) => {
        const principal = tx.amount;
        const term = tx.term;
        const monthlyIntRate = tx.type === "installment" ? 0 : ((tx.annualInterest || 0) / 12) / 100;
        const deferred = tx.deferredMonths || 0;

        const monthlyInterestVal = principal * monthlyIntRate;
        const monthlyPrincipalVal = principal / term;
        const monthlyPayment = monthlyPrincipalVal + monthlyInterestVal;

        for (let i = 1; i <= term; i++) {
          const d = new Date(tx.date);
          d.setMonth(d.getMonth() + i + deferred);

          const projMonthStart = new Date(d.getFullYear(), d.getMonth(), 1);
          if (projMonthStart >= currentMonthStart) {
            const monthYear = `${d.toLocaleString("default", { month: "short" })} ${d.getFullYear()}`;

            if (!projections[monthYear]) {
              projections[monthYear] = { monthYear, amount: 0, dateObj: projMonthStart };
            }
            projections[monthYear].amount += monthlyPayment;
          }
        }
      });

    return Object.values(projections).sort((a, b) => a.dateObj - b.dateObj);
  }, [transactions]);

  const exceededProjectedMonths = projectedLoanPayments.filter(
    (p) => p.amount > maxProjectedLimit && maxProjectedLimit > 0
  );

  const cardsWithStatus = useMemo(() => {
    return cards
      .map((card) => {
        const daysUntil = getDaysUntilDue(card.dueDay, card.lastPaidMonth);
        const isPaidThisMonth = card.lastPaidMonth === new Date().getMonth();

        let status = "upcoming";
        let statusColor = "text-teal-700 bg-teal-100 dark:bg-teal-900/30 dark:text-teal-400";
        let icon = <Clock className="w-4 h-4" />;
        let promptText = `Due in ${daysUntil} days`;

        if (isPaidThisMonth) {
          status = "paid";
          statusColor = "text-emerald-700 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400";
          icon = <CheckCircle2 className="w-4 h-4" />;
          promptText = `Paid for this month`;
        } else if (daysUntil < 0) {
          status = "overdue";
          statusColor =
            "text-red-700 bg-red-100 border border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800";
          icon = <AlertCircle className="w-4 h-4" />;
          promptText = `Overdue by ${Math.abs(daysUntil)} days!`;
        } else if (daysUntil <= 7) {
          status = "due-soon";
          statusColor =
            "text-amber-700 bg-amber-100 border border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800";
          icon = <AlertCircle className="w-4 h-4" />;
          promptText = `Action Required: Due in ${daysUntil} days`;
        }

        const estimatedInterest = (card.balance * (card.apr / 100)) / 12;

        return { ...card, daysUntil, status, statusColor, icon, promptText, isPaidThisMonth, estimatedInterest };
      })
      .sort((a, b) => {
        const statusWeight = { overdue: 0, "due-soon": 1, upcoming: 2, paid: 3 };
        if (statusWeight[a.status] !== statusWeight[b.status]) {
          return statusWeight[a.status] - statusWeight[b.status];
        }
        return a.daysUntil - b.daysUntil;
      });
  }, [cards]);

  const totalBalance = cards.reduce((sum, card) => sum + card.balance, 0);
  const totalEstimatedInterest = cardsWithStatus.reduce((sum, card) => sum + card.estimatedInterest, 0);

  const estimatedMonthlyPayment = useMemo(() => {
    return cardsWithStatus
      .filter((c) => !c.isPaidThisMonth)
      .reduce((sum, card) => {
        return sum + (paymentStrategy === "minimum" ? card.minPayment : card.statementBalance);
      }, 0);
  }, [cardsWithStatus, paymentStrategy]);

  const dueSoonCards = cardsWithStatus.filter((c) => c.status === "due-soon" || c.status === "overdue");

  const creditUtilizationData = useMemo(() => {
    const cc = cards.filter((c) => c.type === "credit" && c.creditLimit > 0);
    const limit = cc.reduce((sum, c) => sum + c.creditLimit, 0);
    const used = cc.reduce((sum, c) => sum + c.balance, 0);
    const available = Math.max(0, limit - used);

    const colors = ["#16a34a", "#059669", "#0f766e", "#84cc16", "#22c55e", "#14b8a6"];
    let currentPct = 0;
    const slices = [];
    const legend = [];

    const baseTotal = Math.max(limit, used);

    if (baseTotal > 0) {
      cc.forEach((card, i) => {
        const pct = (card.balance / baseTotal) * 100;
        const color = colors[i % colors.length];
        if (pct > 0) {
          slices.push(`${color} ${currentPct}% ${currentPct + pct}%`);
          currentPct += pct;
        }
        legend.push({ name: card.name, amount: card.balance, color, pct });
      });

      if (available > 0) {
        const pct = (available / baseTotal) * 100;
        slices.push(`#34d399 ${currentPct}% 100%`);
        legend.push({ name: "Total Available Limit", amount: available, color: "#34d399", pct });
      }
    }

    const gradient = slices.length > 0 ? `conic-gradient(${slices.join(", ")})` : "conic-gradient(#e2e8f0 0% 100%)";

    return { cc, limit, used, available, gradient, legend };
  }, [cards]);

  // --- Handlers ---
  const markAsPaid = (id) => {
    setCards(cards.map((card) => (card.id === id ? { ...card, lastPaidMonth: new Date().getMonth() } : card)));
  };

  const deleteCard = (id) => {
    setCards(cards.filter((card) => card.id !== id));
  };

  const handleAddCard = (e) => {
    e.preventDefault();
    const newId = cards.length > 0 ? Math.max(...cards.map((c) => c.id)) + 1 : 1;
    const initialBalance = parseFloat(newCard.balance) || 0;

    const isLoan = newCard.type === "loan";
    const parsedMinPayment = isLoan ? parseFloat(newCard.installment) : parseFloat(newCard.minPayment);
    const parsedStatementBal = isLoan ? parseFloat(newCard.installment) : parseFloat(newCard.statementBalance);

    setCards([
      ...cards,
      {
        id: newId,
        type: newCard.type,
        name: newCard.name || (isLoan ? "New Loan" : "New Card"),
        bank: newCard.bank || "Bank",
        balance: initialBalance,
        creditLimit: isLoan ? 0 : parseFloat(newCard.creditLimit) || 0,
        statementBalance: parsedStatementBal || 0,
        minPayment: parsedMinPayment || 0,
        dueDay: parseInt(newCard.dueDay) || 1,
        apr: parseFloat(newCard.apr) || 0,
        lastPaidMonth: -1,
      },
    ]);

    if (initialBalance > 0) {
      const initTx = {
        id: Date.now() + Math.random(),
        cardId: newId,
        type: isLoan ? "cash_advance" : "purchase",
        amount: initialBalance,
        date: new Date().toISOString().split("T")[0],
        description: isLoan ? "Initial Loan Principal" : "Initial Balance",
        term: 0,
        annualInterest: 0,
        deferredMonths: 0,
      };
      setTransactions((prev) => [initTx, ...prev]);
    }

    setShowAddModal(false);
    setNewCard({
      type: "credit",
      name: "",
      bank: "",
      balance: "",
      creditLimit: "",
      statementBalance: "",
      minPayment: "",
      installment: "",
      dueDay: "",
      apr: "",
    });
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const amount = parseFloat(newTx.amount);
    const cardId = parseInt(newTx.cardId);
    const isScheduledTx = ["cash_advance", "installment", "interest_installment"].includes(newTx.type);

    const tx = {
      id: Date.now(),
      ...newTx,
      amount,
      cardId,
      term: isScheduledTx ? parseInt(newTx.term) || 0 : 0,
      deferredMonths: isScheduledTx ? parseInt(newTx.deferredMonths) || 0 : 0,
      annualInterest: ["cash_advance", "interest_installment"].includes(newTx.type) ? parseFloat(newTx.annualInterest) || 0 : 0,
      linkedLoanId: newTx.type === "payment" && newTx.linkedLoanId ? parseInt(newTx.linkedLoanId) : null,
    };

    setTransactions([tx, ...transactions]);

    setCards(
      cards.map((card) => {
        if (card.id === cardId) {
          if (newTx.type === "payment") {
            return { ...card, balance: Math.max(0, card.balance - amount) };
          } else {
            return { ...card, balance: card.balance + amount };
          }
        }
        return card;
      })
    );

    setShowAddTxModal(false);
    setNewTx({
      cardId: "",
      type: "purchase",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      description: "",
      term: "",
      annualInterest: "",
      deferredMonths: "",
      linkedLoanId: "",
    });
  };

  const ThemeToggle = () => (
    <button
      onClick={() => setIsDarkMode(!isDarkMode)}
      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
      title="Toggle Dark Mode"
    >
      {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );

  return (
    <div className={isDarkMode ? "dark" : ""}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 pb-12 transition-colors duration-200">
        {!isAuthenticated ? (
          <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="absolute top-4 right-4">
              <ThemeToggle />
            </div>
            <div className="sm:mx-auto sm:w-full sm:max-w-md animate-fade-in-down">
              <div className="flex justify-center mb-6">
                <AppLogo size="large" />
              </div>
              <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 dark:text-white">
                My Credit Card
              </h2>
              <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
                {authMode === "signin"
                  ? "Sign in to access your financial dashboard"
                  : "Create a new account to get started"}
              </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md animate-fade-in-up">
              <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-100 dark:border-slate-800">
                <form className="space-y-6" onSubmit={handleLogin}>
                  {authMode === "signup" && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Email Address
                      </label>
                      <div className="mt-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                          required
                          type="email"
                          placeholder="Enter your email"
                          className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Username</label>
                    <div className="mt-1 relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        required
                        type="text"
                        placeholder="Enter username"
                        value={inputUsername}
                        onChange={(e) => setInputUsername(e.target.value)}
                        className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                    <div className="mt-1 relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        required
                        type="password"
                        placeholder="Enter password"
                        className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all"
                      />
                    </div>
                  </div>

                  {authMode === "signup" && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Confirm Password
                      </label>
                      <div className="mt-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                          required
                          type="password"
                          placeholder="Confirm password"
                          className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <button
                      type="submit"
                      className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                    >
                      {authMode === "signin" ? "Sign In Securely" : "Create Account"}
                    </button>
                  </div>
                </form>

                <div className="mt-6">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-300 dark:border-slate-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                        {authMode === "signin" ? "New to My Credit Card?" : "Already have an account?"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 text-center">
                    <button
                      onClick={() => setAuthMode(authMode === "signin" ? "signup" : "signin")}
                      className="text-green-600 hover:text-green-500 font-medium text-sm focus:outline-none underline"
                    >
                      {authMode === "signin" ? "Create an account" : "Sign in"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
              <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="flex items-center gap-3">
                  <AppLogo />
                  <h1 className="text-xl font-bold text-slate-800 dark:text-white">My Credit Card</h1>
                </div>

                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                  <button
                    onClick={() => setActiveTab("dashboard")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === "dashboard"
                        ? "bg-white dark:bg-slate-700 shadow-sm text-green-700 dark:text-green-400"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </button>
                  <button
                    onClick={() => setActiveTab("transactions")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === "transactions"
                        ? "bg-white dark:bg-slate-700 shadow-sm text-green-700 dark:text-green-400"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}
                  >
                    <ArrowRightLeft className="w-4 h-4" /> Transactions
                  </button>
                  <button
                    onClick={() => setActiveTab("charts")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === "charts"
                        ? "bg-white dark:bg-slate-700 shadow-sm text-green-700 dark:text-green-400"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}
                  >
                    <BarChart3 className="w-4 h-4" /> Insights
                  </button>
                </div>

                <div className="flex gap-2 items-center">
                  <ThemeToggle />
                  {activeTab === "transactions" ? (
                    <button
                      onClick={() => setShowAddTxModal(true)}
                      className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> Log Transaction
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="flex items-center gap-2 bg-slate-900 dark:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> Add Account
                    </button>
                  )}

                  <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>

                  <button
                    onClick={() => setIsAuthenticated(false)}
                    className="flex items-center justify-center p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 rounded-lg transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 mt-8 space-y-8">
              {activeTab === "dashboard" && (
                <>
                  <div className="mb-2">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                      {greeting}, {username}! 👋
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">
                      Here is your latest credit and loan overview.
                    </p>
                  </div>

                  {estimatedMonthlyPayment > maxRepaymentLimit && maxRepaymentLimit > 0 && (
                    <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 p-4 rounded-xl shadow-sm flex items-start gap-3 mb-6">
                      <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-bold text-sm">Budget Warning: Repayment Limit Exceeded</h3>
                        <p className="text-sm mt-1">
                          Your estimated monthly payments (<strong>{formatCurrency(estimatedMonthlyPayment)}</strong>) have
                          exceeded your allowable maximum of <strong>{formatCurrency(maxRepaymentLimit)}</strong>.
                        </p>
                      </div>
                    </div>
                  )}

                  {dueSoonCards.length > 0 && (
                    <section>
                      <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-amber-500" /> Action Required
                      </h2>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {dueSoonCards.map((card) => (
                          <div
                            key={`alert-${card.id}`}
                            className={`p-4 rounded-xl border-l-4 shadow-sm bg-white dark:bg-slate-900 ${
                              card.status === "overdue" ? "border-l-red-500" : "border-l-amber-500"
                            }`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h3 className="font-bold text-slate-800 dark:text-white">{card.name}</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{card.bank}</p>
                              </div>
                              <span className={`px-2 py-1 rounded text-xs font-bold flex items-center gap-1 ${card.statusColor}`}>
                                {card.icon} {card.daysUntil < 0 ? "OVERDUE" : "DUE SOON"}
                              </span>
                            </div>
                            <div className="mt-4 flex justify-between items-end">
                              <div>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Amount Due:</p>
                                <p className="text-xl font-bold text-slate-900 dark:text-white">
                                  {formatCurrency(paymentStrategy === "minimum" ? card.minPayment : card.statementBalance)}
                                </p>
                              </div>
                              <button
                                onClick={() => markAsPaid(card.id)}
                                className="text-sm font-medium text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 underline flex items-center gap-1"
                              >
                                Mark Paid <CheckCircle2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between col-span-1 md:col-span-2 min-w-0">
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
                            <Calculator className="w-4 h-4" /> Required Monthly Payment
                          </p>

                          {isEditingLimit ? (
                            <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 pl-2">PHP</span>
                              <input
                                type="number"
                                className="w-24 text-xs p-1 outline-none bg-transparent font-medium dark:text-white"
                                value={tempLimit}
                                onChange={(e) => setTempLimit(e.target.value)}
                                autoFocus
                              />
                              <button
                                onClick={() => {
                                  setMaxRepaymentLimit(parseFloat(tempLimit) || 0);
                                  setIsEditingLimit(false);
                                }}
                                className="text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 p-1 rounded"
                              >
                                <Save className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => {
                                  setIsEditingLimit(false);
                                  setTempLimit(maxRepaymentLimit);
                                }}
                                className="text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 p-1 rounded"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setIsEditingLimit(true)}
                              className="text-xs font-medium text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 flex items-center gap-1 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-md transition-colors whitespace-nowrap"
                            >
                              Max: {formatCurrency(maxRepaymentLimit)} <Edit2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        <h2 className="text-3xl lg:text-4xl font-bold truncate">{formatCurrency(estimatedMonthlyPayment)}</h2>

                        {maxRepaymentLimit > 0 && (
                          <div className="mt-3">
                            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="h-1.5 rounded-full transition-all duration-500 bg-emerald-500"
                                style={{
                                  width: `${Math.min((estimatedMonthlyPayment / maxRepaymentLimit) * 100, 100)}%`,
                                }}
                              ></div>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1.5 uppercase font-semibold tracking-wider">
                              {((estimatedMonthlyPayment / maxRepaymentLimit) * 100).toFixed(1)}% of maximum budget
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mt-6 bg-slate-50 dark:bg-slate-800 p-1 rounded-lg inline-flex">
                        <button
                          onClick={() => setPaymentStrategy("minimum")}
                          className={`flex-1 text-xs font-medium px-3 py-2 rounded-md transition-colors ${
                            paymentStrategy === "minimum"
                              ? "bg-white dark:bg-slate-600 shadow-sm text-green-700 dark:text-green-400"
                              : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          }`}
                        >
                          Minimums
                        </button>
                        <button
                          onClick={() => setPaymentStrategy("statement")}
                          className={`flex-1 text-xs font-medium px-3 py-2 rounded-md transition-colors ${
                            paymentStrategy === "statement"
                              ? "bg-white dark:bg-slate-600 shadow-sm text-green-700 dark:text-green-400"
                              : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          }`}
                        >
                          Statement Balances
                        </button>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-center min-w-0">
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-2">
                        <DollarSign className="w-4 h-4 shrink-0" /> Total Balance & Interest
                      </p>
                      <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white truncate">
                        {formatCurrency(totalBalance)}
                      </h2>
                      <div className="mt-4 space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                        <div className="flex justify-between items-center text-sm gap-2">
                          <span className="text-slate-600 dark:text-slate-400 whitespace-nowrap">Est. Interest</span>
                          <span className="font-bold text-red-500 dark:text-red-400 truncate">
                            +{formatCurrency(totalEstimatedInterest)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-tight">Interest charged if balance is carried.</p>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" /> Tracking Overview
                      </p>
                      <div className="mt-4 space-y-3">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-600 dark:text-slate-400">Active Cards</span>
                          <span className="font-bold text-slate-900 dark:text-white">{cards.length}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-600 dark:text-slate-400">Paid this month</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            {cardsWithStatus.filter((c) => c.isPaidThisMonth).length}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-600 dark:text-slate-400">Pending</span>
                          <span className="font-bold text-amber-600 dark:text-amber-400">
                            {cardsWithStatus.filter((c) => !c.isPaidThisMonth).length}
                          </span>
                        </div>
                      </div>
                    </div>
                  </section>

                  {creditUtilizationData.limit > 0 && (
                    <section className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6 mt-6">
                      <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <PieChart className="w-5 h-5 text-green-600 dark:text-green-400" /> Credit Utilization Breakdown
                      </h2>
                      <div className="flex flex-col md:flex-row items-center gap-8">
                        <div className="shrink-0 relative flex items-center justify-center">
                          <div className="w-56 h-56 rounded-full" style={{ background: creditUtilizationData.gradient }}></div>
                          <div className="absolute inset-0 m-auto w-40 h-40 bg-white dark:bg-slate-800 rounded-full flex flex-col items-center justify-center shadow-inner">
                            <span className="text-xl font-bold text-slate-800 dark:text-white truncate px-4 text-center max-w-full">
                              {formatCurrency(creditUtilizationData.limit)}
                            </span>
                            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Total Limit</span>
                          </div>
                        </div>

                        <div className="flex-1 w-full">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {creditUtilizationData.legend.map((item, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700"
                              >
                                <div className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: item.color }}></div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate" title={item.name}>
                                    {item.name}
                                  </p>
                                  <div className="flex justify-between items-end">
                                    <p className="font-bold text-sm text-slate-800 dark:text-white truncate">
                                      {formatCurrency(item.amount)}
                                    </p>
                                    <p className="text-[10px] font-semibold text-slate-400 ml-2">{item.pct.toFixed(1)}%</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* NOTE:
                    The rest of your tables/modals (transactions, charts, add modals, schedule modal)
                    can be pasted from your original full code after this point.
                    For now this is enough to confirm Tailwind + lucide are working.
                  */}
                </>
              )}

              {activeTab === "transactions" && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <p className="text-slate-600 dark:text-slate-400">
                    Transactions tab is ready. (Paste the full transactions UI here from your original code.)
                  </p>
                </div>
              )}

              {activeTab === "charts" && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <p className="text-slate-600 dark:text-slate-400">
                    Insights tab is ready. (Paste the full charts UI here from your original code.)
                  </p>
                </div>
              )}
            </main>

            {/* Minimal Add Account modal placeholder so app still runs even if you haven't pasted full modals yet */}
            {showAddModal && (
              <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                  <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                      <CreditCard className="w-5 h-5" /> Add New Account
                    </h3>
                    <button onClick={() => setShowAddModal(false)} className="text-slate-400 font-bold text-xl">
                      &times;
                    </button>
                  </div>
                  <form onSubmit={handleAddCard} className="p-6 space-y-4">
                    <input
                      className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg p-2.5 text-sm"
                      placeholder="Account Name"
                      value={newCard.name}
                      onChange={(e) => setNewCard({ ...newCard, name: e.target.value })}
                    />
                    <div className="pt-2 flex gap-3">
                      <button
                        type="button"
                        onClick={() => setShowAddModal(false)}
                        className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg">
                        Save
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
