export const calculateAgeGroup = (birthDate: Date, referenceDate: Date = new Date()): string => {
  const birthYear = birthDate.getFullYear();
  const birthMonth = birthDate.getMonth() + 1;
  const birthDay = birthDate.getDate();

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  let schoolYear = refYear;
  if (refMonth < 4 || (refMonth === 4 && refDay === 1)) {
    schoolYear = refYear - 1;
  }

  let childSchoolYear = birthYear;
  if (birthMonth < 4 || (birthMonth === 4 && birthDay === 1)) {
    childSchoolYear = birthYear - 1;
  }

  const age = schoolYear - childSchoolYear;

  if (age === 0) {
    return "0歳児";
  } else if (age === 1) {
    return "1歳児";
  } else if (age === 2) {
    return "2歳児";
  } else if (age === 3) {
    return "3歳児";
  } else if (age === 4) {
    return "4歳児";
  } else if (age === 5) {
    return "5歳児";
  } else if (age === 6) {
    return "小学1年";
  } else if (age === 7) {
    return "小学2年";
  } else if (age === 8) {
    return "小学3年";
  } else if (age === 9) {
    return "小学4年";
  } else if (age === 10) {
    return "小学5年";
  } else if (age === 11) {
    return "小学6年";
  } else if (age >= 12) {
    return "小学6年以上";
  } else {
    return "未就学児";
  }
};

export const isSatisfiedThreeYearsOld = (birthDate: Date, referenceDate: Date = new Date()): boolean => {
  const today = referenceDate;
  const threeYearsAgo = new Date(today.getFullYear() - 3, today.getMonth(), today.getDate());

  return birthDate <= threeYearsAgo;
};

export const getAgeGroupDisplay = (birthDate: Date, referenceDate: Date = new Date()): string => {
  const ageGroup = calculateAgeGroup(birthDate, referenceDate);
  const isSatisfied3 = isSatisfiedThreeYearsOld(birthDate, referenceDate);

  if (ageGroup === "2歳児" && isSatisfied3) {
    return "2歳児 (満3歳)";
  }

  return ageGroup;
};
