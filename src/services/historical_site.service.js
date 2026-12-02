import apiClient from "./apiClient";

export class HistoricalSiteService {
  static async GetById(id) {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await apiClient.get("/sites/" + id);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  static async GetAll() {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await apiClient.get("/sites");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  static async GetEnabled() {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await apiClient.get("/sites/enabled");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  static async Create(data) {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await apiClient.post("/sites", data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  static async Update(data) {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await apiClient.put(
        "/sites/" + data.id,
        data
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  static async DeletById(id) {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await apiClient.delete("/sites/" + id);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  static async UploadImage(id, formData) {
    const response = await apiClient.post(
      `/sites/${id}/media/photo/site`,
      formData
    );

    return response.data;
  }

  static async DeletImageById(id, mediaId) {
    const response = await apiClient.delete(
      `/sites/${id}/media/${mediaId}`
    );

    return response.data;
  }
}
