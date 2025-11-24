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
