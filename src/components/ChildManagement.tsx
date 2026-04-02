import React, { useCallback, useEffect, useState } from "react";
import { useParent } from "./ParentContext";
import { supabase } from "../lib/supabase";
import { Plus, Trash2, Calendar, School } from "lucide-react";
import { calculateAgeGroup, getAgeGroupDisplay } from "../utils/ageCalculation";

interface Child {
  id: string;
  name: string;
  age_group: string;
  birth_date: string;
  school_name: string;
  parent_id: string;
}

const SCHOOL_OPTIONS = [
  "清和幼稚園",
  "清和幼稚園みどりの丘",
  "清和かじか園",
  "清和まつば園",
  "清和なずな園",
  "清和さわらび園",
];

interface ChildManagementProps {
  onNavigate: (page: string) => void;
}

export const ChildManagement: React.FC<ChildManagementProps> = ({
  onNavigate,
}) => {
  const { parent } = useParent();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newChildName, setNewChildName] = useState("");
  const [newChildBirthDate, setNewChildBirthDate] = useState("");
  const [newChildSchoolName, setNewChildSchoolName] = useState("清和幼稚園");
  const [newChildAgeGroup, setNewChildAgeGroup] = useState("3歳児");
  const [calculatedAgeGroup, setCalculatedAgeGroup] = useState("");
  const [error, setError] = useState("");
  const [hasAddedFirstChild, setHasAddedFirstChild] = useState(false);

  const fetchChildren = useCallback(async () => {
    if (!parent) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("children")
        .select("id, name, age_group, birth_date, school_name, parent_id")
        .eq("parent_id", parent.id);

      if (error) throw error;
      setChildren(data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    } finally {
      setLoading(false);
    }
  }, [parent]);

  useEffect(() => {
    if (parent) {
      fetchChildren();
    }
  }, [parent, fetchChildren]);

  useEffect(() => {
    const addFirstChild = async () => {
      if (parent?.firstChild && !hasAddedFirstChild && !loading) {
        const { data: existingChildren } = await supabase
          .from("children")
          .select("id")
          .eq("parent_id", parent.id)
          .limit(1);

        if (!existingChildren || existingChildren.length === 0) {
          try {
            const { error } = await supabase.from("children").insert([
              {
                parent_id: parent.id,
                name: parent.firstChild.name,
                birth_date: parent.firstChild.birthDate,
                age_group: parent.firstChild.ageGroup,
                school_name: parent.firstChild.schoolName,
              },
            ]);

            if (!error) {
              setHasAddedFirstChild(true);
              await fetchChildren();
            }
          } catch (err) {
            console.error("Failed to add first child:", err);
          }
        }
      }
    };

    addFirstChild();
  }, [parent, loading, hasAddedFirstChild, fetchChildren]);

  const handleBirthDateChange = (date: string) => {
    setNewChildBirthDate(date);
    if (date) {
      const birth = new Date(date);
      const ageGroup = calculateAgeGroup(birth);
      const display = getAgeGroupDisplay(birth);
      setNewChildAgeGroup(ageGroup);
      setCalculatedAgeGroup(display);
    } else {
      setCalculatedAgeGroup("");
    }
  };

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChildName.trim() || !newChildBirthDate || !newChildSchoolName) {
      setError("すべての項目を入力してください");
      return;
    }

    try {
      const { error } = await supabase.from("children").insert([
        {
          parent_id: parent!.id,
          name: newChildName,
          birth_date: newChildBirthDate,
          age_group: newChildAgeGroup,
          school_name: newChildSchoolName,
        },
      ]);

      if (error) throw error;

      setNewChildName("");
      setNewChildBirthDate("");
      setNewChildSchoolName("清和幼稚園");
      setNewChildAgeGroup("3歳児");
      setCalculatedAgeGroup("");
      setShowForm(false);
      await fetchChildren();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    }
  };

  const handleDeleteChild = async (childId: string) => {
    if (!confirm("このお子さんを削除しますか？")) return;

    try {
      const { error } = await supabase
        .from("children")
        .delete()
        .eq("id", childId);

      if (error) throw error;
      await fetchChildren();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    }
  };

  if (loading) {
    return <div className="text-center py-8">読み込み中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">お子さん管理</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          新規追加
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6">
          <form onSubmit={handleAddChild} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                お子さんの名前 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="太郎"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline w-4 h-4 mr-2" />
                生年月日 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={newChildBirthDate}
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
                value={newChildSchoolName}
                onChange={(e) => setNewChildSchoolName(e.target.value)}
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

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 rounded-lg transition"
              >
                追加
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setError("");
                }}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 rounded-lg transition"
              >
                キャンセル
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-4">
        {children.length === 0 ? (
          <div className="text-center py-8 text-gray-600">
            <p>お子さん情報が登録されていません</p>
            <p className="text-sm mt-2">上記の「新規追加」ボタンから登録してください</p>
          </div>
        ) : (
          children.map((child) => {
            const birthDate = new Date(child.birth_date);
            const displayAgeGroup = getAgeGroupDisplay(birthDate);
            const formattedBirthDate = birthDate.toLocaleDateString('ja-JP', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            });

            return (
              <div
                key={child.id}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {child.name}
                    </h3>
                    <div className="mt-2 space-y-1">
                      <p className="text-gray-600 text-sm flex items-center">
                        <School className="w-4 h-4 mr-2" />
                        {child.school_name}
                      </p>
                      <p className="text-gray-600 text-sm flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        {formattedBirthDate}
                      </p>
                      <p className="text-emerald-700 text-sm font-medium">
                        学年: {displayAgeGroup}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteChild(child.id)}
                    className="text-red-600 hover:text-red-700 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={() => onNavigate("registration")}
                  className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 rounded-lg transition"
                >
                  課外教室を登録
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
