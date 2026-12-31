-- No purchase, commission or conversion is recorded for a fixture.
CREATE TABLE simulated_confirmation (
    provider_id uuid NOT NULL,
    referral_id uuid NOT NULL,
    UNIQUE (provider_id, referral_id),
    event_id uuid NOT NULL,
    occurred_at timestamptz NOT NULL,
    received_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (provider_id, event_id),
    FOREIGN KEY (provider_id, referral_id) REFERENCES referral (provider_id, id)
);
