
CREATE TABLE `password_recovery_grants` (
    `session_id` CHAR(36) NOT NULL,
    `supabase_id` CHAR(36) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `consumed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `password_recovery_grants_supabase_id_idx` (`supabase_id`),
    INDEX `password_recovery_grants_expires_at_idx` (`expires_at`),

    PRIMARY KEY (`session_id`)
) DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
