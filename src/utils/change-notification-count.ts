import { User } from "../model/User";

export const changeNotificationCount = async (data: {
  user: string,
  hasGetList: boolean
}) => {
  const user = await User.findById(data.user);
  
  if (!user) {
    return ;
  }

  let count = 0;

  if (data.hasGetList === false) {
    count = user.notificationCount + 1;
  }

  await user.set({
    notificationCount: count
  }).save();
};