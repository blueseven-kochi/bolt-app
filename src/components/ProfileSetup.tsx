import React, { useState } from "react";
import { useParent } from "./ParentContext";
import { Mail, User, Calendar, School } from "lucide-react";
import { calculateAgeGroup, getAgeGroupDisplay } from "../utils/ageCalculation";
import { supabase } from "../lib/supabase";

const SCHOOL_OPTIONS = [
  "清和幼稚園",
  "清和幼稚園みどりの丘",
  "清和かじか園",
  "清和まつば園",
  "清和なずな園",
  "清和さわらび園",
];

export const ProfileSetup: React.FC = () => {
  const { setParent } = useParent();
  const [childName, setChildName] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [schoolName, setSchoolName] = useState("清和幼稚園");
  const [error, setError] = useState("");
  const [calculatedAgeGroup, setCalculatedAgeGroup] = useState("");

  const handleBirthDateChange = (date: string) => {
    setBirthDate(date);
    if (date) {
      const birth = new Date(date);
      const display = getAgeGroupDisplay(birth);
      setCalculatedAgeGroup(display);
    } else {
      setCalculatedAgeGroup("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!childName.trim() || !email.trim() || !birthDate || !schoolName) {
      setError("すべての項目を入力してください");
      return;
    }

    const birth = new Date(birthDate);
    const ageGroup = calculateAgeGroup(birth);

    try {
      const parentId = `parent_${Date.now()}`;

      const { error: childError } = await supabase.from("children").insert([
        {
          parent_id: parentId,
          name: childName,
          birth_date: birthDate,
          age_group: ageGroup,
          school_name: schoolName,
        },
      ]);

      if (childError) throw childError;

      setParent({
        id: parentId,
        name: "",
        email,
        phone: "",
        firstChild: {
          name: childName,
          birthDate: birthDate,
          ageGroup: ageGroup,
          schoolName: schoolName,
        },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "登録に失敗しました"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            お子様情報入力
          </h1>
          <p className="text-gray-600 mt-2">パレット清和 課外教室管理</p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="inline w-4 h-4 mr-2" />
              お子様の名前 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="山田花子"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="inline w-4 h-4 mr-2" />
              保護者のメールアドレス <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="example@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="inline w-4 h-4 mr-2" />
              お子様の生年月日 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => handleBirthDateChange(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {calculatedAgeGroup && (
              <p className="mt-2 text-sm text-emerald-700 font-medium">
                学年: {calculatedAgeGroup}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <School className="inline w-4 h-4 mr-2" />
              通っている園 <span className="text-red-500">*</span>
            </label>
            <select
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {SCHOOL_OPTIONS.map((school) => (
                <option key={school} value={school}>
                  {school}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-lg transition"
          >
            始める
          </button>
        </form>

        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-900 font-medium mb-2">
            満3歳児について
          </p>
          <p className="text-xs text-amber-800">
            満3歳児は、3歳の誕生日を迎えたお子様です。学年は2歳児として自動判定されます。
          </p>
        </div>

        <div className="mt-4 p-4 bg-emerald-50 rounded-lg">
          <p className="text-sm text-emerald-800">
            お子様の生年月日から自動的に学年を判定します。課外教室登録を始めましょう。
          </p>
        </div>
      </div>
    </div>
  );
};
