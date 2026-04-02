/*
  # Add constraint fields to extracurricular_classes table

  1. Changes
    - Add `is_pool` column to mark pool classes
    - Add `is_set_class` column to mark classes that must be taken as a set
    - Add `set_pair_class_id` column to link paired classes
    - Add `frequency_options` column to store available frequency options (e.g., ["週1", "週2"])
    - Add `is_frequency_selectable` column to mark classes with frequency options

  2. Notes
    - is_pool: Used for Rule 4 (pool constraint check)
    - is_set_class/set_pair_class_id: Used for Rule 5 (set class check)
    - frequency_options/is_frequency_selectable: Used for Rule 6 (frequency selection check)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'extracurricular_classes' AND column_name = 'is_pool'
  ) THEN
    ALTER TABLE extracurricular_classes ADD COLUMN is_pool boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'extracurricular_classes' AND column_name = 'is_set_class'
  ) THEN
    ALTER TABLE extracurricular_classes ADD COLUMN is_set_class boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'extracurricular_classes' AND column_name = 'set_pair_class_id'
  ) THEN
    ALTER TABLE extracurricular_classes ADD COLUMN set_pair_class_id uuid REFERENCES extracurricular_classes(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'extracurricular_classes' AND column_name = 'frequency_options'
  ) THEN
    ALTER TABLE extracurricular_classes ADD COLUMN frequency_options text[] DEFAULT ARRAY[]::text[];
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'extracurricular_classes' AND column_name = 'is_frequency_selectable'
  ) THEN
    ALTER TABLE extracurricular_classes ADD COLUMN is_frequency_selectable boolean DEFAULT false;
  END IF;
END $$;
