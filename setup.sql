-- ParkHub — Database Setup Script
-- Run this once in phpMyAdmin (or any MySQL client) to create the database,
-- tables, and all 50 parking spaces.

-- 1. Create and select the database
CREATE DATABASE IF NOT EXISTS parking24
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE parking24;


-- 2. Spaces table — one row per physical parking space
CREATE TABLE IF NOT EXISTS spaces (
  id     INT          NOT NULL AUTO_INCREMENT,
  label  VARCHAR(10)  NOT NULL,          -- e.g. "A-01"
  type   VARCHAR(20)  NOT NULL DEFAULT 'Standard', -- Standard | Disabled | EV
  status VARCHAR(20)  NOT NULL DEFAULT 'free',     -- free | occupied | reserved
  PRIMARY KEY (id)
);


-- 3. Reservations table — records every booking
CREATE TABLE IF NOT EXISTS reservations (
  id             INT           NOT NULL AUTO_INCREMENT,
  space_id       INT           NOT NULL,
  customer_name  VARCHAR(100)  NOT NULL,
  plate_number   VARCHAR(20)   NOT NULL,
  reserved_from  DATETIME      NOT NULL,
  reserved_until DATETIME      NOT NULL,
  duration_days  INT           NOT NULL DEFAULT 1,
  payment_method VARCHAR(20)   NOT NULL DEFAULT 'cash',  -- cash | paypal | direct
  transaction_id VARCHAR(100)  DEFAULT NULL,              -- PayPal order ID if paid online
  amount         DECIMAL(5,2)  NOT NULL DEFAULT 1.00,
  created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (space_id) REFERENCES spaces(id)
);

-- If you already ran setup.sql before, run these ALTER statements instead:
-- ALTER TABLE reservations ADD COLUMN duration_days  INT          NOT NULL DEFAULT 1    AFTER reserved_until;
-- ALTER TABLE reservations ADD COLUMN payment_method VARCHAR(20)  NOT NULL DEFAULT 'cash' AFTER duration_days;
-- ALTER TABLE reservations ADD COLUMN transaction_id VARCHAR(100) DEFAULT NULL           AFTER payment_method;
-- ALTER TABLE reservations ADD COLUMN amount         DECIMAL(5,2) NOT NULL DEFAULT 1.00 AFTER transaction_id;


-- 4. Activity log table — records entries, exits, and reservations
CREATE TABLE IF NOT EXISTS activity_log (
  id         INT         NOT NULL AUTO_INCREMENT,
  space_id   INT         NOT NULL,
  event_type VARCHAR(20) NOT NULL,  -- entry | exit | reserved
  plate_number VARCHAR(20)  DEFAULT NULL,
  note       VARCHAR(200) DEFAULT NULL,
  created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (space_id) REFERENCES spaces(id)
);


-- 5. Insert all 50 spaces
--    Spaces 5, 18, 36     → Disabled (marked D on the grid)
--    Spaces 10, 22, 40, 49 → EV charging (marked E on the grid)
--    Everything else       → Standard

INSERT INTO spaces (label, type, status) VALUES
  ('A-01', 'Standard', 'free'),
  ('A-02', 'Standard', 'free'),
  ('A-03', 'Standard', 'free'),
  ('A-04', 'Standard', 'free'),
  ('A-05', 'Disabled', 'free'),
  ('A-06', 'Standard', 'free'),
  ('A-07', 'Standard', 'free'),
  ('A-08', 'Standard', 'free'),
  ('A-09', 'Standard', 'free'),
  ('A-10', 'EV',       'free'),
  ('A-11', 'Standard', 'free'),
  ('A-12', 'Standard', 'free'),
  ('A-13', 'Standard', 'free'),
  ('A-14', 'Standard', 'free'),
  ('A-15', 'Standard', 'free'),
  ('A-16', 'Standard', 'free'),
  ('A-17', 'Standard', 'free'),
  ('A-18', 'Disabled', 'free'),
  ('A-19', 'Standard', 'free'),
  ('A-20', 'Standard', 'free'),
  ('A-21', 'Standard', 'free'),
  ('A-22', 'EV',       'free'),
  ('A-23', 'Standard', 'free'),
  ('A-24', 'Standard', 'free'),
  ('A-25', 'Standard', 'free'),
  ('A-26', 'Standard', 'free'),
  ('A-27', 'Standard', 'free'),
  ('A-28', 'Standard', 'free'),
  ('A-29', 'Standard', 'free'),
  ('A-30', 'Standard', 'free'),
  ('A-31', 'Standard', 'free'),
  ('A-32', 'Standard', 'free'),
  ('A-33', 'Standard', 'free'),
  ('A-34', 'Standard', 'free'),
  ('A-35', 'Standard', 'free'),
  ('A-36', 'Disabled', 'free'),
  ('A-37', 'Standard', 'free'),
  ('A-38', 'Standard', 'free'),
  ('A-39', 'Standard', 'free'),
  ('A-40', 'EV',       'free'),
  ('A-41', 'Standard', 'free'),
  ('A-42', 'Standard', 'free'),
  ('A-43', 'Standard', 'free'),
  ('A-44', 'Standard', 'free'),
  ('A-45', 'Standard', 'free'),
  ('A-46', 'Standard', 'free'),
  ('A-47', 'Standard', 'free'),
  ('A-48', 'Standard', 'free'),
  ('A-49', 'EV',       'free'),
  ('A-50', 'Standard', 'free');
