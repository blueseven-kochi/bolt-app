/*
  # Add frequency choice to registrations table

  1. Changes
    - Add `frequency_choice` column to store selected frequency (e.g., "週1", "週2")

  2. Notes
    - Used for Rule 6 (frequency selection check)
    - Stores the user's frequency choice for classes with frequency options
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'registrations' AND column_name = 'frequency_choice'
  ) THEN
    ALTER TABLE registrations ADD COLUMN frequency_choice text;
  END IF;
END $$;
