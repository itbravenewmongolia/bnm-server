import { LastCode } from "../model/LastCode";

export const getCode = async (type: string) => {
  const currentDate = new Date();

  const todayStart = currentDate;
  todayStart.setHours(0, 0, 0, 0);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const day = currentDate.getDate();

  const prefix = `${getLastDigits(year, 2)}${checkNumber(month)}${checkNumber(day)}`;

  let sequence = 100;

  const lastCode = await LastCode.findOne({
    type: type
  });

  if (!lastCode) {
    const code = `${prefix}${sequence}`;
    await new LastCode({
      lastCode: code,
      changedAt: new Date(),
      type: type,
      sequence: sequence
    }).save();

    return code;
  }

  if (lastCode.changedAt.getTime() >= todayStart.getTime()) {
    sequence = lastCode.sequence ? lastCode.sequence + 1 : 100;
  }

  const code = `${prefix}${sequence}`;

  await lastCode.set({
    lastCode: code,
    changedAt: new Date(),
    sequence: sequence
  }).save();

  return code;
};

const checkNumber = (number: number) => {
  if (number > 9) {
    return `${number}`;
  }
  return `0${number}`;
};

function getLastDigits(number: number, count: number): number {
  // Convert the number to a string
  const numberStr: string = number.toString();

  // Check if the count is valid
  if (count <= 0 || count > numberStr.length) {
    throw new Error("Invalid count value");
  }

  // Extract the last digits
  const lastDigitsStr: string = numberStr.slice(-count);

  // Convert the last digits back to a number and return
  return parseInt(lastDigitsStr, 10);
}