
import apiClient from "./apiClient";
import { jwtDecode } from "jwt-decode";

export class AuthService {
  static async login(email, password) {
    const response = await apiClient.post("/auth/login", {
      email,
      password,
    });

    const { token } = response.data;
    const decodedToken = AuthService.decodeToken(token);

    if (!decodedToken) {
      throw new Error("Invalid authentication token");
    }

    localStorage.setItem("authToken", token);
    localStorage.setItem("fullname", decodedToken.fullname || "");

    return response.data;
  }

  // Get the currently authenticated user's profile
  static async getMe() {
    const response = await apiClient.get("/auth/me");
    return response.data.data;
  }

  static async signUp(firstname, lastname, email, password) {
    const response = await apiClient.post("/auth/sign-up", {
      firstname,
      lastname,
      email,
      password,
    });

    return response.data;
  }

  static logout() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    localStorage.removeItem("fullname");
  }

  static decodeToken(token) {
    try {
      return jwtDecode(token);
    } catch (error) {
      console.error("Invalid token format", error);
      return null;
    }
  }

  static isTokenExpired() {
    const token = localStorage.getItem("authToken");

    if (!token) return true;

    const decodedToken = this.decodeToken(token);

    return !decodedToken || Date.now() >= decodedToken.exp * 1000;
  }

  static isAuthenticated() {
    return Boolean(
      localStorage.getItem("authToken") && !this.isTokenExpired()
    );
  }
}
