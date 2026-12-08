CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    theme_color TEXT NOT NULL DEFAULT 'blue' CHECK(theme_color IN ('blue', 'green', 'purple', 'orange')),
    font_size TEXT NOT NULL DEFAULT 'normal' CHECK(font_size IN ('small', 'normal', 'large')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- API kuralları:
-- - Alışkanlık silinmez, arşivlenir (archived_at doldurulur)
-- - Kullanıcı sadece kendi alışkanlıklarını görebilir ve değiştirebilir
-- - Her alışkanlığın habit_days tablosunda en az 1 günü olmalı
CREATE TABLE IF NOT EXISTS habits (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT NOT NULL DEFAULT 'star',
    type TEXT NOT NULL CHECK(type IN ('boolean', 'numeric')),
    target INTEGER CHECK(target > 0),
    start_date TEXT NOT NULL,
    end_date TEXT,
    is_favorite INTEGER NOT NULL DEFAULT 0 CHECK(is_favorite IN (0, 1)),
    archived_at TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK(end_date IS NULL OR end_date >= start_date),
    CHECK(
        (type = 'boolean' AND target IS NULL) OR
        (type = 'numeric' AND target IS NOT NULL)
    )
);

-- 0 = Pazar, 1 = Pazartesi ... 6 = Cumartesi
CREATE TABLE IF NOT EXISTS habit_days (
    habit_id INTEGER NOT NULL,
    weekday INTEGER NOT NULL CHECK(weekday BETWEEN 0 AND 6),

    PRIMARY KEY (habit_id, weekday),
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
);

-- Satır yoksa o gün yapılmamış demektir.
-- API kuralları:
-- - log_date bugünden (Türkiye saati) ileri olamaz
-- - Alışkanlık 'numeric' ise amount dolu, 'boolean' ise boş olmalı
CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY,
    habit_id INTEGER NOT NULL,
    log_date TEXT NOT NULL,
    amount INTEGER CHECK(amount > 0),

    UNIQUE (habit_id, log_date),
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY,
    habit_id INTEGER NOT NULL,
    note_date TEXT NOT NULL,
    content TEXT NOT NULL CHECK(length(content) > 0),

    UNIQUE (habit_id, note_date),
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,

    UNIQUE (user_id, name),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- API kuralı: alışkanlık ve etiket, giriş yapmış kullanıcıya ait olmalı
CREATE TABLE IF NOT EXISTS habit_tags (
    habit_id INTEGER NOT NULL,
    tag_id INTEGER NOT NULL,

    PRIMARY KEY (habit_id, tag_id),
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);
