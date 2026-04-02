/*
  # RLS無効化 - 認証なしのアクセスを許可

  1. Changes
    - 認証システムを廃止し、保護者情報をlocalStorageで管理
    - Supabaseのテーブルは認証なしでアクセス可能に変更
    - RLSを無効化して全テーブルに自由にアクセス可能にする
*/

ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE children DISABLE ROW LEVEL SECURITY;
ALTER TABLE extracurricular_classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE registrations DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can view own children" ON children;
DROP POLICY IF EXISTS "Users can create own children" ON children;
DROP POLICY IF EXISTS "Users can update own children" ON children;
DROP POLICY IF EXISTS "Everyone can view extracurricular classes" ON extracurricular_classes;
DROP POLICY IF EXISTS "Users can view own registrations" ON registrations;
DROP POLICY IF EXISTS "Users can create own registrations" ON registrations;
DROP POLICY IF EXISTS "Users can update own registrations" ON registrations;
DROP POLICY IF EXISTS "Users can delete own registrations" ON registrations;
