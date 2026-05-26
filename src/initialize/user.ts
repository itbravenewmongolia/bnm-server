import { User } from "../model/User";

export const initUser = async () => {
  let user = await User.findOne({});

  if (user) {
    return ;
  }

  user = new User({
    avatar   : null,
    firstName: "batnaa",
    lastName : "batnaa",
    userName : "batnaa",
    sessionScope: "AUTHORIZED",
    createdAt: new Date(),
    updatedAt: new Date()
  });

  await user.createPassword("secret123");
  await user.save();

  return {
    user
  };
};