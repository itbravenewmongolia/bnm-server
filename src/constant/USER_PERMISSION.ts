export const permissionGroups = [
  {
    code: "MAIN",
    name: "Үндсэн"
  },
];

export const MAIN_PERMISSIONS = {
  DASHBOARD: {
    name       : "Дашбоард",
    group      : "MAIN",
    code       : "DASHBOARD",
    description: "Дашбоард менюд хандах",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "off",
    isEdit     : "off",
    isRemove   : "off",
    isExport   : "off",
    isApprove  : "off"
  },
  BEUATIFUL_PLACE: {
    name       : "Үзэсгэлэнт газар",
    group      : "MAIN",
    code       : "BEUATIFUL_PLACE",
    description: "Үзэсгэлэнт газар үүсгэх засах устгах засварлах эрх",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "on",
    isEdit     : "on",
    isRemove   : "on",
    isExport   : "on",
    isApprove  : "on"
  },
  FEATURES: {
    name       : "Үзэсгэлэнт газар дэлгэрэнгүй",
    group      : "MAIN",
    code       : "FEATURES",
    description: "Үзэсгэлэнт газар дэлгэрэнгүй хандах эрх",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "on",
    isEdit     : "on",
    isRemove   : "on",
    isExport   : "on",
    isApprove  : "on"
  },
  MERCHANTS: {
    name       : "Жуулчны бааз",
    group      : "MAIN",
    code       : "MERCHANTS",
    description: "Жуулчны бааз хандах эрх",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "on",
    isEdit     : "on",
    isRemove   : "on",
    isExport   : "on",
    isApprove  : "on"
  },
  PROPERTIES: {
    name       : "Гэр / Буудал",
    group      : "MAIN",
    code       : "PROPERTIES",
    description: "Гэр / Буудал үүсгэх устгах засварлах эрх",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "on",
    isEdit     : "on",
    isRemove   : "on",
    isExport   : "on",
    isApprove  : "off"
  },
  FOODS: {
    name       : "Хоол",
    group      : "MAIN",
    code       : "FOODS",
    description: "Хоол бүртгэх устгах засварлах эрх",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "on",
    isEdit     : "on",
    isRemove   : "on",
    isExport   : "on",
    isApprove  : "off"
  },
  BANNER: {
    name       : "Зар",
    group      : "MAIN",
    code       : "BANNER",
    description: "Зар бүртгэх устгах засварлах эрх",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "on",
    isEdit     : "on",
    isRemove   : "on",
    isExport   : "on",
    isApprove  : "off"
  },
  SYSTEM_USERS: {
    name       : "Систем хэрэглэгчид",
    group      : "MAIN",
    code       : "SYSTEM_USERS",
    description: "Систем хэрэглэгчид бүртгэх устгах засварлах эрх",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "on",
    isEdit     : "on",
    isRemove   : "on",
    isExport   : "on",
    isApprove  : "on"
  },
  REFERENCE: {
    name       : "Лавлах сан",
    group      : "MAIN",
    code       : "REFERENCE",
    description: "Лавлах сан бүртгэх устгах засварлах эрх",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "on",
    isEdit     : "on",
    isRemove   : "on",
    isExport   : "on",
    isApprove  : "on"
  },
  ROLE: {
    name       : "Хандах эрх",
    group      : "MAIN",
    code       : "ROLE",
    description: "Хандах эрх бүртгэх устгах засварлах эрх",
    isFull     : "on",
    isRead     : "on",
    isWrite    : "on",
    isEdit     : "on",
    isRemove   : "on",
    isExport   : "on",
    isApprove  : "on"
  },
};

export const permissions = Object.values(MAIN_PERMISSIONS);