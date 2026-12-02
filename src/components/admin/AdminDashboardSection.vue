<template>
  <div id="app" class="d-flex">
    <!-- Sidebar -->
    <nav class="sidebar bg-dark text-white vh-100">
      <div class="sidebar-logo">
        <router-link to="/">
          <img src="assets/images/logo.png" alt="MCFA Logo" />
        </router-link>
      </div>

      <hr class="sidebar-divider" />

      <ul class="nav flex-column">
        <li class="nav-item">
          <router-link
            class="nav-link text-white d-flex align-items-center"
            to="/admin-dashboard"
            activeClass="link_active"
            exact-active-class="link_active"
          >
            <i class="fa-solid fa-table-columns"></i>
            <span>ផ្ទាំងគ្រប់គ្រង</span>
          </router-link>
        </li>

        <li class="nav-item" v-if="canAccessHistoricalSites">
          <router-link
            class="nav-link text-white d-flex align-items-center"
            to="/admin-dashboard/historical-site"
            activeClass="link_active"
            exact-active-class="link_active"
          >
            <i class="fa-solid fa-gopuram"></i>
            <span>បញ្ជីបុរាណស្ថាន</span>
          </router-link>
        </li>
      </ul>
    </nav>

    <!-- Main Content -->
    <div class="main-content flex-grow-1">
      <header class="top-header d-flex justify-content-between align-items-center">
        <h5 class="welcome-text mb-0">
          Welcome Back
          <span>{{ displayName }}</span>!
        </h5>

        <div
          class="user-icon"
          data-bs-toggle="modal"
          data-bs-target="#userModal"
          title="User Profile"
        >
          <img
            src="https://cdn-icons-png.flaticon.com/512/219/219983.png"
            alt="User Profile"
          />
        </div>
      </header>

      <main class="main-body">
        <router-view />
      </main>
    </div>
  </div>

  <!-- User Modal -->
  <div
    class="modal fade"
    id="userModal"
    tabindex="-1"
    aria-labelledby="exampleModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered modal-sm">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="exampleModalLabel">
            User Profile
          </h5>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
          ></button>
        </div>

        <div class="modal-body">
          <div class="img-container text-center mb-3">
            <img
              src="https://cdn-icons-png.flaticon.com/512/219/219983.png"
              alt="User Profile"
            />
          </div>

          <div class="mb-3">
            <label class="form-label">Current Password</label>
            <input type="password" class="form-control" />
          </div>

          <div class="mb-3">
            <label class="form-label">New Password</label>
            <input type="password" class="form-control" />
          </div>

          <div class="mb-2">
            <label class="form-label">Confirm Password</label>
            <input type="password" class="form-control" />
          </div>
        </div>

        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            data-bs-dismiss="modal"
          >
            Close
          </button>

          <button
            @click="LogOut()"
            type="button"
            data-bs-dismiss="modal"
            class="btn btn-warning btn-sm"
          >
            <i class="fa-solid fa-right-from-bracket"></i>
            Log Out
          </button>
        </div>
      </div>
    </div>
  </div>
</template>



<script>
import router from "../../routes/index";
import { AuthService } from "../../services/auth.service";

export default {
  data() {
    return {
      profile: null,
    };
  },

  computed: {
    displayName() {
      if (!this.profile) {
        return localStorage.getItem("fullname") || "User";
      }

      return `${this.profile.firstname || ""} ${
        this.profile.lastname || ""
      }`.trim();
    },

    canAccessHistoricalSites() {
      if (!this.profile) return false;

      if (this.profile.role === "administrator") return true;

      const permissions = this.profile.permissions || [];

      return [
        "site.register",
        "site.review",
        "site.approve",
        "site.manage",
      ].some((permission) => permissions.includes(permission));
    },
  },

  async mounted() {
    try {
      this.profile = await AuthService.getMe();
    } catch (error) {
      console.error("Unable to load user profile:", error);
    }
  },

  methods: {
    LogOut() {
      AuthService.logout();
      router.push("/admin-login");
    },
  },
};
</script>



<style scoped>
#app {
  height: 100vh;
  overflow: hidden;
  font-size: 14px;
}

/* Sidebar */
.sidebar {
  width: 220px;
  min-width: 220px;
  background: linear-gradient(180deg, #343a40, #212529);
  padding: 0 10px;
}

.sidebar-logo {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px 0 10px;
}

.sidebar-logo img {
  width: 82px;
  height: auto;
  object-fit: contain;
}

.sidebar-divider {
  border-color: rgba(255, 255, 255, 0.25);
  margin: 10px 5px 12px;
}

.sidebar .nav-link {
  font-size: 0.9rem;
  font-weight: 400;
  padding: 11px 13px;
  margin-bottom: 4px;
  border-radius: 6px;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.sidebar .nav-link i {
  width: 20px;
  font-size: 0.95rem;
  text-align: center;
  margin-right: 10px;
}

.sidebar .nav-link:hover,
.sidebar .link_active {
  background: rgba(255, 255, 255, 0.16);
  color: #ffc107 !important;
}

/* Main Content */
.main-content {
  min-width: 0;
  background: #f5f6f8;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Header */
.top-header {
  min-height: 58px;
  padding: 8px 22px;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}

.welcome-text {
  font-size: 0.95rem;
  font-weight: 500;
  color: #343a40;
}

.welcome-text span {
  color: #b8860b;
  font-weight: 600;
}

/* User Icon */
.user-icon {
  width: 36px;
  height: 36px;
  padding: 3px;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s ease;
}

.user-icon:hover {
  background: #f0f0f0;
}

.user-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Main Body */
.main-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

/* Modal */
.modal-content {
  border: none;
  border-radius: 10px;
}

.modal-header,
.modal-footer {
  padding: 12px 16px;
}

.modal-title {
  font-size: 1rem;
  font-weight: 600;
}

.modal-body {
  padding: 16px;
}

.img-container img {
  width: 75px;
  height: 75px;
  object-fit: contain;
}

.modal-body .form-label {
  font-size: 0.85rem;
  font-weight: 500;
  margin-bottom: 5px;
}

.modal-body .form-control {
  font-size: 0.9rem;
  padding: 7px 10px;
}

.modal-footer .btn {
  font-size: 0.85rem;
  padding: 6px 12px;
}

/* Responsive */
@media (max-width: 768px) {
  .sidebar {
    width: 180px;
    min-width: 180px;
    padding: 0 6px;
  }

  .sidebar .nav-link {
    font-size: 0.82rem;
    padding: 10px 8px;
  }

  .sidebar .nav-link i {
    margin-right: 7px;
  }

  .top-header {
    padding: 8px 12px;
  }

  .main-body {
    padding: 12px;
  }
}
</style>

