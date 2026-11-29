import * as dashboardService from "../services/dashboard.service.js";
import { ratersQuery } from "../validators/owner.validators.js";

export const dashboard = async (req, res) => {
  const query = ratersQuery.parse(req.query);
  res.json(await dashboardService.getOwnerDashboard(req.user.id, query));
};  