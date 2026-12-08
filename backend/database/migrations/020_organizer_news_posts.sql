-- 020_organizer_news_posts.sql
-- Organizer News & Announcements System (Bảng tin tức và thông báo từ Ban tổ chức)

CREATE TABLE IF NOT EXISTS news_posts (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    summary TEXT,
    content TEXT NOT NULL,
    category VARCHAR(50) DEFAULT 'ANNOUNCEMENT' NOT NULL, -- 'ANNOUNCEMENT', 'SCHEDULE', 'PROMO', 'GUIDE', 'GENERAL'
    cover_image TEXT,
    event_id BIGINT REFERENCES events(id) ON DELETE SET NULL,
    author_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    author_name VARCHAR(150),
    views_count INTEGER DEFAULT 0,
    is_pinned BOOLEAN DEFAULT false,
    blocks JSONB DEFAULT '[]'::jsonb,
    pdf_attachments JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_news_posts_created_at ON news_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_posts_category ON news_posts(category);
CREATE INDEX IF NOT EXISTS idx_news_posts_event_id ON news_posts(event_id);
CREATE INDEX IF NOT EXISTS idx_news_posts_author_id ON news_posts(author_id);
CREATE INDEX IF NOT EXISTS idx_news_posts_is_pinned ON news_posts(is_pinned);

ALTER TABLE news_posts ADD COLUMN IF NOT EXISTS blocks JSONB DEFAULT '[]'::jsonb;
ALTER TABLE news_posts ADD COLUMN IF NOT EXISTS pdf_attachments JSONB DEFAULT '[]'::jsonb;

