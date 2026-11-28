CREATE DATABASE IF NOT EXISTS flexgames
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE flexgames;

CREATE TABLE IF NOT EXISTS game_orders (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    game_slug VARCHAR(32) NOT NULL,
    player_id VARCHAR(60) NOT NULL,
    server_id VARCHAR(30) NULL,
    amount INT UNSIGNED NOT NULL,
    payment_method ENUM('QRIS', 'GoPay') NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_game_orders_created_at (created_at),
    INDEX idx_game_orders_status (status)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
