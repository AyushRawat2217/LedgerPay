CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name varchar(100) NOT NULL CHECK (length(trim(name)) > 0),
    email varchar(254) NOT NULL UNIQUE CHECK (email = lower(email)),
    business_name varchar(120) NOT NULL CHECK (length(trim(business_name)) > 0),
    password_hash text NOT NULL,
    session_version integer NOT NULL DEFAULT 0 CHECK (session_version >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users (id),
    customer_email varchar(254) NOT NULL,
    amount_minor integer NOT NULL CHECK (amount_minor BETWEEN 1 AND 100000000),
    currency char(3) NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
    description varchar(500) NOT NULL DEFAULT '',
    payment_method text NOT NULL CHECK (payment_method IN ('CARD', 'UPI', 'NET_BANKING')),
    status text NOT NULL DEFAULT 'CREATED',
    refunded_amount_minor integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (
        (status IN ('CREATED', 'PROCESSING', 'FAILED', 'SUCCEEDED') AND refunded_amount_minor = 0)
        OR (status = 'PARTIALLY_REFUNDED' AND refunded_amount_minor > 0 AND refunded_amount_minor < amount_minor)
        OR (status = 'REFUNDED' AND refunded_amount_minor = amount_minor)
    )
);

CREATE TABLE refunds (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id uuid NOT NULL REFERENCES payments (id),
    amount_minor integer NOT NULL CHECK (amount_minor BETWEEN 1 AND 100000000),
    reason varchar(500) NOT NULL CHECK (length(trim(reason)) > 0),
    status text NOT NULL DEFAULT 'SUCCEEDED' CHECK (status = 'SUCCEEDED'),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (id, payment_id)
);

CREATE TABLE transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id uuid NOT NULL REFERENCES payments (id),
    refund_id uuid UNIQUE,
    transaction_type text NOT NULL,
    amount_minor integer NOT NULL CHECK (amount_minor BETWEEN 1 AND 100000000),
    status text NOT NULL CHECK (status IN ('SUCCEEDED', 'FAILED')),
    failure_reason text,
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (refund_id, payment_id) REFERENCES refunds (id, payment_id),
    CHECK (
        (transaction_type = 'PAYMENT_PROCESSING' AND refund_id IS NULL)
        OR (transaction_type = 'REFUND' AND refund_id IS NOT NULL AND status = 'SUCCEEDED')
    ),
    CHECK ((status = 'FAILED') = (failure_reason IS NOT NULL))
);

CREATE TABLE payment_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id uuid NOT NULL REFERENCES payments (id),
    event_order bigint GENERATED ALWAYS AS IDENTITY,
    previous_status text,
    new_status text NOT NULL,
    event_type text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    CHECK (
        (event_type = 'CREATED' AND previous_status IS NULL AND new_status = 'CREATED')
        OR (event_type = 'PROCESSING_STARTED' AND previous_status IS NOT NULL AND previous_status = 'CREATED' AND new_status = 'PROCESSING')
        OR (event_type = 'PROCESSING_COMPLETED' AND previous_status IS NOT NULL AND previous_status = 'PROCESSING' AND new_status IN ('SUCCEEDED', 'FAILED'))
        OR (event_type = 'REFUND_ISSUED' AND previous_status IS NOT NULL AND previous_status IN ('SUCCEEDED', 'PARTIALLY_REFUNDED') AND new_status IN ('PARTIALLY_REFUNDED', 'REFUNDED'))
    )
);

CREATE TABLE idempotency_keys (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users (id),
    operation text NOT NULL CHECK (operation IN ('PAYMENT_CREATE', 'PAYMENT_PROCESS', 'REFUND_CREATE')),
    idempotency_key varchar(128) NOT NULL,
    request_hash char(64) NOT NULL,
    response_status smallint CHECK (response_status BETWEEN 200 AND 499),
    response_body jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, operation, idempotency_key),
    CHECK ((response_status IS NULL) = (response_body IS NULL))
);

CREATE INDEX payments_merchant_created_idx ON payments (user_id, created_at DESC, id DESC);
CREATE INDEX payments_merchant_status_idx ON payments (user_id, status, created_at DESC);
CREATE INDEX payments_merchant_email_idx ON payments (user_id, customer_email);
CREATE INDEX refunds_payment_created_idx ON refunds (payment_id, created_at DESC);
CREATE INDEX transactions_payment_created_idx ON transactions (payment_id, created_at DESC);
CREATE UNIQUE INDEX transactions_payment_processing_idx ON transactions (payment_id)
    WHERE transaction_type = 'PAYMENT_PROCESSING';
CREATE INDEX payment_events_timeline_idx ON payment_events (payment_id, event_order);
