import React, { useCallback, useEffect, useState } from "react";
import { useParent } from "./ParentContext";
import { supabase } from "../lib/supabase";
import { MapPin, User, Calendar } from "lucide-react";

interface RegistrationDetail {
  id: string;
  child_name: string;
  child_id: string;
  class_name: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  location: string;
  status: string;
}

interface MyRegistrationsProps {
  onNavigate: (page: string) => void;
}

/** Supabase may infer FK joins as object or single-element array */
type NestedOrArray<T> = T | T[];

function pickJoined<T>(v: NestedOrArray<T>): T {
  return Array.isArray(v) ? v[0] : v;
}

const DAYS = ["月", "火", "水", "木", "金", "土"];
const TIME_SLOTS = [
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30", "18:00"
];

const CHILD_COLORS = [
  "bg-blue-100 border-blue-300 text-blue-900",
  "bg-pink-100 border-pink-300 text-pink-900",
  "bg-green-100 border-green-300 text-green-900",
  "bg-purple-100 border-purple-300 text-purple-900",
  "bg-orange-100 border-orange-300 text-orange-900",
  "bg-teal-100 border-teal-300 text-teal-900",
];

export const MyRegistrations: React.FC<MyRegistrationsProps> = ({
  onNavigate,
}) => {
  const { parent } = useParent();
  const [registrations, setRegistrations] = useState<RegistrationDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error: queryError } = await supabase
        .from("registrations")
        .select(
          `
          id,
          status,
          child_id,
          class_id,
          children:child_id(name),
          extracurricular_classes:class_id(
            name,
            day_of_week,
            start_time,
            end_time,
            location
          )
        `
        )
        .eq("parent_id", parent!.id);

      if (queryError) throw queryError;

      if (data) {
        const formatted: RegistrationDetail[] = data.map((reg) => {
          const child = pickJoined(
            reg.children as NestedOrArray<{ name: string }>
          );
          const cls = pickJoined(
            reg.extracurricular_classes as NestedOrArray<{
              name: string;
              day_of_week: string;
              start_time: string;
              end_time: string;
              location: string;
            }>
          );
          return {
            id: reg.id,
            child_id: reg.child_id,
            child_name: child.name,
            class_name: cls.name,
            day_of_week: cls.day_of_week,
            start_time: cls.start_time,
            end_time: cls.end_time,
            location: cls.location,
            status: reg.status,
          };
        });
        setRegistrations(formatted);
      }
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
      fetchRegistrations();
    }
  }, [parent, fetchRegistrations]);

  const handleCancel = async (id: string) => {
    if (!confirm("この登録をキャンセルしますか？")) return;

    try {
      const { error } = await supabase
        .from("registrations")
        .update({ status: "cancelled" })
        .eq("id", id);

      if (error) throw error;
      await fetchRegistrations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    }
  };

  const parseTime = (time: string): number => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  };

  const getTimePosition = (time: string): number => {
    const startMinutes = parseTime("13:00");
    const timeMinutes = parseTime(time);
    return ((timeMinutes - startMinutes) / 30) * 60;
  };

  const getTimeDuration = (startTime: string, endTime: string): number => {
    const start = parseTime(startTime);
    const end = parseTime(endTime);
    return ((end - start) / 30) * 60;
  };

  const getChildColor = (childId: string): string => {
    const uniqueChildren = Array.from(new Set(registrations.map(r => r.child_id)));
    const index = uniqueChildren.indexOf(childId);
    return CHILD_COLORS[index % CHILD_COLORS.length];
  };

  const getRegistrationsForDay = (day: string) => {
    return registrations.filter(
      (reg) => reg.day_of_week === `${day}曜日` && reg.status !== "cancelled"
    );
  };

  if (loading) {
    return <div className="text-center py-8">読み込み中...</div>;
  }

  const activeRegistrations = registrations.filter(r => r.status !== "cancelled");
  const childrenMap = new Map<string, string>();
  activeRegistrations.forEach(r => {
    if (!childrenMap.has(r.child_id)) {
      childrenMap.set(r.child_id, r.child_name);
    }
  });
  const uniqueChildren = Array.from(childrenMap.entries()).map(([id, name]) => ({ id, name }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Calendar className="w-7 h-7" />
          登録状況確認
        </h2>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {uniqueChildren.length > 0 && (
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <User className="w-5 h-5 text-gray-600" />
          <div className="flex flex-wrap gap-3">
            {uniqueChildren.map((child) => (
              <div key={child.id} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded border-2 ${getChildColor(child.id)}`} />
                <span className="text-sm font-medium text-gray-700">{child.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeRegistrations.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-lg mb-2">登録済みの課外教室はありません</p>
          <button
            onClick={() => onNavigate("registration")}
            className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg transition font-medium"
          >
            課外教室を登録
          </button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              <div className="grid grid-cols-[80px_repeat(6,1fr)] border-b border-gray-200">
                <div className="p-3 bg-gray-50 border-r border-gray-200 font-semibold text-sm text-gray-700">
                  時間
                </div>
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="p-3 bg-gray-50 border-r border-gray-200 last:border-r-0 font-semibold text-center text-sm text-gray-700"
                  >
                    {day}曜日
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-[80px_repeat(6,1fr)] relative">
                <div className="border-r border-gray-200">
                  {TIME_SLOTS.map((time) => (
                    <div
                      key={time}
                      className="h-[60px] border-b border-gray-200 p-2 text-xs text-gray-600 bg-gray-50"
                      style={{ height: "60px" }}
                    >
                      {time}
                    </div>
                  ))}
                </div>

                {DAYS.map((day) => {
                  const dayRegistrations = getRegistrationsForDay(day);
                  return (
                    <div
                      key={day}
                      className="border-r border-gray-200 last:border-r-0 relative"
                    >
                      {TIME_SLOTS.map((time) => (
                        <div
                          key={time}
                          className="h-[60px] border-b border-gray-200"
                          style={{ height: "60px" }}
                        />
                      ))}

                      {dayRegistrations.map((reg) => {
                        const top = getTimePosition(reg.start_time);
                        const height = getTimeDuration(reg.start_time, reg.end_time);
                        const colorClass = getChildColor(reg.child_id);

                        return (
                          <div
                            key={reg.id}
                            className={`absolute left-1 right-1 rounded border-2 ${colorClass} p-2 overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer`}
                            style={{
                              top: `${top}px`,
                              height: `${height}px`,
                              zIndex: 10,
                            }}
                            onClick={() => {
                              if (confirm(`「${reg.class_name}」をキャンセルしますか？`)) {
                                handleCancel(reg.id);
                              }
                            }}
                          >
                            <div className="text-xs font-semibold truncate">
                              {reg.class_name}
                            </div>
                            <div className="text-xs truncate flex items-center gap-1 mt-1">
                              <MapPin className="w-3 h-3 flex-shrink-0" />
                              {reg.location}
                            </div>
                            <div className="text-xs truncate mt-1">
                              {reg.start_time.slice(0, 5)}-{reg.end_time.slice(0, 5)}
                            </div>
                            <div className="text-xs truncate opacity-75">
                              {reg.child_name}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => onNavigate("dashboard")}
        className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-3 rounded-lg transition"
      >
        戻る
      </button>
    </div>
  );
};
