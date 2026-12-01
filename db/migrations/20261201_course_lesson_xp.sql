ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS last_position_seconds integer;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS lesson_watched_seconds integer[] NOT NULL DEFAULT '{}';
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS completed_parts integer[] NOT NULL DEFAULT '{}';
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS xp_awarded integer NOT NULL DEFAULT 0;

UPDATE enrollments e
SET lesson_watched_seconds = (
  SELECT array_agg(
    LEAST(
      floor((parts.idx + 1) * c.video_duration_seconds::numeric / counts.part_count)::int
        - floor(parts.idx * c.video_duration_seconds::numeric / counts.part_count)::int,
      GREATEST(0, e.watched_seconds - floor(parts.idx * c.video_duration_seconds::numeric / counts.part_count)::int)
    ) ORDER BY parts.idx
  )
  FROM generate_series(0, LEAST(GREATEST(c.lessons_count, 1), 100) - 1) AS parts(idx)
  CROSS JOIN LATERAL (SELECT LEAST(GREATEST(c.lessons_count, 1), 100) AS part_count) AS counts
)
FROM courses c
WHERE e.course_id = c.id
  AND e.watched_seconds > 0
  AND c.video_duration_seconds IS NOT NULL
  AND cardinality(e.lesson_watched_seconds) = 0;