SELECT * FROM (VALUES
    ('demo-invoice-paid', 'aanya@example.test', 124950, 'CARD', 'Demo · Design consultation', 'SUCCESS', 0, ''),
    ('demo-order-partial', 'dev@example.test', 75000, 'UPI', 'Demo · Software order', 'SUCCESS', 20000, 'Demo · Returned add-on'),
    ('demo-order-refunded', 'ria@example.test', 49950, 'NET_BANKING', 'Demo · Workshop ticket', 'SUCCESS', 49950, 'Demo · Workshop cancelled'),
    ('demo-invoice-decline', 'ishaan@example.test', 87500, 'CARD', 'Demo · Simulated decline', 'FAILURE', 0, ''),
    ('demo-invoice-pending', 'nisha@example.test', 125000, 'UPI', 'Demo · Unprocessed invoice', NULL, 0, '')
) AS examples (
    key, "customerEmail", "amountMinor", "paymentMethod", description, outcome, "refundMinor", "refundReason"
);
