import { initAdmin } from "./admin"
import { initUser } from "./user";

export default async () => {
  await initAdmin();

  await initUser();
}