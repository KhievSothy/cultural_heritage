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
          សូមស្វាគមន៍
          <span>{{ displayName }}</span>!
        </h5>

        <div
          class="user-icon"
          data-bs-toggle="modal"
          data-bs-target="#userModal"
          title="ព័ត៌មានគណនី"
        >
          <img
            src="https://cdn-icons-png.flaticon.com/512/219/219983.png"
            alt="រូបភាពគណនី"
          />
        </div>
      </header>

      <main class="main-body">
        <div
          v-if="$route.path === '/admin-dashboard'"
          class="dashboard-page-title"
        >
          <h2 class="mb-0">ផ្ទាំងគ្រប់គ្រង</h2>
        </div>

        <section
          v-if="$route.path === '/admin-dashboard'"
          class="dashboard-overview container-fluid"
        >
          <div class="dashboard-section-heading">
            <div>
              <h5 class="mb-1 fw-bold">ទិដ្ឋភាពទូទៅនៃសារពើភណ្ឌបុរាណស្ថាន</h5>
              <p class="text-muted small mb-0">
                ស្ថិតិបុរាណស្ថានដែលបានចុះបញ្ជី និងការបែងចែកតាមរាជធានី-ខេត្ត
              </p>
            </div>
            <span class="dashboard-data-caption">
              <i class="fa-solid fa-database me-1"></i>
              ផ្អែកលើទិន្នន័យសារពើភណ្ឌដែលអាចចូលប្រើបាន
            </span>
          </div>

          <div class="row g-3 mb-4">
            <div class="col-12 col-md-6 col-xl-4">
              <div class="dashboard-total-card">
                <div class="dashboard-total-icon">
                  <i class="fa-solid fa-landmark"></i>
                </div>
                <div>
                  <div class="dashboard-total-label">ចំនួនបុរាណស្ថានសរុប</div>
                  <div class="dashboard-total-value">{{ formatCount(totalRegisteredSites) }}</div>
                  <div class="dashboard-total-note">បុរាណស្ថានដែលមានក្នុងប្រព័ន្ធសារពើភណ្ឌ</div>
                </div>
              </div>
            </div>

            <div class="col-12 col-md-6 col-xl-4">
              <div class="dashboard-total-card">
                <div class="dashboard-total-icon province-total-icon">
                  <i class="fa-solid fa-map-location-dot"></i>
                </div>
                <div>
                  <div class="dashboard-total-label">ចំនួនរាជធានី-ខេត្តដែលមានទិន្នន័យ</div>
                  <div class="dashboard-total-value">{{ formatCount(provincesWithSites) }}</div>
                  <div class="dashboard-total-note">រាជធានី-ខេត្តដែលមានបុរាណស្ថានក្នុងប្រព័ន្ធ</div>
                </div>
              </div>
            </div>

            <div class="col-12 col-md-6 col-xl-4">
              <div class="dashboard-total-card">
                <div class="dashboard-total-icon record-total-icon">
                  <i class="fa-solid fa-chart-column"></i>
                </div>
                <div>
                  <div class="dashboard-total-label">មធ្យមភាគបុរាណស្ថានក្នុងមួយរាជធានី-ខេត្ត</div>
                  <div class="dashboard-total-value">{{ formatCount(averageSitesPerProvince) }}</div>
                  <div class="dashboard-total-note">គិតតែតាមរាជធានី-ខេត្តដែលមានការចុះបញ្ជី</div>
                </div>
              </div>
            </div>
          </div>

          <div class="province-chart-panel mb-4">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h6 class="mb-1 fw-bold">ចំនួនបុរាណស្ថានតាមរាជធានី-ខេត្ត</h6>
                <p class="text-muted small mb-0">
                  ចំនួនបុរាណស្ថានដែលបានកត់ត្រាក្នុងរាជធានី-ខេត្តនីមួយៗ
                </p>
              </div>
              <span class="province-chart-total">
                សរុប៖ {{ formatCount(totalRegisteredSites) }}
              </span>
            </div>

            <div v-if="provinceStats.length" class="province-chart-list">
              <div
                v-for="province in provinceStats"
                :key="province.name"
                class="province-chart-row"
              >
                <div class="province-chart-name" :title="province.name">
                  {{ province.name }}
                </div>
                <div class="province-chart-track">
                  <div
                    class="province-chart-bar"
                    :style="{ width: provinceBarWidth(province.count) }"
                  ></div>
                </div>
                <div class="province-chart-count">{{ formatCount(province.count) }}</div>
              </div>
            </div>

            <div v-else class="province-chart-empty">
              <i class="fa-solid fa-chart-simple mb-2"></i>
              <div>{{ dashboardLoading ? "កំពុងទាញយកទិន្នន័យសារពើភណ្ឌ..." : "មិនមានទិន្នន័យបុរាណស្ថានដែលបានចុះបញ្ជីទេ។" }}</div>
            </div>

            <div class="province-chart-footer">
              <span v-if="dashboardError" class="text-danger">{{ dashboardError }}</span>
              <span v-else>បង្ហាញរាជធានី-ខេត្តចំនួន {{ provinceStats.length }} ដែលមានបុរាណស្ថាន</span>
              <button
                type="button"
                class="btn btn-sm btn-outline-secondary"
                :disabled="dashboardLoading"
                @click="loadDashboardInventory"
              >
                <i class="fa-solid fa-rotate me-1"></i>
                {{ dashboardLoading ? "កំពុងដំណើរការ..." : "ផ្ទុកឡើងវិញ" }}
              </button>
            </div>
          </div>
        </section>

        <section
          v-if="$route.path === '/admin-dashboard'"
          class="workflow-overview container-fluid"
        >
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h5 class="mb-1 fw-bold">ដំណើរការគ្រប់គ្រងសារពើភណ្ឌបុរាណស្ថាន</h5>
              <p class="text-muted small mb-0">
                ទិដ្ឋភាពទូទៅនៃវឌ្ឍនភាពការដាក់ស្នើ ការត្រួតពិនិត្យ និងការអនុម័ត
              </p>
            </div>
            <span class="badge rounded-pill text-bg-light border text-secondary">
              ទម្រង់បង្ហាញដំណើរការ
            </span>
          </div>

          <div class="row g-3">
            <div class="col-12 col-sm-6 col-xl-3">
              <div class="workflow-summary-card workflow-submitted">
                <div class="workflow-card-icon"><i class="fa-solid fa-paper-plane"></i></div>
                <div>
                  <div class="workflow-card-label">បានដាក់ស្នើ</div>
                  <div class="workflow-card-value">—</div>
                  <div class="workflow-card-note">រង់ចាំការត្រួតពិនិត្យ</div>
                </div>
              </div>
            </div>

            <div class="col-12 col-sm-6 col-xl-3">
              <div class="workflow-summary-card workflow-reviewed">
                <div class="workflow-card-icon"><i class="fa-solid fa-clipboard-check"></i></div>
                <div>
                  <div class="workflow-card-label">បានត្រួតពិនិត្យ</div>
                  <div class="workflow-card-value">—</div>
                  <div class="workflow-card-note">រង់ចាំការអនុម័ត</div>
                </div>
              </div>
            </div>

            <div class="col-12 col-sm-6 col-xl-3">
              <div class="workflow-summary-card workflow-approved">
                <div class="workflow-card-icon"><i class="fa-solid fa-circle-check"></i></div>
                <div>
                  <div class="workflow-card-label">បានអនុម័ត</div>
                  <div class="workflow-card-value">—</div>
                  <div class="workflow-card-note">ទិន្នន័យដែលបានអនុម័តចុងក្រោយ</div>
                </div>
              </div>
            </div>

            <div class="col-12 col-sm-6 col-xl-3">
              <div class="workflow-summary-card workflow-returned">
                <div class="workflow-card-icon"><i class="fa-solid fa-rotate-left"></i></div>
                <div>
                  <div class="workflow-card-label">ត្រឡប់មកកែសម្រួល</div>
                  <div class="workflow-card-value">—</div>
                  <div class="workflow-card-note">តម្រូវឱ្យមន្ត្រីចុះបញ្ជីកែសម្រួល</div>
                </div>
              </div>
            </div>
          </div>

          <div class="workflow-preview-note mt-3">
            ចំនួនទិន្នន័យតាមស្ថានភាពនឹងបង្ហាញនៅទីនេះ បន្ទាប់ពីភ្ជាប់ប្រព័ន្ធដាក់ស្នើ និងអនុម័ត។
          </div>
        </section>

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
            ព័ត៌មានគណនី
          </h5>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="បិទ"
          ></button>
        </div>

        <div class="modal-body">
          <div class="img-container text-center mb-3">
            <img
              src="https://cdn-icons-png.flaticon.com/512/219/219983.png"
              alt="រូបភាពគណនី"
            />
          </div>

          <div class="mb-3">
            <label class="form-label">ពាក្យសម្ងាត់បច្ចុប្បន្ន</label>
            <input type="password" class="form-control" />
          </div>

          <div class="mb-3">
            <label class="form-label">ពាក្យសម្ងាត់ថ្មី</label>
            <input type="password" class="form-control" />
          </div>

          <div class="mb-2">
            <label class="form-label">បញ្ជាក់ពាក្យសម្ងាត់</label>
            <input type="password" class="form-control" />
          </div>
        </div>

        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            data-bs-dismiss="modal"
          >
            បិទ
          </button>

          <button
            @click="LogOut()"
            type="button"
            data-bs-dismiss="modal"
            class="btn btn-warning btn-sm"
          >
            <i class="fa-solid fa-right-from-bracket"></i>
            ចាកចេញ
          </button>
        </div>
      </div>
    </div>
  </div>
