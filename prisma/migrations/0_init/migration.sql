-- CreateTable
CREATE TABLE `users` (
    `id` CHAR(36) NOT NULL,
    `supabase_id` CHAR(36) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `role` ENUM('ADMIN', 'EMPLOYEE') NOT NULL DEFAULT 'EMPLOYEE',
    `active` BOOLEAN NOT NULL DEFAULT true,
    `last_login_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_supabase_id_key`(`supabase_id`),
    UNIQUE INDEX `users_email_key`(`email`),
    INDEX `users_role_active_idx`(`role`, `active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` CHAR(36) NOT NULL,
    `actor_id` CHAR(36) NULL,
    `action` VARCHAR(100) NOT NULL,
    `entity_type` VARCHAR(100) NOT NULL,
    `entity_id` VARCHAR(100) NULL,
    `redacted_changes` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `audit_logs_actor_id_created_at_idx`(`actor_id`, `created_at`),
    INDEX `audit_logs_entity_type_entity_id_idx`(`entity_type`, `entity_id`),
    INDEX `audit_logs_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `categories` (
    `id` CHAR(36) NOT NULL,
    `parent_id` CHAR(36) NULL,
    `name` VARCHAR(150) NOT NULL,
    `slug` VARCHAR(180) NOT NULL,
    `description` TEXT NULL,
    `image_key` VARCHAR(500) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `categories_slug_key`(`slug`),
    INDEX `categories_parent_id_active_sort_order_idx`(`parent_id`, `active`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `products` (
    `id` CHAR(36) NOT NULL,
    `category_id` CHAR(36) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `slug` VARCHAR(220) NOT NULL,
    `brand` VARCHAR(150) NULL,
    `description` TEXT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `featured` BOOLEAN NOT NULL DEFAULT false,
    `restricted` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `products_slug_key`(`slug`),
    INDEX `products_category_id_active_idx`(`category_id`, `active`),
    INDEX `products_active_featured_idx`(`active`, `featured`),
    INDEX `products_active_created_at_idx`(`active`, `created_at`),
    INDEX `products_name_idx`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `product_variants` (
    `id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `sku` VARCHAR(100) NOT NULL,
    `label` VARCHAR(150) NOT NULL,
    `price` DECIMAL(12, 2) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `product_variants_sku_key`(`sku`),
    INDEX `product_variants_product_id_active_idx`(`product_id`, `active`),
    INDEX `product_variants_active_price_idx`(`active`, `price`),
    UNIQUE INDEX `product_variants_product_id_id_key`(`product_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `product_images` (
    `id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `variant_id` CHAR(36) NULL,
    `storage_key` VARCHAR(500) NOT NULL,
    `alt` VARCHAR(255) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_main` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `product_images_storage_key_key`(`storage_key`),
    INDEX `product_images_product_id_sort_order_idx`(`product_id`, `sort_order`),
    INDEX `product_images_variant_id_sort_order_idx`(`variant_id`, `sort_order`),
    INDEX `product_images_product_id_is_main_idx`(`product_id`, `is_main`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `store_settings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `name` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `logo_key` VARCHAR(500) NULL,
    `favicon_key` VARCHAR(500) NULL,
    `theme_tokens` JSON NULL,
    `whatsapp` VARCHAR(20) NULL,
    `address` JSON NULL,
    `socials` JSON NULL,
    `timezone` VARCHAR(100) NOT NULL DEFAULT 'America/Sao_Paulo',
    `paused` BOOLEAN NOT NULL DEFAULT false,
    `pause_reason` VARCHAR(255) NULL,
    `reservation_minutes` INTEGER NOT NULL DEFAULT 30,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `store_hours` (
    `id` CHAR(36) NOT NULL,
    `weekday` INTEGER NOT NULL,
    `start_time` CHAR(5) NOT NULL,
    `end_time` CHAR(5) NOT NULL,
    `overnight` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `store_hours_weekday_idx`(`weekday`),
    UNIQUE INDEX `store_hours_weekday_start_time_end_time_key`(`weekday`, `start_time`, `end_time`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `special_hours` (
    `id` CHAR(36) NOT NULL,
    `local_date` DATE NOT NULL,
    `closed` BOOLEAN NOT NULL DEFAULT false,
    `start_time` CHAR(5) NULL,
    `end_time` CHAR(5) NULL,
    `overnight` BOOLEAN NOT NULL DEFAULT false,
    `reason` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `special_hours_local_date_key`(`local_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `banners` (
    `id` CHAR(36) NOT NULL,
    `desktop_key` VARCHAR(500) NOT NULL,
    `mobile_key` VARCHAR(500) NULL,
    `alt` VARCHAR(255) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `banners_active_sort_order_idx`(`active`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `delivery_regions` (
    `id` CHAR(36) NOT NULL,
    `city` VARCHAR(150) NOT NULL,
    `state` CHAR(2) NOT NULL,
    `neighborhood` VARCHAR(150) NOT NULL,
    `normalized_neighborhood` VARCHAR(150) NOT NULL,
    `fee` DECIMAL(12, 2) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `delivery_regions_active_city_state_idx`(`active`, `city`, `state`),
    UNIQUE INDEX `delivery_regions_city_state_normalized_neighborhood_key`(`city`, `state`, `normalized_neighborhood`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `payment_methods` (
    `id` CHAR(36) NOT NULL,
    `code` ENUM('PIX', 'CREDIT_CARD', 'DEBIT_CARD', 'CASH') NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `payment_methods_code_key`(`code`),
    INDEX `payment_methods_active_sort_order_idx`(`active`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `orders` (
    `id` CHAR(36) NOT NULL,
    `protocol` VARCHAR(50) NOT NULL,
    `token_hash` CHAR(64) NOT NULL,
    `channel` ENUM('STOREFRONT', 'WHATSAPP', 'IN_STORE') NOT NULL DEFAULT 'STOREFRONT',
    `status` ENUM('PENDING', 'CONFIRMED', 'PREPARING', 'DISPATCHED', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED', 'EXPIRED') NOT NULL DEFAULT 'PENDING',
    `fulfillment` ENUM('DELIVERY', 'PICKUP') NOT NULL,
    `customer_name` VARCHAR(150) NULL,
    `region_id` CHAR(36) NULL,
    `address_snapshot` JSON NULL,
    `subtotal` DECIMAL(12, 2) NOT NULL,
    `delivery_fee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `total` DECIMAL(12, 2) NOT NULL,
    `payment_method` ENUM('PIX', 'CREDIT_CARD', 'DEBIT_CARD', 'CASH') NOT NULL,
    `change_for` DECIMAL(12, 2) NULL,
    `notes` TEXT NULL,
    `expires_at` DATETIME(3) NULL,
    `confirmed_at` DATETIME(3) NULL,
    `version` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `orders_protocol_key`(`protocol`),
    UNIQUE INDEX `orders_token_hash_key`(`token_hash`),
    INDEX `orders_status_created_at_idx`(`status`, `created_at`),
    INDEX `orders_channel_created_at_idx`(`channel`, `created_at`),
    INDEX `orders_fulfillment_status_idx`(`fulfillment`, `status`),
    INDEX `orders_status_expires_at_idx`(`status`, `expires_at`),
    INDEX `orders_region_id_idx`(`region_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `order_items` (
    `id` CHAR(36) NOT NULL,
    `order_id` CHAR(36) NOT NULL,
    `variant_id` CHAR(36) NOT NULL,
    `sku_snapshot` VARCHAR(100) NOT NULL,
    `name_snapshot` VARCHAR(200) NOT NULL,
    `variant_snapshot` VARCHAR(150) NOT NULL,
    `unit_price` DECIMAL(12, 2) NOT NULL,
    `quantity` INTEGER NOT NULL,
    `line_total` DECIMAL(12, 2) NOT NULL,

    INDEX `order_items_order_id_idx`(`order_id`),
    INDEX `order_items_variant_id_idx`(`variant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `order_status_history` (
    `id` CHAR(36) NOT NULL,
    `order_id` CHAR(36) NOT NULL,
    `actor_id` CHAR(36) NULL,
    `previous_status` ENUM('PENDING', 'CONFIRMED', 'PREPARING', 'DISPATCHED', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED', 'EXPIRED') NULL,
    `next_status` ENUM('PENDING', 'CONFIRMED', 'PREPARING', 'DISPATCHED', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED', 'EXPIRED') NOT NULL,
    `reason` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `order_status_history_order_id_created_at_idx`(`order_id`, `created_at`),
    INDEX `order_status_history_actor_id_created_at_idx`(`actor_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `idempotency_keys` (
    `key_hash` CHAR(64) NOT NULL,
    `request_hash` CHAR(64) NOT NULL,
    `order_id` CHAR(36) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `idempotency_keys_order_id_idx`(`order_id`),
    INDEX `idempotency_keys_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`key_hash`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inventory` (
    `variant_id` CHAR(36) NOT NULL,
    `on_hand` INTEGER NOT NULL DEFAULT 0,
    `low_stock_threshold` INTEGER NOT NULL DEFAULT 5,
    `version` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`variant_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inventory_movements` (
    `id` CHAR(36) NOT NULL,
    `variant_id` CHAR(36) NOT NULL,
    `order_id` CHAR(36) NULL,
    `actor_id` CHAR(36) NULL,
    `delta` INTEGER NOT NULL,
    `reason` ENUM('INITIAL_STOCK', 'PURCHASE', 'SALE', 'SALE_REVERSAL', 'MANUAL_INCREASE', 'MANUAL_DECREASE', 'LOSS', 'DAMAGE', 'CORRECTION') NOT NULL,
    `notes` VARCHAR(500) NULL,
    `operation_key` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `inventory_movements_operation_key_key`(`operation_key`),
    INDEX `inventory_movements_variant_id_created_at_idx`(`variant_id`, `created_at`),
    INDEX `inventory_movements_order_id_idx`(`order_id`),
    INDEX `inventory_movements_actor_id_created_at_idx`(`actor_id`, `created_at`),
    INDEX `inventory_movements_reason_created_at_idx`(`reason`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_reservations` (
    `id` CHAR(36) NOT NULL,
    `order_id` CHAR(36) NOT NULL,
    `variant_id` CHAR(36) NOT NULL,
    `quantity` INTEGER NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `state` ENUM('ACTIVE', 'CONSUMED', 'RELEASED', 'EXPIRED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `stock_reservations_variant_id_state_expires_at_idx`(`variant_id`, `state`, `expires_at`),
    INDEX `stock_reservations_state_expires_at_idx`(`state`, `expires_at`),
    UNIQUE INDEX `stock_reservations_order_id_variant_id_key`(`order_id`, `variant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `promotions` (
    `id` CHAR(36) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `starts_at` DATETIME(3) NOT NULL,
    `ends_at` DATETIME(3) NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `promotions_active_starts_at_ends_at_idx`(`active`, `starts_at`, `ends_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `promotion_items` (
    `promotion_id` CHAR(36) NOT NULL,
    `variant_id` CHAR(36) NOT NULL,
    `promotional_price` DECIMAL(12, 2) NOT NULL,

    INDEX `promotion_items_variant_id_idx`(`variant_id`),
    PRIMARY KEY (`promotion_id`, `variant_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notifications` (
    `id` CHAR(36) NOT NULL,
    `event_key` VARCHAR(191) NOT NULL,
    `type` ENUM('NEW_ORDER', 'ORDER_STATUS_UPDATED', 'ORDER_CANCELLED', 'ORDER_EXPIRED', 'RESERVATION_EXPIRING', 'RESERVATION_EXPIRED', 'LOW_STOCK', 'OUT_OF_STOCK', 'SYSTEM_ALERT') NOT NULL,
    `reference_id` VARCHAR(100) NULL,
    `title` VARCHAR(200) NOT NULL,
    `message` VARCHAR(500) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `notifications_event_key_key`(`event_key`),
    INDEX `notifications_type_created_at_idx`(`type`, `created_at`),
    INDEX `notifications_created_at_idx`(`created_at`),
    INDEX `notifications_reference_id_idx`(`reference_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notification_reads` (
    `notification_id` CHAR(36) NOT NULL,
    `user_id` CHAR(36) NOT NULL,
    `read_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `notification_reads_user_id_read_at_idx`(`user_id`, `read_at`),
    PRIMARY KEY (`notification_id`, `user_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `outbox_events` (
    `id` CHAR(36) NOT NULL,
    `type` VARCHAR(100) NOT NULL,
    `aggregate_id` VARCHAR(100) NOT NULL,
    `safe_payload` JSON NOT NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `available_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `lease_until` DATETIME(3) NULL,
    `lease_token` CHAR(36) NULL,
    `published_at` DATETIME(3) NULL,
    `failed_at` DATETIME(3) NULL,
    `last_error` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `outbox_events_published_at_available_at_idx`(`published_at`, `available_at`),
    INDEX `outbox_events_failed_at_published_at_available_at_idx`(`failed_at`, `published_at`, `available_at`),
    INDEX `outbox_events_lease_until_idx`(`lease_until`),
    INDEX `outbox_events_type_created_at_idx`(`type`, `created_at`),
    INDEX `outbox_events_aggregate_id_idx`(`aggregate_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `categories` ADD CONSTRAINT `categories_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `products` ADD CONSTRAINT `products_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_variants` ADD CONSTRAINT `product_variants_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_images` ADD CONSTRAINT `product_images_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_images` ADD CONSTRAINT `product_images_product_id_variant_id_fkey` FOREIGN KEY (`product_id`, `variant_id`) REFERENCES `product_variants`(`product_id`, `id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_region_id_fkey` FOREIGN KEY (`region_id`) REFERENCES `delivery_regions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_status_history` ADD CONSTRAINT `order_status_history_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_status_history` ADD CONSTRAINT `order_status_history_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `idempotency_keys` ADD CONSTRAINT `idempotency_keys_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory` ADD CONSTRAINT `inventory_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_movements` ADD CONSTRAINT `inventory_movements_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `inventory`(`variant_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_movements` ADD CONSTRAINT `inventory_movements_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_movements` ADD CONSTRAINT `inventory_movements_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_reservations` ADD CONSTRAINT `stock_reservations_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_reservations` ADD CONSTRAINT `stock_reservations_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `inventory`(`variant_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotion_items` ADD CONSTRAINT `promotion_items_promotion_id_fkey` FOREIGN KEY (`promotion_id`) REFERENCES `promotions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotion_items` ADD CONSTRAINT `promotion_items_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notification_reads` ADD CONSTRAINT `notification_reads_notification_id_fkey` FOREIGN KEY (`notification_id`) REFERENCES `notifications`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notification_reads` ADD CONSTRAINT `notification_reads_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;


-- ==========================================
-- CUSTOM CHECK CONSTRAINTS
-- ==========================================

-- Store settings
ALTER TABLE `store_settings`
    ADD CONSTRAINT `chk_store_settings_singleton`
    CHECK (`id` = 1),
    ADD CONSTRAINT `chk_store_settings_reservation_minutes`
    CHECK (`reservation_minutes` > 0);

-- Store hours
ALTER TABLE `store_hours`
    ADD CONSTRAINT `chk_store_hours_weekday`
    CHECK (`weekday` BETWEEN 0 AND 6);

-- Product variants
ALTER TABLE `product_variants`
    ADD CONSTRAINT `chk_product_variants_price`
    CHECK (`price` >= 0);

-- Inventory
ALTER TABLE `inventory`
    ADD CONSTRAINT `chk_inventory_on_hand`
    CHECK (`on_hand` >= 0),
    ADD CONSTRAINT `chk_inventory_low_stock_threshold`
    CHECK (`low_stock_threshold` >= 0);

-- Inventory movements
ALTER TABLE `inventory_movements`
    ADD CONSTRAINT `chk_inventory_movements_delta`
    CHECK (`delta` <> 0);

-- Stock reservations
ALTER TABLE `stock_reservations`
    ADD CONSTRAINT `chk_stock_reservations_quantity`
    CHECK (`quantity` > 0);

-- Order items
ALTER TABLE `order_items`
    ADD CONSTRAINT `chk_order_items_quantity`
    CHECK (`quantity` > 0),
    ADD CONSTRAINT `chk_order_items_prices`
    CHECK (`unit_price` >= 0 AND `line_total` >= 0),
    ADD CONSTRAINT `chk_order_items_line_total`
    CHECK (`line_total` = `unit_price` * `quantity`);

-- Orders
ALTER TABLE `orders`
    ADD CONSTRAINT `chk_orders_amounts`
    CHECK (
        `subtotal` >= 0
        AND `delivery_fee` >= 0
        AND `total` >= 0
        AND (`change_for` IS NULL OR `change_for` >= 0)
    ),
    ADD CONSTRAINT `chk_orders_total`
    CHECK (`total` = `subtotal` + `delivery_fee`),
    ADD CONSTRAINT `chk_orders_pickup_fee`
    CHECK (`fulfillment` <> 'PICKUP' OR `delivery_fee` = 0);

-- Delivery regions
ALTER TABLE `delivery_regions`
    ADD CONSTRAINT `chk_delivery_regions_fee`
    CHECK (`fee` >= 0);

-- Promotions
ALTER TABLE `promotions`
    ADD CONSTRAINT `chk_promotions_period`
    CHECK (`ends_at` IS NULL OR `ends_at` > `starts_at`);

-- Promotion items
ALTER TABLE `promotion_items`
    ADD CONSTRAINT `chk_promotion_items_price`
    CHECK (`promotional_price` >= 0);

-- Outbox events
ALTER TABLE `outbox_events`
    ADD CONSTRAINT `chk_outbox_events_attempts`
    CHECK (`attempts` >= 0);
