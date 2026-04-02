import React, { useState } from "react";
import { useParent } from "./ParentContext";
import { LogOut, BookOpen, ClipboardList, User } from "lucide-react";

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { parent, clearParent } = useParent();
  const [showProfile, setShowProfile] = useState(false);

  const handleSignOut = () => {
    if (confirm("リセットしますか？")) {
      clearParent();
    }
  };

  const menuItems = [
    {
      id: "registration",
      title: "課外教室登録",
      description: "課外教室に登録します",
      icon: BookOpen,
      color: "bg-teal-100 text-teal-600",
    },
    {
      id: "myregistrations",
      title: "登録状況確認",
      description: "登録済みの課外教室を確認します",
      icon: ClipboardList,
      color: "bg-cyan-100 text-cyan-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100">
      <header className="bg-white shadow-md sticky top-0">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              パレット清和
            </h1>
            <p className="text-sm text-gray-600">課外教室管理システム</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
            >
              <User className="w-5 h-5" />
              <span className="text-sm">{parent?.email}</span>
            </button>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg transition text-sm"
            >
              <LogOut className="w-4 h-4" />
              リセット
            </button>
          </div>
        </div>

        {showProfile && (
          <div className="bg-gray-50 border-t px-4 py-4">
            <div className="max-w-6xl mx-auto text-sm text-gray-700">
              <p>
                <span className="font-medium">メール:</span> {parent?.email}
              </p>
              {parent?.firstChild && (
                <p>
                  <span className="font-medium">お子様:</span> {parent.firstChild.name}
                </p>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            こんにちは
          </h2>
          <p className="text-gray-600">
            以下から、お子さんの情報管理や課外教室の登録ができます
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-6 text-left group"
              >
                <div
                  className={`${item.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-12 bg-emerald-50 border border-emerald-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-emerald-900 mb-3">
            利用ガイド
          </h3>
          <ol className="text-emerald-800 space-y-2 text-sm">
            <li className="flex gap-3">
              <span className="font-semibold flex-shrink-0">1.</span>
              <span>「課外教室登録」でお子さんに合った教室を選択します</span>
            </li>
            <li className="flex gap-3">
              <span className="font-semibold flex-shrink-0">2.</span>
              <span>
                「登録状況確認」で申請状況を確認できます（承認にはお時間をいただきます）
              </span>
            </li>
          </ol>
        </div>
      </main>
    </div>
  );
};
