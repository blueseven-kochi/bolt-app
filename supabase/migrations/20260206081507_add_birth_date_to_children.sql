/*
  # Add birth date to children table

  1. Changes
    - Add birth_date column to children table (date type, NOT NULL)
    - This allows automatic grade calculation based on Japanese school year (April 2 - April 1)

  NOTES:
    - birth_date is used to calculate age_group automatically
    - Japanese school year starts April 2 and ends April 1 of the following year
    -満3歳児 (man-3-sai) are children who have turned 3 but are still in the 2-year-old class
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'children' AND column_name = 'birth_date'
  ) THEN
    ALTER TABLE children ADD COLUMN birth_date date NOT NULL DEFAULT '2020-01-01';
    ALTER TABLE children ALTER COLUMN birth_date DROP DEFAULT;
  END IF;
END $$;