
<template>
  <div class="login-container">
    <div class="login-card">
      <div class="form-container">
        <div class="login-content">

          <img
            src="/images/MCFA-Logo.png"
            alt="Ministry of Culture and Fine Arts"
            class="ministry-logo"
          />
                    <h2 class="text-center mt-4">
            Cultural Heritage
          </h2>

          <h3 class="text-center mt-3 mb-4">
            ចូលគ្រប់គ្រងគេហទំព័រ
          </h3>

          <hr />

          <form @submit.prevent="handleSubmit">
            <div class="mt-3">
              <label for="email" class="form-label text-white">
                Email address
              </label>
              <input
                type="email"
                class="form-control form-control-lg"
                id="email"
                v-model="email"
                placeholder="Enter email"
                required
              />
            </div>

            <div class="mt-3">
              <label for="password" class="form-label text-white">
                Password
              </label>
              <input
                type="password"
                class="form-control form-control-lg"
                id="password"
                v-model="password"
                placeholder="Enter password"
                required
              />
            </div>

            <div class="d-grid mt-4">
              <button type="submit" class="btn btn-warning btn-lg">
                <i class="fa-solid fa-right-to-bracket"></i>
                ចូលប្រើប្រាស់
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  </div>
</template>


<script>
import { AuthService } from "@/services/auth.service";

export default {
  data() {
    return {
      email: "",
      password: "",
    };
  },
  methods: {
    async handleSubmit() {
      if (!this.email.trim() || !this.password) {
        this.$toast.error("Please input all required fields!");
        return;
      }

      try {
        await AuthService.login(this.email, this.password);

        this.$toast.success("Authenticated!");

        await this.$router.push("/admin-dashboard");
      } catch (error) {
        console.error("Login error:", error);

        let message = "Authentication failed!";

        if (error.response) {
          message =
            error.response.data?.message ||
            error.response.data?.error ||
            message;
        } else if (error.request) {
          message = "Cannot connect to the server. Please try again.";
        } else if (error.message) {
          message = error.message;
        }

        this.$toast.error(message);
      }
    },
  },
  mounted() {
    // localStorage.clear();
  },
};
</script>



<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;

  background:
    linear-gradient(
      rgba(0, 0, 0, 0.45),
      rgba(0, 0, 0, 0.45)
    ),
    url("~@/../public/images/temple.jpg") no-repeat center center;

  background-size: cover;
  background-position: center;
}

.login-card {
  width: 100%;
  max-width: 480px;
}

.form-container {
  width: 100%;
  padding: 40px;
  border-radius: 15px;

  /* Transparent glass effect */
  background: rgba(25, 25, 25, 0.65);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);

  border: 1px solid rgba(255, 255, 255, 0.2);

  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
}

.login-content {
  width: 100%;
}

.ministry-logo {
  display: block;
  max-width: 100px;
  margin: auto;
}

.login-content h2,
.login-content h3 {
  color: goldenrod;
}

.login-content hr {
  border-color: rgba(255, 255, 255, 0.5);
}

.login-content .form-control {
  background: rgba(255, 255, 255, 0.95);
}

.login-content .btn-warning {
  font-weight: 600;
}

/* Mobile responsive */
@media (max-width: 576px) {
  .form-container {
    padding: 30px 22px;
  }

  .login-container {
    background-attachment: scroll;
  }
}
</style>

