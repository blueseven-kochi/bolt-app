/*
  # Add school_name to children table

  1. Changes
    - Add school_name column to children table (text type, NOT NULL)
    - This stores which school/facility the child attends

  NOTES:
    - school_name options: 清和幼稚園, 清和幼稚園みどりの丘, 清和かじか園, 清和まつば園, 清和なずな園, 清和さわらび園
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'children' AND column_name = 'school_name'
  ) THEN
    ALTER TABLE children ADD COLUMN school_name text NOT NULL DEFAULT '清和幼稚園';
    ALTER TABLE children ALTER COLUMN school_name DROP DEFAULT;
  END IF;
END $$;