import { Admin } from "../model/Admin";

export const initAdmin = async () => {
  let admin = await Admin.findOne({});
  if (admin) {
    return ;
  }

  admin = new Admin({
    avatar   : null,
    userName: "batnaa@gmail.com",
    email: "batnaa@gmail.com",
    lastName: "batnaa",
    firstName: "munkh",
    password: "Aa123123",
    sessionScope: "AUTHORIZED",
    createdAt: new Date(),
    updatedAt: new Date()
  });
  await admin.createPassword("secret123");
  await admin.save();

  return {
    admin
  };
};