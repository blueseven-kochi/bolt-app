/*
  # Fix children table schema

  1. Changes
    - Remove user_id foreign key constraint from children table
    - Drop user_id column from children table
    - Update parent_id column to be NOT NULL (remove default)
    - Same changes for registrations table

  NOTES:
    - The application uses parent_id (text) as the parent identifier
    - user_id was using uuid format and is no longer needed
    - This ensures consistency with ChildManagement component which uses parent_id
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'children' AND constraint_name = 'children_user_id_fkey'
  ) THEN
    ALTER TABLE children DROP CONSTRAINT children_user_id_fkey;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'children' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE children DROP COLUMN user_id;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'children' AND column_name = 'parent_id'
  ) THEN
    ALTER TABLE children ALTER COLUMN parent_id DROP DEFAULT;
    ALTER TABLE children ALTER COLUMN parent_id SET NOT NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'registrations' AND constraint_name = 'registrations_user_id_fkey'
  ) THEN
    ALTER TABLE registrations DROP CONSTRAINT registrations_user_id_fkey;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'registrations' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE registrations DROP COLUMN user_id;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'registrations' AND column_name = 'parent_id'
  ) THEN
    ALTER TABLE registrations ALTER COLUMN parent_id DROP DEFAULT;
    ALTER TABLE registrations ALTER COLUMN parent_id SET NOT NULL;
  END IF;
END $$;
