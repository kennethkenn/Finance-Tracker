INSERT INTO categories (name, group_name) VALUES
  ('Housing', 'Essentials'),
  ('Debt', 'Essentials'),
  ('Health', 'Essentials'),
  ('Groceries', 'Essentials'),
  ('Dining', 'Lifestyle'),
  ('Transport', 'Lifestyle'),
  ('Personal', 'Lifestyle'),
  ('Entertainment', 'Lifestyle')
ON CONFLICT DO NOTHING;

INSERT INTO accounts (name, institution, type) VALUES
  ('Everyday Checking', 'Citywide Bank', 'checking'),
  ('Rewards Credit Card', 'Metro Credit', 'credit')
ON CONFLICT DO NOTHING;

INSERT INTO income_streams (name, cadence, expected_amount) VALUES
  ('Primary Salary', 'Monthly', 5400),
  ('Freelance Design', 'Monthly', 1200),
  ('Dividends', 'Quarterly', 210)
ON CONFLICT DO NOTHING;

INSERT INTO savings_goals (name, target_amount, current_amount) VALUES
  ('Emergency Fund', 12000, 7800),
  ('Travel', 3000, 2150),
  ('Home Upgrade', 5000, 1950)
ON CONFLICT DO NOTHING;

INSERT INTO recurring_transactions (name, amount, cadence, category_id, start_date, active)
SELECT 'Rent', 1950, 'Monthly', c.id, '2026-02-01', true
FROM categories c
WHERE c.name = 'Housing'
ON CONFLICT DO NOTHING;

INSERT INTO recurring_transactions (name, amount, cadence, category_id, start_date, active)
SELECT 'Student Loan', 420, 'Monthly', c.id, '2026-02-01', true
FROM categories c
WHERE c.name = 'Debt'
ON CONFLICT DO NOTHING;

INSERT INTO recurring_transactions (name, amount, cadence, category_id, start_date, active)
SELECT 'Gym', 55, 'Monthly', c.id, '2026-02-01', true
FROM categories c
WHERE c.name = 'Health'
ON CONFLICT DO NOTHING;

INSERT INTO budgets (category_id, monthly_limit, month)
SELECT c.id, b.limit_amount, '2026-02'
FROM (
  VALUES
    ('Groceries', 650),
    ('Dining', 320),
    ('Transport', 240),
    ('Personal', 180)
) AS b(name, limit_amount)
JOIN categories c ON c.name = b.name
ON CONFLICT DO NOTHING;

INSERT INTO transactions (label, amount, type, category_id, account_id, occurred_on)
SELECT 'Paycheck', 2700, 'income', NULL, a.id, '2026-02-01'
FROM accounts a
WHERE a.name = 'Everyday Checking'
ON CONFLICT DO NOTHING;

INSERT INTO transactions (label, amount, type, category_id, account_id, occurred_on)
SELECT 'Rent', -1950, 'expense', c.id, a.id, '2026-02-01'
FROM categories c, accounts a
WHERE c.name = 'Housing' AND a.name = 'Everyday Checking'
ON CONFLICT DO NOTHING;

INSERT INTO transactions (label, amount, type, category_id, account_id, occurred_on)
SELECT 'Grocery Run', -162, 'expense', c.id, a.id, '2026-02-04'
FROM categories c, accounts a
WHERE c.name = 'Groceries' AND a.name = 'Everyday Checking'
ON CONFLICT DO NOTHING;

INSERT INTO transactions (label, amount, type, category_id, account_id, occurred_on)
SELECT 'Freelance', 650, 'income', NULL, a.id, '2026-02-07'
FROM accounts a
WHERE a.name = 'Everyday Checking'
ON CONFLICT DO NOTHING;

