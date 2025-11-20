import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import budgetsRouter from "./routes/budgets.js";
import categoriesRouter from "./routes/categories.js";
import recurringRouter from "./routes/recurring.js";
import transactionsRouter from "./routes/transactions.js";
import incomeStreamsRouter from "./routes/incomeStreams.js";
import goalsRouter from "./routes/goals.js";
import insightsRouter from "./routes/insights.js";
import monthsRouter from "./routes/months.js";
import weeklyExpensesRouter from "./routes/weeklyExpenses.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/budgets", budgetsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/recurring", recurringRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/income-streams", incomeStreamsRouter);
app.use("/api/goals", goalsRouter);
app.use("/api/insights", insightsRouter);
app.use("/api/months", monthsRouter);
app.use("/api/weekly-expenses", weeklyExpensesRouter);

app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`);
});
