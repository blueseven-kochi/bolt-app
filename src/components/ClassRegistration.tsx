import React, { useCallback, useEffect, useState } from "react";
import { useParent } from "./ParentContext";
import { supabase } from "../lib/supabase";
import { Clock, MapPin, User, AlertCircle } from "lucide-react";
import { normalizeLocation } from "../utils/locationMapping";
import { getAgeGroupDisplay, calculateAgeGroup, isSatisfiedThreeYearsOld } from "../utils/ageCalculation";
import { validateRegistration, ValidationClass } from "../utils/registrationValidation";

interface Child {
  id: string;
  name: string;
  age_group: string;
  birth_date: string;
  school_name: string;
  parent_id: string;
}

interface ExtracurricularClass {
  id: string;
  name: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  location: string;
  age_groups: string[];
  is_pool: boolean;
  is_set_class: boolean;
  set_pair_class_id: string | null;
  frequency_options: string[];
  is_frequency_selectable: boolean;
}

interface ClassRegistrationProps {
  onNavigate: (page: string) => void;
}

const DAY_ORDER = { 月: 0, 火: 1, 水: 2, 木: 3, 金: 4 };

export const ClassRegistration: React.FC<ClassRegistrationProps> = ({
  onNavigate,
}) => {
  const { parent } = useParent();
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [classes, setClasses] = useState<ExtracurricularClass[]>([]);
  const [registrations, setRegistrations] = useState<Map<string, string | null>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [validationError, setValidationError] = useState<string>("");
  const [frequencyChoices, setFrequencyChoices] = useState<Map<string, string>>(new Map());

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const { data: childrenData } = await supabase
        .from("children")
        .select("id, name, age_group, birth_date, school_name, parent_id")
        .eq("parent_id", parent!.id);

      if (childrenData && childrenData.length > 0) {
        setChildren(childrenData);
        setSelectedChild(childrenData[0].id);
      }

      const { data: classesData } = await supabase
        .from("extracurricular_classes")
        .select(
          "id, name, day_of_week, start_time, end_time, location, age_groups, is_pool, is_set_class, set_pair_class_id, frequency_options, is_frequency_selectable"
        );

      if (classesData) {
        const sorted = classesData.sort((a, b) => {
          const dayDiff =
            (DAY_ORDER[a.day_of_week as keyof typeof DAY_ORDER] || 0) -
            (DAY_ORDER[b.day_of_week as keyof typeof DAY_ORDER] || 0);
          if (dayDiff !== 0) return dayDiff;
          return a.start_time.localeCompare(b.start_time);
        });
        setClasses(sorted);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    } finally {
      setLoading(false);
    }
  }, [parent]);

  const fetchRegistrations = useCallback(async (childId: string) => {
    try {
      const { data } = await supabase
        .from("registrations")
        .select("class_id, frequency_choice")
        .eq("child_id", childId)
        .eq("parent_id", parent!.id);

      const regMap = new Map<string, string | null>();
      const freqMap = new Map<string, string>();

      data?.forEach((r) => {
        regMap.set(r.class_id, r.frequency_choice);
        if (r.frequency_choice) {
          freqMap.set(r.class_id, r.frequency_choice);
        }
      });

      setRegistrations(regMap);
      setFrequencyChoices(freqMap);
    } catch (err) {
      console.error("Error fetching registrations:", err);
    }
  }, [parent]);

  useEffect(() => {
    if (parent) {
      fetchData();
    }
  }, [parent, fetchData]);

  useEffect(() => {
    if (selectedChild) {
      fetchRegistrations(selectedChild);
    }
  }, [selectedChild, fetchRegistrations]);

  const handleToggleClass = async (classId: string, frequencyChoice: string | null = null) => {
    if (!selectedChild) return;

    setValidationError("");

    const targetClass = classes.find((c) => c.id === classId);
    if (!targetClass) return;

    const isRemoving = registrations.has(classId);

    const registeredClasses = classes.filter((c) => registrations.has(c.id));

    const validationResult = validateRegistration(
      targetClass as ValidationClass,
      registeredClasses as ValidationClass[],
      classes as ValidationClass[],
      frequencyChoice,
      isRemoving
    );

    if (validationResult) {
      setValidationError(validationResult.message);
      return;
    }

    try {
      if (isRemoving) {
        await supabase
          .from("registrations")
          .delete()
          .eq("class_id", classId)
          .eq("child_id", selectedChild);

        const newReg = new Map(registrations);
        newReg.delete(classId);
        setRegistrations(newReg);

        const newFreq = new Map(frequencyChoices);
        newFreq.delete(classId);
        setFrequencyChoices(newFreq);
      } else {
        await supabase.from("registrations").insert([
          {
            parent_id: parent!.id,
            child_id: selectedChild,
            class_id: classId,
            status: "pending",
            frequency_choice: frequencyChoice,
          },
        ]);

        const newReg = new Map(registrations);
        newReg.set(classId, frequencyChoice);
        setRegistrations(newReg);

        if (frequencyChoice) {
          const newFreq = new Map(frequencyChoices);
          newFreq.set(classId, frequencyChoice);
          setFrequencyChoices(newFreq);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    }
  };

  if (loading) {
    return <div className="text-center py-8">読み込み中...</div>;
  }

  const selectedChildInfo = children.find((c) => c.id === selectedChild);
  const childDisplayName = selectedChildInfo ? selectedChildInfo.name : '';
  const childDisplayAgeGroup = selectedChildInfo ? getAgeGroupDisplay(new Date(selectedChildInfo.birth_date)) : '';

  const availableClasses = classes.filter((c) => {
    if (!selectedChildInfo) return false;

    const normalizedChildSchool = normalizeLocation(selectedChildInfo.school_name);
    const normalizedClassLocation = normalizeLocation(c.location);

    if (normalizedChildSchool !== normalizedClassLocation) {
      return false;
    }

    const birthDate = new Date(selectedChildInfo.birth_date);
    const ageGroup = calculateAgeGroup(birthDate);
    const isSatisfied3 = isSatisfiedThreeYearsOld(birthDate);

    return c.age_groups.some(classAgeGroup => {
      if (classAgeGroup === ageGroup) return true;

      if (ageGroup === "2歳児" && isSatisfied3 && classAgeGroup === "2歳児 (満3歳)") {
        return true;
      }

      return false;
    });
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">課外教室登録</h2>

        {selectedChildInfo && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
            <div className="flex items-center gap-2 text-emerald-800 mb-2">
              <User className="w-5 h-5" />
              <span className="font-medium">
                {childDisplayName} さん ({childDisplayAgeGroup})
              </span>
            </div>
            <div className="text-sm text-emerald-700">
              通っている園: {selectedChildInfo.school_name}
            </div>
            <div className="text-xs text-emerald-600 mt-2">
              全クラス数: {classes.length} / フィルタ後: {availableClasses.length}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {validationError && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-amber-900">登録できません</p>
            <p className="text-sm text-amber-800 mt-1">{validationError}</p>
          </div>
        </div>
      )}

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          登録可能な課外教室
        </h3>

        {availableClasses.length === 0 ? (
          <p className="text-gray-600">
            このグループ向けの課外教室はまだ登録されていません
          </p>
        ) : (
          <div className="grid gap-4">
            {availableClasses.map((cls) => {
              const isRegistered = registrations.has(cls.id);
              const needsFrequencyChoice = cls.is_frequency_selectable && !isRegistered;

              return (
                <div
                  key={cls.id}
                  className={`border rounded-lg p-4 transition ${
                    isRegistered
                      ? "bg-emerald-50 border-emerald-300"
                      : "bg-white border-gray-200 hover:border-emerald-300"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div
                        className="flex items-center gap-2 mb-2 cursor-pointer"
                        onClick={() => {
                          if (!needsFrequencyChoice) {
                            handleToggleClass(cls.id, frequencyChoices.get(cls.id) || null);
                          }
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isRegistered}
                          onChange={() => {}}
                          className="w-5 h-5 text-emerald-600 rounded focus:ring-2 focus:ring-emerald-500"
                        />
                        <h4 className="font-semibold text-gray-800">
                          {cls.name}
                        </h4>
                        {cls.is_pool && (
                          <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">
                            プール
                          </span>
                        )}
                        {cls.is_set_class && (
                          <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">
                            セット受講
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-600 ml-7">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 flex-shrink-0" />
                          <span>
                            {cls.day_of_week}曜日 {cls.start_time.slice(0, 5)}-
                            {cls.end_time.slice(0, 5)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 flex-shrink-0" />
                          <span>{cls.location}</span>
                        </div>
                      </div>

                      {needsFrequencyChoice && (
                        <div className="ml-7 mt-3 p-3 bg-gray-50 rounded border border-gray-200">
                          <p className="text-sm text-gray-700 mb-2">受講回数を選択してください：</p>
                          <div className="flex gap-2">
                            {cls.frequency_options.map((option) => (
                              <button
                                key={option}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const newFreq = new Map(frequencyChoices);
                                  newFreq.set(cls.id, option);
                                  setFrequencyChoices(newFreq);
                                  handleToggleClass(cls.id, option);
                                }}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded transition"
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {isRegistered && frequencyChoices.has(cls.id) && (
                        <div className="ml-7 mt-2">
                          <span className="text-sm text-emerald-700">
                            選択: {frequencyChoices.get(cls.id)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => onNavigate("dashboard")}
          className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 rounded-lg transition"
        >
          戻る
        </button>
      </div>
    </div>
  );
};
