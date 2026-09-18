-- A browser has ONE push endpoint for the whole site, so `endpoint unique`
-- meant following a second card silently moved the subscription off the first.
-- Make the pair (card, endpoint) unique instead. Safe to re-run.

alter table push_subscriptions
  drop constraint if exists push_subscriptions_endpoint_key;

create unique index if not exists push_subscriptions_card_endpoint_idx
  on push_subscriptions (card_id, endpoint);

-- Pruning and endpoint rotation look rows up by endpoint alone.
create index if not exists push_subscriptions_endpoint_idx
  on push_subscriptions (endpoint);
