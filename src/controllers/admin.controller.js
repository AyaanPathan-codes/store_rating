import * as userService from "../services/user.service.js";
import * as storeService from "../services/store.service.js";
import * as dashboardService from "../services/dashboard.service.js";
import { listUsersQuery } from "../validators/admin.validators.js";
import { storeListQuery } from "../validators/store.validators.js";
import { idParam } from "../validators/common.js";

export const dashboard = async (req, res) => {
  res.json(await dashboardService.getAdminStats());
};

export const createUser = async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({ user });
};

export const listUsers = async (req, res) => {
  const query = listUsersQuery.parse(req.query);
  res.json({ users: await userService.listUsers(query) });
};

export const getUser = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ user: await userService.getUserDetails(id) });
};

export const createStore = async (req, res) => {
  const store = await storeService.createStore(req.body);
  res.status(201).json({ store });
};

export const listStores = async (req, res) => {
  const query = storeListQuery.parse(req.query);
  res.json({ stores: await storeService.listStores(query) });
};