/*
  # parent_idカラムを追加

  1. Changes
    - childrenテーブルにparent_idカラムを追加
    - registrationsテーブルにparent_idカラムを追加
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'children' AND column_name = 'parent_id'
  ) THEN
    ALTER TABLE children ADD COLUMN parent_id text NOT NULL DEFAULT 'default';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'registrations' AND column_name = 'parent_id'
  ) THEN
    ALTER TABLE registrations ADD COLUMN parent_id text NOT NULL DEFAULT 'default';
  END IF;
END $$;
