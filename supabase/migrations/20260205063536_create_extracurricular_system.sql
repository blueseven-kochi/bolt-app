/*
  # 課外教室登録システムの構築

  1. New Tables
    - `users` - 保護者情報
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `name` (text)
      - `phone` (text)
      - `created_at` (timestamp)
    
    - `children` - 児童情報
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `name` (text)
      - `age_group` (text) - "年少", "年中①", "年中②", "年長" など
      - `created_at` (timestamp)
    
    - `extracurricular_classes` - 課外教室
      - `id` (uuid, primary key)
      - `name` (text)
      - `instructor` (text)
      - `day_of_week` (text) - "月", "火", "水", "木", "金"
      - `start_time` (time)
      - `end_time` (time)
      - `location` (text) - "清和幼稚園", "南万々テナント", "みどりの丘"
      - `age_groups` (text[]) - 対象年齢グループ
      - `capacity` (integer) - 定員
      - `created_at` (timestamp)
    
    - `registrations` - 登録情報
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `child_id` (uuid, foreign key)
      - `class_id` (uuid, foreign key)
      - `status` (text) - "pending", "approved", "cancelled"
      - `registered_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
*/

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  phone text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  age_group text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS extracurricular_classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  instructor text,
  day_of_week text NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  location text NOT NULL,
  age_groups text[] NOT NULL,
  capacity integer DEFAULT 20,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES extracurricular_classes(id) ON DELETE CASCADE,
  status text DEFAULT 'pending',
  registered_at timestamptz DEFAULT now(),
  UNIQUE(child_id, class_id)
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE extracurricular_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own children"
  ON children FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create own children"
  ON children FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own children"
  ON children FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Everyone can view extracurricular classes"
  ON extracurricular_classes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can view own registrations"
  ON registrations FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create own registrations"
  ON registrations FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own registrations"
  ON registrations FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own registrations"
  ON registrations FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());
