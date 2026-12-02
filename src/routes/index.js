import { createRouter, createWebHistory } from "vue-router";

// import Home from "@/pages/Home.vue"
// import About from "@/pages/About.vue"
// import Deals from '@/pages/Historical_Sites.vue'
// import Contact from "@/pages/Museum.vue"
// import Login from "@/pages/Event.vue"
// import Signup from '@/pages/Arts.vue'

import Home from "@/pages/Home.vue";
import Historical_Sites from "@/pages/Historical_Sites.vue";
import Museum from "@/pages/Museum.vue";
import Museum_Detail from "@/components/Museum_Detail.vue";
import Event from "@/pages/Event.vue";
import Arts from "@/pages/Arts.vue";
import About from "@/pages/About.vue";
import DetailN from "@/components/DetailN.vue";
import DetailTS from "@/components/DetailTS.vue";
import DetailCE from "@/components/DetailCE.vue";
import DetailSM from "@/components/DetailSM.vue";
import Musical from "@/components/Musical.vue";
import Theater from "@/components/Theater.vue";
import DetailWF from "@/components/DetailWF.vue";
import DetailBB from "@/components/DetailBB.vue";
import DetailKNY from "@/components/DetailKNY.vue";
import AdminLogin from "@/pages/AdminLogin.vue";
import AdminDashboard from "@/pages/AdminDashboard.vue";
import PageNotFound from "@/components/PageNotFound.vue";
import HistoricalSiteAdmin from "@/components/admin/HistoricalSiteAdmin.vue";
import Dashboard from "@/components/admin/Dashboard.vue";
import Historical_Site_Detail from "@/components/Historical_Site_Detail.vue";
import MissingArtefactAdmin from "@/components/admin/MissingArtefactAdmin.vue";
import ReturnedArtefactAdmin from "@/components/admin/ReturnedArtefactAdmin.vue";
import { AuthService } from "@/services/auth.service";
import { useToast } from "vue-toast-notification";
import HistoryTimeline from "@/pages/HistoryTimeline.vue";
import ReturnedObject from "@/pages/ReturnedObject.vue";

const $toast = useToast();

const routes = [
  { path: "/", component: Home },
  {
    path: "/historical_sites",
    name: "historical_sites",
    component: Historical_Sites,
  },
  {
    path: "/historical_sites/detail/:id",
    name: "historical_sites_detail",
    component: Historical_Site_Detail,
  },
  { path: "/museum",
    name: "museum",
    component: Museum,
  },
  {
    path:"/museum/detail/:id",
    name:"museum_detail",
    component: Museum_Detail,
  },

  { path: "/event", component: Event },
  { path: "/arts", component: Arts },
  { path: "/about", component: About },
  { path: "/detailn", component: DetailN },
  { path: "/detailts", component: DetailTS },
  { path: "/detailce", component: DetailCE },
  { path: "/detailsm", component: DetailSM },
  { path: "/musical", component: Musical },
  { path: "/theater", component: Theater },
  { path: "/water_festival", component: DetailWF },
  { path: "/pchum_ben", component: DetailBB },
  { path: "/khmer_new_year", component: DetailKNY },
  { path: "/history_timeline", component: HistoryTimeline },
  { path: "/returned_object", component: ReturnedObject },
  { path: "/admin-login", name: "admin-login", component: AdminLogin },
  {
    path: "/admin-dashboard",
    name: "admin-dashboard",
    component: AdminDashboard,
    meta: { requiresAuth: true },
    children: [
      {
        path: "", // This works fine as the default route
        name: "dashboard",
        component: Dashboard,
      },
      {
        path: "historical-site",
        name: "historical-site",
        component: HistoricalSiteAdmin,
        meta: {
          anyPermissions: [
            "site.register",
            "site.review",
            "site.approve",
            "site.manage",
          ],
        },
      },
      {
        path: "missing-artefact", // Change this to a relative path
        name: "missing-artefact",
        component: MissingArtefactAdmin,
      },
      {
        path: "returned-artefact", // Change this to a relative path
        name: "returned-artefact",
        component: ReturnedArtefactAdmin,
      }
    ],
  },
  {
    path: "/:pathMatch(.*)*", // Catch-all route for undefined paths
    name: "404",
    component: PageNotFound,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to, from, next) => {
  const requiresAuth = to.matched.some(
    (record) => record.meta.requiresAuth
  );

  const token = localStorage.getItem("authToken");

  if (requiresAuth || to.path === "/admin-login") {
    if (!token || AuthService.isTokenExpired()) {
      AuthService.logout();

      if (requiresAuth) {
        $toast.error("Please log in to continue.", {
          position: "top-right",
        });

        return next("/admin-login");
      }

      return next();
    }

    try {
      const profile = await AuthService.getMe();

      if (to.path === "/admin-login") {
        return next("/admin-dashboard");
      }

      const requiredPermissions = to.meta.anyPermissions;

      if (
        requiredPermissions &&
        !["administrator", "registrar"].includes(profile.role)
      ) {
        const ROLE_PERMISSIONS = {
          registrar: ["site.register"],
          reviewer: ["site.review", "site.approve"],
          administrator: [
            "site.register",
            "site.review",
            "site.approve",
            "site.manage",
          ],
          management: [],
        };

        const userPermissions = [
          ...(ROLE_PERMISSIONS[profile.role] || []),
          ...(profile.permissions || []),
        ];

        const hasPermission = requiredPermissions.some(
          (permission) => userPermissions.includes(permission)
        );

        if (!hasPermission) {
          $toast.error("You do not have permission to access this page.", {
            position: "top-right",
          });

          return next("/admin-dashboard");
        }

        if (!hasPermission) {
          $toast.error("You do not have permission to access this page.", {
            position: "top-right",
          });

          return next("/admin-dashboard");
        }
      }

      return next();
    } catch (error) {
      AuthService.logout();

      if (requiresAuth) {
        return next("/admin-login");
      }

      return next();
    }
  }

  return next();
});

export default router;
