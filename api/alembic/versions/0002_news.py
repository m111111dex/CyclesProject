from __future__ import annotations

import sqlalchemy as sa
from alembic import op


revision = "0002_news"
down_revision = "0001_init"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "news_posts",
        sa.Column("id", sa.dialects.postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("teaser", sa.String(length=280), nullable=False, server_default=""),
        sa.Column("body", sa.Text(), nullable=False, server_default=""),
        sa.Column("cover_path", sa.String(length=512), nullable=True),
        sa.Column("is_published", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
    )
    op.create_index("idx_news_posts_is_published", "news_posts", ["is_published"], unique=False)

    op.execute(
        """
        INSERT INTO news_posts (id, title, teaser, body, cover_path, is_published, published_at)
        VALUES
        ('11111111-1111-1111-1111-111111111111',
         'Обновление процесса генерации',
         'Мы полностью изменили подход к генерации ваших работ!',
         'Мы выпустили обновление пайплайна: улучшили качество, ускорили очередь и добавили стабильные ретраи.\n\nЕсли у вас есть вопросы — напишите в поддержку.',
         NULL,
         true,
         now()),
        ('22222222-2222-2222-2222-222222222222',
         'Новые пакеты кредитов',
         'Добавили новые пакеты и сделали цены гибкими через админку.',
         'Теперь администратор может создавать пакеты и управлять ценой/кредитами без релиза приложения.',
         NULL,
         true,
         now())
        ON CONFLICT DO NOTHING
        """
    )


def downgrade() -> None:
    op.drop_index("idx_news_posts_is_published", table_name="news_posts")
    op.drop_table("news_posts")
