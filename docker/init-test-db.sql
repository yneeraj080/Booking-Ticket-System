-- Runs once when the Postgres container is first created.
-- A separate database keeps test runs from wiping development data.
CREATE DATABASE ticketing_test;