</template>



<script>
import router from "../../routes/index";
import { AuthService } from "../../services/auth.service";
import { HistoricalSiteService } from "../../services/historical_site.service";

export default {
  data() {
    return {
      profile: null,
      dashboardSites: [],
      dashboardLoading: false,
      dashboardError: "",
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

      return ["administrator", "registrar", "reviewer"].includes(
        this.profile.role
      );
    },

    totalRegisteredSites() {
      return this.dashboardSites.length;
    },

    provinceStats() {
      const counts = new Map();

      this.dashboardSites.forEach((site) => {
        const provinceName = (
          site.province_kh ||
          site.province_name ||
          site.provinceName ||
          ""
        ).toString().trim();

        if (!provinceName) return;
        counts.set(provinceName, (counts.get(provinceName) || 0) + 1);
      });

      return Array.from(counts, ([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "km"));
    },

    provincesWithSites() {
      return this.provinceStats.length;
    },

    averageSitesPerProvince() {
      if (!this.provincesWithSites) return 0;
      return Math.round(this.totalRegisteredSites / this.provincesWithSites);
    },
  },

  async mounted() {
    try {
      this.profile = await AuthService.getMe();
    } catch (error) {
      console.error("មិនអាចទាញយកព័ត៌មានគណនីបានទេ៖", error);
    }

    if (this.$route.path === "/admin-dashboard") {
      await this.loadDashboardInventory();
    }
  },

  methods: {
    async loadDashboardInventory() {
      this.dashboardLoading = true;
      this.dashboardError = "";

      try {
        const records = await HistoricalSiteService.GetAll();
        this.dashboardSites = Array.isArray(records) ? records : [];
      } catch (error) {
        console.error("មិនអាចទាញយកទិន្នន័យសារពើភណ្ឌសម្រាប់ផ្ទាំងគ្រប់គ្រងបានទេ៖", error);
        this.dashboardSites = [];
        this.dashboardError =
          "មិនអាចទាញយកស្ថិតិសារពើភណ្ឌបានទេ។ សូមផ្ទុកឡើងវិញ ឬពិនិត្យសិទ្ធិចូលប្រើរបស់អ្នក។";
      } finally {
        this.dashboardLoading = false;
      }
    },

    formatCount(value) {
      return new Intl.NumberFormat().format(Number(value) || 0);
    },

    provinceBarWidth(count) {
      const maxCount = Math.max(
        1,
        ...this.provinceStats.map((province) => province.count)
      );
      return `${Math.max(2, (count / maxCount) * 100)}%`;
    },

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

/* Historical site totals and provincial distribution */
.dashboard-page-title {
  padding: 0 14px 4px;
  margin: 0 0 6px;
  border-bottom: 1px solid #dfe3e8;
}
.dashboard-page-title h2 {
  color: #263238;
  font-size: 1.35rem;
  line-height: 1.35;
  font-weight: 700;
}
.dashboard-overview {
  padding: 0 14px 0;
  margin-top: 0;
}
.dashboard-section-heading {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-top: 0;
  margin-bottom: 8px;
}
.dashboard-data-caption {
  color: #64748b;
  font-size: .75rem;
}
.dashboard-total-card {
  display: flex;
  align-items: center;
  gap: 15px;
  min-height: 88px;
  height: 100%;
  padding: 12px 14px;
  border: 1px solid #e8edf2;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 3px 12px rgba(15, 23, 42, .045);
}
.dashboard-total-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 46px;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  color: #1d4ed8;
  background: #eff6ff;
  font-size: 20px;
}
.province-total-icon {
  color: #0f766e;
  background: #f0fdfa;
}
.record-total-icon {
  color: #7c3aed;
  background: #f5f3ff;
}
.dashboard-total-label {
  color: #64748b;
  font-size: .8rem;
  font-weight: 600;
}
.dashboard-total-value {
  margin-top: 2px;
  color: #1e293b;
  font-size: 1.7rem;
  font-weight: 750;
  line-height: 1.2;
}
.dashboard-total-note {
  margin-top: 4px;
  color: #94a3b8;
  font-size: .7rem;
}
.province-chart-panel {
  padding: 14px 16px;
  border: 1px solid #e8edf2;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 3px 12px rgba(15, 23, 42, .045);
}
.province-chart-total {
  padding: 6px 10px;
  border-radius: 7px;
  color: #334155;
  background: #f1f5f9;
  font-size: .78rem;
  font-weight: 650;
}
.province-chart-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
  padding: 4px 2px;
}
.province-chart-row {
  display: grid;
  grid-template-columns: minmax(115px, 190px) minmax(80px, 1fr) 58px;
  align-items: center;
  gap: 12px;
}
.province-chart-name {
  overflow: hidden;
  color: #475569;
  font-size: .78rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.province-chart-track {
  height: 13px;
  overflow: hidden;
  border-radius: 99px;
  background: #eef2f7;
}
.province-chart-bar {
  height: 100%;
  min-width: 3px;
  border-radius: 99px;
  background: linear-gradient(90deg, #3b82f6, #60a5fa);
  transition: width .3s ease;
}
.province-chart-count {
  color: #334155;
  font-size: .78rem;
  font-weight: 700;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.province-chart-empty {
  display: flex;
  min-height: 130px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: .82rem;
}
.province-chart-empty i {
  font-size: 1.6rem;
}
.province-chart-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-top: 15px;
  padding-top: 12px;
  border-top: 1px solid #eef2f6;
  color: #94a3b8;
  font-size: .72rem;
}
@media (max-width: 767.98px) {
  .dashboard-page-title { padding: 0 4px 4px; margin-bottom: 5px; }
  .dashboard-page-title h2 { font-size: 1.2rem; }
  .dashboard-overview { padding: 0 4px 0; }
  .province-chart-panel { padding: 14px; }
  .province-chart-row {
    grid-template-columns: minmax(95px, 125px) minmax(55px, 1fr) 45px;
    gap: 8px;
  }
}

/* Site inventory workflow summary */
.workflow-overview {
  padding: 8px 14px 4px;
}
.workflow-summary-card {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 88px;
  height: 100%;
  padding: 12px 14px;
  border: 1px solid #e8edf2;
  border-left: 4px solid #94a3b8;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 3px 12px rgba(15, 23, 42, .045);
}
.workflow-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  border-radius: 11px;
  background: #f1f5f9;
  color: #475569;
  font-size: 19px;
}
.workflow-card-label {
  color: #64748b;
  font-size: .82rem;
  font-weight: 600;
}
.workflow-card-value {
  margin-top: 2px;
  color: #1e293b;
  font-size: 1.65rem;
  font-weight: 700;
  line-height: 1.2;
}
.workflow-card-note {
  margin-top: 4px;
  color: #94a3b8;
  font-size: .72rem;
}
.workflow-submitted { border-left-color: #3b82f6; }
.workflow-reviewed { border-left-color: #d97706; }
.workflow-approved { border-left-color: #16a34a; }
.workflow-returned { border-left-color: #dc6b6b; }
.workflow-preview-note {
  padding: 10px 13px;
  border: 1px dashed #d7dee7;
  border-radius: 8px;
  color: #64748b;
  background: rgba(248, 250, 252, .8);
  font-size: .78rem;
}
@media (max-width: 767.98px) {
  .workflow-overview { padding: 7px 4px 2px; }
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
  padding: 8px 12px;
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
    padding: 8px;
  }
}
</style>

