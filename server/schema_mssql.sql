-- HabMate SQL Server (SSMS) Schema
-- Run this in SSMS after creating the `habmate` database.

IF OBJECT_ID('dbo.follows', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.follows (
    follower_id INT NOT NULL,
    following_id INT NOT NULL,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_follows PRIMARY KEY (follower_id, following_id),
    CONSTRAINT CK_follows_not_self CHECK (follower_id <> following_id)
  );
END;
GO

IF OBJECT_ID('dbo.habits', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.habits (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    title NVARCHAR(120) NOT NULL,
    category NVARCHAR(50) DEFAULT 'General',
    streak INT DEFAULT 0,
    completed_today BIT DEFAULT 0,
    last_completed_date DATE NULL,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID('dbo.users', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    username NVARCHAR(50) NOT NULL UNIQUE,
    email NVARCHAR(255) NOT NULL UNIQUE,
    password_hash NVARCHAR(MAX) NOT NULL,
    bio NVARCHAR(MAX) DEFAULT '',
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_habits_users')
  ALTER TABLE dbo.habits ADD CONSTRAINT FK_habits_users FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE CASCADE;
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_follows_follower')
  ALTER TABLE dbo.follows ADD CONSTRAINT FK_follows_follower FOREIGN KEY (follower_id) REFERENCES dbo.users(id) ON DELETE NO ACTION;
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_follows_following')
  ALTER TABLE dbo.follows ADD CONSTRAINT FK_follows_following FOREIGN KEY (following_id) REFERENCES dbo.users(id) ON DELETE NO ACTION;
GO

IF COL_LENGTH('dbo.users', 'xp') IS NULL
  ALTER TABLE dbo.users ADD xp INT NOT NULL CONSTRAINT DF_users_xp DEFAULT 0;
GO

IF OBJECT_ID('dbo.notifications', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.notifications (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL REFERENCES dbo.users(id) ON DELETE CASCADE,
    message NVARCHAR(255) NOT NULL,
    is_read BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID('dbo.meals', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.meals (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL REFERENCES dbo.users(id) ON DELETE CASCADE,
    slot NVARCHAR(30) NOT NULL,
    name NVARCHAR(160) NOT NULL,
    calories INT NOT NULL DEFAULT 0,
    protein INT NOT NULL DEFAULT 0,
    eaten BIT NOT NULL DEFAULT 0,
    meal_date DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID('dbo.water_logs', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.water_logs (
    user_id INT NOT NULL REFERENCES dbo.users(id) ON DELETE CASCADE,
    log_date DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    glasses INT NOT NULL DEFAULT 0,
    CONSTRAINT PK_water_logs PRIMARY KEY (user_id, log_date)
  );
END;
GO

IF OBJECT_ID('dbo.workouts', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.workouts (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL REFERENCES dbo.users(id) ON DELETE CASCADE,
    title NVARCHAR(160) NOT NULL,
    duration_mins INT NOT NULL DEFAULT 15,
    calories_burned INT NOT NULL DEFAULT 0,
    workout_date DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID('dbo.habit_logs', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.habit_logs (
    habit_id INT NOT NULL REFERENCES dbo.habits(id) ON DELETE CASCADE,
    user_id INT NOT NULL,
    completed_date DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    CONSTRAINT PK_habit_logs PRIMARY KEY (habit_id, completed_date)
  );
END;
GO

IF OBJECT_ID('dbo.sleep_settings', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.sleep_settings (
    user_id INT PRIMARY KEY REFERENCES dbo.users(id) ON DELETE CASCADE,
    wake_time NVARCHAR(10) NOT NULL DEFAULT '06:30',
    sleep_hours INT NOT NULL DEFAULT 8,
    updated_at DATETIME2 DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID('dbo.savings_logs', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.savings_logs (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL REFERENCES dbo.users(id) ON DELETE CASCADE,
    title NVARCHAR(160) NOT NULL,
    amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    log_date DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID('dbo.mood_logs', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.mood_logs (
    user_id INT NOT NULL REFERENCES dbo.users(id) ON DELETE CASCADE,
    log_date DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    mood NVARCHAR(20) NOT NULL,
    CONSTRAINT PK_mood_logs PRIMARY KEY (user_id, log_date)
  );
END;
GO

IF COL_LENGTH('dbo.habits', 'capsule_note') IS NULL
  ALTER TABLE dbo.habits ADD capsule_note NVARCHAR(255) NULL;
GO

IF COL_LENGTH('dbo.users', 'freezes') IS NULL
  ALTER TABLE dbo.users ADD freezes INT NOT NULL CONSTRAINT DF_users_freezes DEFAULT 1;
GO
