
import apiClient from "./apiClient";

export class ReferenceDataService {
  static async GetByGroup(group, includeInactive = false) {
    const response = await apiClient.get("/reference-data", {
      params: {
        group,
        ...(includeInactive ? { includeInactive: true } : {}),
      },
    });

    return response.data;
  }
}