-- Remaining February 2026 activity so the dashboard has a complete month.
INSERT INTO transactions (label, amount, type, category_id, account_id, occurred_on)
SELECT t.label, t.amount, t.type, c.id, a.id, t.occurred_on::date
FROM (
  VALUES
    ('Paycheck', 2700, 'income', NULL, '2026-02-15'),
    ('Freelance', 650, 'income', NULL, '2026-02-21'),
    ('Dividends', 210, 'income', NULL, '2026-02-10'),
    ('Gym', -55, 'expense', 'Health', '2026-02-02'),
    ('Fuel', -58, 'expense', 'Transport', '2026-02-03'),
    ('Student Loan', -420, 'expense', 'Debt', '2026-02-05'),
    ('Streaming', -18, 'expense', 'Entertainment', '2026-02-05'),
    ('Dinner Out', -68, 'expense', 'Dining', '2026-02-06'),
    ('Market Trip', -148, 'expense', 'Groceries', '2026-02-08'),
    ('Transit Pass', -45, 'expense', 'Transport', '2026-02-10'),
    ('Haircut', -35, 'expense', 'Personal', '2026-02-12'),
    ('Lunch', -34, 'expense', 'Dining', '2026-02-13'),
    ('Cinema', -32, 'expense', 'Entertainment', '2026-02-14'),
    ('Grocery Run', -135, 'expense', 'Groceries', '2026-02-15'),
    ('Fuel', -52, 'expense', 'Transport', '2026-02-17'),
    ('Pharmacy', -24, 'expense', 'Health', '2026-02-18'),
    ('Coffee & Lunch', -42, 'expense', 'Dining', '2026-02-20'),
    ('Clothing', -88, 'expense', 'Personal', '2026-02-21'),
    ('Market Trip', -121, 'expense', 'Groceries', '2026-02-22'),
    ('Rideshare', -28, 'expense', 'Transport', '2026-02-24'),
    ('Dinner Out', -86, 'expense', 'Dining', '2026-02-27'),
    ('Concert', -65, 'expense', 'Entertainment', '2026-02-28')
) AS t(label, amount, type, category_name, occurred_on)
LEFT JOIN categories c ON c.name = t.category_name
CROSS JOIN accounts a
WHERE a.name = 'Everyday Checking';

-- January 2026 budgets and transactions for comparison.
INSERT INTO budgets (category_id, monthly_limit, month)
SELECT c.id, b.limit_amount, '2026-01'
FROM (
  VALUES
    ('Groceries', 600),
    ('Dining', 300),
    ('Transport', 220),
    ('Personal', 160)
) AS b(name, limit_amount)
JOIN categories c ON c.name = b.name;

INSERT INTO transactions (label, amount, type, category_id, account_id, occurred_on)
SELECT t.label, t.amount, t.type, c.id, a.id, t.occurred_on::date
FROM (
  VALUES
    ('Paycheck', 2700, 'income', NULL, '2026-01-01'),
    ('Paycheck', 2700, 'income', NULL, '2026-01-15'),
    ('Rent', -1950, 'expense', 'Housing', '2026-01-01'),
    ('Transit Pass', -55, 'expense', 'Transport', '2026-01-02'),
    ('Gym', -55, 'expense', 'Health', '2026-01-03'),
    ('Student Loan', -420, 'expense', 'Debt', '2026-01-05'),
    ('Streaming', -18, 'expense', 'Entertainment', '2026-01-05'),
    ('Market Trip', -240, 'expense', 'Groceries', '2026-01-08'),
    ('Dinner Out', -80, 'expense', 'Dining', '2026-01-10'),
    ('Fuel', -75, 'expense', 'Transport', '2026-01-12'),
    ('Haircut', -35, 'expense', 'Personal', '2026-01-18'),
    ('Cinema', -32, 'expense', 'Entertainment', '2026-01-19'),
    ('Grocery Run', -240, 'expense', 'Groceries', '2026-01-22'),
    ('Lunch', -60, 'expense', 'Dining', '2026-01-24'),
    ('Clothing', -35, 'expense', 'Personal', '2026-01-26')
) AS t(label, amount, type, category_name, occurred_on)
LEFT JOIN categories c ON c.name = t.category_name
CROSS JOIN accounts a
WHERE a.name = 'Everyday Checking';
