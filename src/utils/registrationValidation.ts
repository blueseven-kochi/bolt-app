import { normalizeLocation } from "./locationMapping";

export interface ValidationClass {
  id: string;
  name: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  location: string;
  is_pool: boolean;
  is_set_class: boolean;
  set_pair_class_id: string | null;
  frequency_options: string[];
  is_frequency_selectable: boolean;
}

export interface ValidationError {
  type: string;
  message: string;
}

const parseTime = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const getTimeDifference = (endTime: string, startTime: string): number => {
  return parseTime(startTime) - parseTime(endTime);
};

const hasTimeOverlap = (
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean => {
  const start1Minutes = parseTime(start1);
  const end1Minutes = parseTime(end1);
  const start2Minutes = parseTime(start2);
  const end2Minutes = parseTime(end2);

  return start1Minutes < end2Minutes && end1Minutes > start2Minutes;
};

export const validateTimeOverlap = (
  newClass: ValidationClass,
  registeredClasses: ValidationClass[]
): ValidationError | null => {
  for (const regClass of registeredClasses) {
    if (regClass.day_of_week !== newClass.day_of_week) continue;

    if (
      hasTimeOverlap(
        newClass.start_time,
        newClass.end_time,
        regClass.start_time,
        regClass.end_time
      )
    ) {
      return {
        type: "time_overlap",
        message: `「${regClass.name}」と時間が重複しています（${newClass.day_of_week}曜日 ${regClass.start_time.slice(0, 5)}-${regClass.end_time.slice(0, 5)}）`,
      };
    }
  }
  return null;
};

export const validateLocationTransition = (
  newClass: ValidationClass,
  registeredClasses: ValidationClass[]
): ValidationError | null => {
  const normalizedNewLocation = normalizeLocation(newClass.location);

  for (const regClass of registeredClasses) {
    if (regClass.day_of_week !== newClass.day_of_week) continue;

    const normalizedRegLocation = normalizeLocation(regClass.location);

    if (normalizedNewLocation === normalizedRegLocation) continue;

    const timeDiff1 = getTimeDifference(regClass.end_time, newClass.start_time);
    if (timeDiff1 >= 0 && timeDiff1 < 30) {
      return {
        type: "location_transition",
        message: `「${regClass.name}」終了後、30分以内に別の場所（${normalizedNewLocation}）への移動があります。移動時間として30分以上必要です。`,
      };
    }

    const timeDiff2 = getTimeDifference(newClass.end_time, regClass.start_time);
    if (timeDiff2 >= 0 && timeDiff2 < 30) {
      return {
        type: "location_transition",
        message: `この教室終了後、30分以内に別の場所（${normalizedRegLocation}）への移動が必要な「${regClass.name}」が登録されています。移動時間として30分以上必要です。`,
      };
    }
  }
  return null;
};

export const validatePoolConstraint = (
  newClass: ValidationClass,
  registeredClasses: ValidationClass[]
): ValidationError | null => {
  for (const regClass of registeredClasses) {
    if (regClass.day_of_week !== newClass.day_of_week) continue;

    if (regClass.is_pool) {
      const timeDiff = getTimeDifference(regClass.end_time, newClass.start_time);
      if (timeDiff >= 0 && timeDiff < 30) {
        return {
          type: "pool_constraint",
          message: `プール（${regClass.name}）終了後30分以内は他の教室を受講できません。`,
        };
      }
    }

    if (newClass.is_pool) {
      const timeDiff = getTimeDifference(newClass.end_time, regClass.start_time);
      if (timeDiff >= 0 && timeDiff < 30) {
        return {
          type: "pool_constraint",
          message: `プール終了後30分以内に「${regClass.name}」が登録されています。`,
        };
      }
    }
  }
  return null;
};

export const validateSetClass = (
  newClass: ValidationClass,
  registeredClasses: ValidationClass[],
  isRemoving: boolean
): ValidationError | null => {
  if (!newClass.is_set_class || !newClass.set_pair_class_id) return null;

  const pairClassRegistered = registeredClasses.some(
    (c) => c.id === newClass.set_pair_class_id
  );

  if (isRemoving && pairClassRegistered) {
    const pairClass = registeredClasses.find(
      (c) => c.id === newClass.set_pair_class_id
    );
    return {
      type: "set_class",
      message: `この教室は「${pairClass?.name}」とセット受講が必要です。両方とも削除してください。`,
    };
  }

  if (!isRemoving && !pairClassRegistered) {
    return {
      type: "set_class",
      message: `この教室はセット受講が必要です。ペアとなる教室も選択してください。`,
    };
  }

  return null;
};

export const validateFrequencySelection = (
  classId: string,
  frequencyChoice: string | null,
  registeredClasses: ValidationClass[],
  allClasses: ValidationClass[]
): ValidationError | null => {
  const targetClass = allClasses.find((c) => c.id === classId);
  if (!targetClass || !targetClass.is_frequency_selectable) return null;

  if (!frequencyChoice) {
    return {
      type: "frequency_selection",
      message: `この教室は受講回数の選択が必要です（${targetClass.frequency_options.join("/")}）。`,
    };
  }

  const registeredSameNameClasses = registeredClasses.filter(
    (c) => c.name === targetClass.name
  );

  const expectedCount = frequencyChoice === "週1" ? 1 : frequencyChoice === "週2" ? 2 : 0;

  const currentCount = registeredSameNameClasses.length;
  const willBeCount = registeredSameNameClasses.some((c) => c.id === classId)
    ? currentCount
    : currentCount + 1;

  if (willBeCount > expectedCount) {
    return {
      type: "frequency_selection",
      message: `${frequencyChoice}を選択していますが、${expectedCount}コマを超えて選択することはできません。`,
    };
  }

  return null;
};

export const validateRegistration = (
  newClass: ValidationClass,
  registeredClasses: ValidationClass[],
  allClasses: ValidationClass[],
  frequencyChoice: string | null = null,
  isRemoving: boolean = false
): ValidationError | null => {
  if (isRemoving) {
    return validateSetClass(newClass, registeredClasses, true);
  }

  let error = validateTimeOverlap(newClass, registeredClasses);
  if (error) return error;

  error = validateLocationTransition(newClass, registeredClasses);
  if (error) return error;

  error = validatePoolConstraint(newClass, registeredClasses);
  if (error) return error;

  error = validateSetClass(newClass, registeredClasses, false);
  if (error) return error;

  error = validateFrequencySelection(
    newClass.id,
    frequencyChoice,
    registeredClasses,
    allClasses
  );
  if (error) return error;

  return null;
};
