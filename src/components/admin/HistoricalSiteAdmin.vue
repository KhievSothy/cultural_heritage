<template>
  <div class="hs-page container-fluid">
    <div class="hs-page-heading">
      <div>
        <h2 class="hs-page-title">បញ្ជីបុរាណស្ថាន</h2>
        <p class="hs-page-subtitle">គ្រប់គ្រង និងស្វែងរកទិន្នន័យបុរាណស្ថាន</p>
      </div>

  <button
    class="btn btn-primary hs-create-btn"
    data-bs-toggle="modal"
    data-bs-target="#hsModal"
    id="btnOpenModal"
    @click="ClearModal()"
  >
    <i class="fa-solid fa-plus"></i> បង្កើតថ្មី
  </button>

    </div>

  <!-- ADVANCED SEARCH -->
  <section class="card border-0 shadow-sm my-3 hs-search-card">
    <div class="card-header bg-light d-flex justify-content-between align-items-center py-2">
      <div>
        <strong><i class="fa-solid fa-magnifying-glass me-2"></i>ស្វែងរកបុរាណស្ថាន</strong>
      </div>
      <button
        type="button"
        class="btn btn-sm btn-outline-secondary"
        @click="showAdvancedSearch = !showAdvancedSearch"
      >
        {{ showAdvancedSearch ? "លាក់" : "បង្ហាញ" }}
        <i :class="showAdvancedSearch ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down'"></i>
      </button>
    </div>

    <div v-if="showAdvancedSearch" class="card-body py-3">
      <div class="row g-2">
        <div class="col-12 col-md-6 col-lg-4">
          <label class="form-label small mb-1">ពាក្យគន្លឹះ / Keyword</label>
          <input
            v-model.trim="searchFilters.keyword"
            type="search"
            name="historical-site-keyword"
            class="form-control form-control-sm"
            placeholder="លេខចុះបញ្ជី, ឈ្មោះ, IK Number, ទីតាំង..."
            autocomplete="off"
          />
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <label class="form-label small mb-1">ខេត្ត/រាជធានី</label>
          <select v-model="searchFilters.province" class="form-select form-select-sm">
            <option value="">គ្រប់ខេត្ត/រាជធានី</option>
            <option v-for="province in availableProvinces" :key="province" :value="province">
              {{ province }}
            </option>
          </select>
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <label class="form-label small mb-1">ប្រភេទស្ថានីយ</label>
          <select v-model="searchFilters.category" class="form-select form-select-sm">
            <option value="">គ្រប់ប្រភេទ</option>
            <option v-for="item in reference_categories" :key="item._id" :value="item.code">
              {{ item.name_kh }}
            </option>
          </select>
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <label class="form-label small mb-1">ចំណាត់ថ្នាក់ស្ថានីយ</label>
          <select v-model="searchFilters.type" class="form-select form-select-sm">
            <option value="">គ្រប់ចំណាត់ថ្នាក់</option>
            <option
              v-for="item in reference_types.filter(type => !searchFilters.category || type.parent_code === searchFilters.category)"
              :key="item._id"
              :value="item.code"
            >
              {{ item.name_kh }}
            </option>
          </select>
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <label class="form-label small mb-1">សម័យកាល</label>
          <select v-model="searchFilters.period" class="form-select form-select-sm">
            <option value="">គ្រប់សម័យកាល</option>
            <option v-for="item in reference_periods" :key="item._id" :value="item.code">
              {{ item.name_kh }}
            </option>
          </select>
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <label class="form-label small mb-1">រចនាបថ</label>
          <select v-model="searchFilters.style" class="form-select form-select-sm">
            <option value="">គ្រប់រចនាបថ</option>
            <option v-for="item in reference_styles" :key="item._id" :value="item.code">
              {{ item.name_kh }}
            </option>
          </select>
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <label class="form-label small mb-1">ស្ថានភាពដំណើរការ</label>
          <select v-model="searchFilters.status" class="form-select form-select-sm">
            <option value="">ទាំងអស់</option>
            <option value="enabled">បើកដំណើរការ</option>
            <option value="disabled">បិទដំណើរការ</option>
          </select>
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <label class="form-label small mb-1">ស្ថានភាពត្រួតពិនិត្យ / Workflow Status</label>
          <select v-model="searchFilters.workflowStatus" class="form-select form-select-sm">
            <option value="">គ្រប់ស្ថានភាព</option>
            <option value="not_set">មិនទាន់កំណត់</option>
            <option value="submitted">បានដាក់ស្នើ</option>
            <option value="reviewed">បានពិនិត្យ</option>
            <option value="approved">បានអនុម័ត</option>
            <option value="returned">ត្រឡប់ឱ្យកែសម្រួល</option>
          </select>
        </div>

        <div class="col-12 d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2">
          <small class="text-muted">
            បង្ហាញ {{ filteredHistoricalSites.length }} / {{ historical_site_data.length }} ស្ថានីយ
          </small>
          <div class="d-flex flex-wrap gap-2">
            <button
              type="button"
              class="btn btn-sm btn-success"
              :disabled="filteredHistoricalSites.length === 0"
              @click="exportFilteredToExcel"
            >
              <i class="fa-solid fa-file-excel me-1"></i> Export Excel
            </button>
            <button type="button" class="btn btn-sm btn-outline-secondary" @click="clearSearchFilters">
              <i class="fa-solid fa-rotate-left me-1"></i> សម្អាតឡើងវិញ
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="hs-table-wrap">
  <div class="table-responsive">
  <table class="table table-hover align-middle hs-table">
    <thead>
      <tr>
        <th scope="col">No</th>
        <th scope="col">លេខចុះបញ្ជី</th>
        <th scope="col">ឈ្មោះ (Khmer)</th>
        <th scope="col">ប្រភេទស្ថានីយ</th>
        <th scope="col">ខេត្ត/រាជធានី</th>
        <th scope="col">កាលបរិច្ឆេទចុះបញ្ជី</th>
        <th scope="col">ស្ថានភាពត្រួតពិនិត្យ</th>
        <th class="text-center" scope="col">បើកដំណើរការ</th>
        <th scope="col">Action</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="(item, index) in filteredHistoricalSites"
        :key="item._id"
      >
        <th scope="row">{{ index + 1 }}</th>

        <td>{{ item.site_number }}</td>

        <td>{{ item.title_kh || "-" }}</td>

        <td>{{ getCategoryName(item.category_site_kh) }}</td>

        <td>{{ item.province_kh || "-" }}</td>

        <td class="text-nowrap">{{ formatRegisteredDate(item.registered_date) }}</td>

        <td>
          <span class="badge workflow-status-badge" :class="workflowStatusClass(item)">
            <i :class="workflowStatusIcon(item)" class="me-1"></i>
            {{ workflowStatusLabel(item) }}
          </span>
        </td>

        <td class="text-center">
          <span
            v-if="item.is_enable"
            class="badge text-bg-success"
          >
            បើក
          </span>

          <span
            v-else
            class="badge text-bg-danger"
          >
            បិទ
          </span>
        </td>

        <td>
          <button
            class="btn btn-warning btn-sm"
            data-bs-toggle="modal"
            data-bs-target="#hsModal"
            @click="Edit(item._id)"
          >
            កែប្រែ
          </button>

          <button
            class="btn btn-danger btn-sm"
            @click="Delete(item._id)"
            style="margin-left: 5px"
          >
            លុប
          </button>
        </td>
      </tr>
      <tr v-if="filteredHistoricalSites.length === 0">
        <td colspan="9" class="text-center text-muted py-4">
          មិនមានទិន្នន័យត្រូវនឹងលក្ខខណ្ឌស្វែងរកទេ។
        </td>
      </tr>
    </tbody>
  </table>
  </div>
  </div>

  <!-- =========================
       MODAL
  ========================== -->

  <div
    class="modal fade"
    id="hsModal"
    data-bs-backdrop="static"
    data-bs-keyboard="false"
    tabindex="-1"
    aria-labelledby="hsLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered hs-modal-wide">
      <div class="modal-content">

        <!-- HEADER -->
        <div class="modal-header">
          <h1 class="modal-title fs-5" id="hsLabel">
            {{ isEditing ? "កែប្រែ" : "បង្កើត" }}
            ទិន្នន័យ
          </h1>

          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
            @click="clearForm()"
          ></button>
        </div>

        <!-- BODY -->
        <div class="modal-body">

          <!-- WORKFLOW STATUS PREVIEW: display only until backend workflow is implemented -->
          <section class="workflow-detail-panel mb-3">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h6 class="mb-1 fw-bold">ដំណើរការត្រួតពិនិត្យ និងអនុម័ត</h6>
                <small class="text-muted">Submission and approval workflow</small>
              </div>
              <span class="badge workflow-status-badge" :class="workflowStatusClass(currentWorkflowItem)">
                {{ workflowStatusLabel(currentWorkflowItem) }}
              </span>
            </div>

            <div class="workflow-steps">
              <div class="workflow-step" :class="{ 'is-complete': workflowStepReached(currentWorkflowItem, 'submitted') }">
                <span class="workflow-step-dot"><i class="fa-solid fa-paper-plane"></i></span>
                <span class="workflow-step-label">Submitted</span>
              </div>
              <div class="workflow-step-line" :class="{ 'is-complete': workflowStepReached(currentWorkflowItem, 'reviewed') }"></div>
              <div class="workflow-step" :class="{ 'is-complete': workflowStepReached(currentWorkflowItem, 'reviewed') }">
                <span class="workflow-step-dot"><i class="fa-solid fa-clipboard-check"></i></span>
                <span class="workflow-step-label">Reviewed</span>
              </div>
              <div class="workflow-step-line" :class="{ 'is-complete': workflowStepReached(currentWorkflowItem, 'approved') }"></div>
              <div class="workflow-step" :class="{ 'is-complete': workflowStepReached(currentWorkflowItem, 'approved') }">
                <span class="workflow-step-dot"><i class="fa-solid fa-circle-check"></i></span>
                <span class="workflow-step-label">Approved</span>
              </div>
            </div>

            <div class="workflow-detail-hint">
              <i class="fa-solid fa-circle-info me-1"></i>
              Workflow actions and approval locking will be connected in the next implementation phase.
            </div>
          </section>

          <!-- =========================
               BASIC INFORMATION
          ========================== -->

          <h5 class="mb-3">ព័ត៌មានទូទៅ</h5>

          <div class="row">

            <!-- Site Number -->
            <div class="col-md-4 mb-3">
              <label class="form-label">
                លេខសម្គាល់ទីតាំង
              </label>

              <input
                type="text"
                v-model="site_number"
                class="form-control"
              />
            </div>

            <!-- Original Access identifiers (preserve source values) -->

            <!-- Khmer Title -->
            <div class="col-md-4 mb-3">
              <label class="form-label">
                ឈ្មោះ (Khmer) *
              </label>

              <input
                type="text"
                v-model="title_kh"
                class="form-control"
              />
            </div>

            <!-- English Title -->
            <div class="col-md-4 mb-3">
              <label class="form-label">
                ឈ្មោះ (English) *
              </label>

              <input
                type="text"
                v-model="title_en"
                class="form-control"
              />
            </div>
            <!-- Registered Date -->
            <div class="col-md-4 mb-3">
              <label class="form-label">
                កាលបរិច្ឆេទចុះបញ្ជី
              </label>

              <input
                type="date"
                v-model="registered_date"
                class="form-control"
              />
            </div>

                    <!-- IK Number -->
            <div class="col-md-8 mb-3">
              <label class="form-label">
                លេខយោងចាស់
              </label>

              <input
                type="text"
                v-model="ik_number"
                class="form-control"
              />
            </div>
          
          </div>
          <!-- =========================
               SITE CLASSIFICATION
          ========================== -->

          <h5 class="mt-3 mb-3">
            ប្រភេទ និងចំណាត់ថ្នាក់ស្ថានីយ
          </h5>

          <div class="row">

            
            <!-- Category -->
            <div class="col-md-6 mb-3">
              <label class="form-label">
                ប្រភេទបុរាណស្ថាន
              </label>

              <select
                v-model="category_site_kh"
                class="form-control"
                @change="onCategoryChange"
              >
                <option value="">
                  មិនទាន់កំណត់
                </option>

                <!-- Preserve legacy unknown value when editing old records -->
                <option
                  v-if="category_site_kh === 'Unknown_cat_site'"
                  value="Unknown_cat_site"
                >
                  មិនទាន់កំណត់ (ទិន្នន័យចាស់)
                </option>

                <option
                  v-for="item in reference_categories"
                  :key="item._id"
                  :value="item.code"
                >
                  {{ item.name_kh }}
                </option>
              </select>
            </div>

            
            <!-- Type -->
            <div class="col-md-6 mb-3">
              <label class="form-label">
                Classified បុរាណស្ថាន
              </label>

              <select
                v-model="type_of_site_kh"
                class="form-control"
                :disabled="!category_site_kh || category_site_kh === 'Unknown_cat_site'"
              >
                <option value="">
                  មិនទាន់កំណត់
                </option>

                <!-- Preserve legacy unknown value when editing old records -->
                <option
                  v-if="type_of_site_kh === 'Unknown_type_site'"
                  value="Unknown_type_site"
                >
                  មិនទាន់កំណត់ (ទិន្នន័យចាស់)
                </option>

                <option
                  v-for="item in reference_types.filter(
                    type => type.parent_code === category_site_kh
                  )"
                  :key="item._id"
                  :value="item.code"
                >
                  {{ item.name_kh }}
                </option>
              </select>
            </div>
            <div class="col-md-12 mb-3">
              <label class="form-label">Site Remark / សម្គាល់បុរាណស្ថាន</label>
              <textarea v-model="Site_Remark" class="form-control" rows="2"></textarea>
            </div>
          </div>


          <!-- =========================
               LOCATION
          ========================== -->

          <h5 class="mt-3 mb-3">
            ទីតាំងបុរាណស្ថាន
          </h5>

          <div class="row">

            <!-- Province -->
            <div class="col-md-6 mb-3">
              <label class="form-label">
                រាជធានី/ខេត្ត
              </label>

              <select
                v-model="province"
                @change="onProvinceChange"
                class="form-select"
                required
              >
                <option value="">ជ្រើសរើសរាជធានី/ខេត្ត</option>
                <option
                  v-for="item in provinceOptions"
                  :key="item._id || item.code"
                  :value="item.code"
                >
                  {{ item.name_km }} ({{ item.name_en }})
                </option>
              </select>
            </div>         
            
            <!-- District -->
            <div class="col-md-6 mb-3">
              <label class="form-label">ស្រុក/ខណ្ឌ</label>
              <select
                v-model="districtCode"
                @change="onDistrictChange"
                class="form-select"
                :disabled="!province || loadingDistricts"
              >
                <option value="">{{ loadingDistricts ? "កំពុងផ្ទុក..." : "ជ្រើសរើសស្រុក/ខណ្ឌ" }}</option>
                <option
                  v-if="districtCode === '__legacy__'"
                  value="__legacy__"
                >{{ district_kh }} (ទិន្នន័យចាស់)</option>
                <option v-for="item in districtOptions" :key="item.code" :value="item.code">
                  {{ item.name_kh }}{{ item.name_en ? ` (${item.name_en})` : "" }}
                </option>
              </select>
            </div>

            <!-- Commune -->
            <div class="col-md-6 mb-3">
              <label class="form-label">ឃុំ/សង្កាត់</label>
              <select
                v-model="communeCode"
                @change="onCommuneChange"
                class="form-select"
                :disabled="!districtCode || districtCode === '__legacy__' || loadingCommunes"
              >
                <option value="">{{ loadingCommunes ? "កំពុងផ្ទុក..." : "ជ្រើសរើសឃុំ/សង្កាត់" }}</option>
                <option v-if="communeCode === '__legacy__'" value="__legacy__">
                  {{ commune_kh }} (ទិន្នន័យចាស់)
                </option>
                <option v-for="item in communeOptions" :key="item.code" :value="item.code">
                  {{ item.name_kh }}{{ item.name_en ? ` (${item.name_en})` : "" }}
                </option>
              </select>
            </div>

            <!-- Village -->
            <div class="col-md-6 mb-3">
              <label class="form-label">ភូមិ</label>
              <select
                v-model="villageCode"
                @change="onVillageChange"
                class="form-select"
                :disabled="!communeCode || communeCode === '__legacy__' || loadingVillages"
              >
                <option value="">{{ loadingVillages ? "កំពុងផ្ទុក..." : "ជ្រើសរើសភូមិ" }}</option>
                <option v-if="villageCode === '__legacy__'" value="__legacy__">
                  {{ village_kh }} (ទិន្នន័យចាស់)
                </option>
                <option v-for="item in villageOptions" :key="item.code" :value="item.code">
                  {{ item.name_kh }}{{ item.name_en ? ` (${item.name_en})` : "" }}
                </option>
              </select>
            </div>

          </div>


          <!-- =========================
               RELIGION AND SITE MATERIAL
          ========================== -->
          <h5 class="mt-3 mb-3">សាសនា និងវត្ថុធាតុ</h5>
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Religion / សាសនា</label>
              <input type="text" v-model="Religion" class="form-control" />
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Site Medium / វត្ថុធាតុ</label>
              <div class="position-relative w-100">
                <button
                  type="button"
                  class="form-select text-start"
                  :aria-expanded="showSiteMediumDropdown ? 'true' : 'false'"
                  @click.stop="showSiteMediumDropdown = !showSiteMediumDropdown"
                >
                  <span v-if="site_medium.length">
                    {{ site_medium.join(", ") }}
                  </span>
                  <span v-else class="text-muted">
                    Select materials / ជ្រើសរើសវត្ថុធាតុ
                  </span>
                </button>
                <div
                  v-if="showSiteMediumDropdown"
                  class="border rounded bg-white shadow-sm p-2 mt-1 w-100"
                  style="position: absolute; top: 100%; left: 0; z-index: 1055; max-height: 260px; overflow-y: auto;"
                  @click.stop
                >
                  <label
                    v-for="option in siteMediumOptionsForDisplay"
                    :key="option.value"
                    class="form-check py-1 mb-1"
                  >
                    <input
                      class="form-check-input"
                      type="checkbox"
                      :value="option.value"
                      v-model="site_medium"
                    />
                    <span class="form-check-label">{{ option.label }}</span>
                  </label>
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-secondary w-100 mt-2"
                    @click="showSiteMediumDropdown = false"
                  >
                    Done / រួចរាល់
                  </button>
                </div>
              </div>
              <small class="form-text text-muted">
                Select all applicable materials / ជ្រើសរើសវត្ថុធាតុទាំងអស់ដែលពាក់ព័ន្ធ
              </small>
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Religion Description</label>
              <textarea v-model="Religion_Description" class="form-control" rows="3"></textarea>
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Site Medium Description</label>
              <textarea v-model="site_medium_Description" class="form-control" rows="3"></textarea>
            </div>
          </div>

          <!-- =========================
               COORDINATES
          ========================== -->

          <h5 class="mt-3 mb-3">
            និយាមកា
          </h5>

          <div class="row">

            <div class="col-md-4 mb-3">

              <label class="form-label">
                ប្រព័ន្ធនិយាមកា
              </label>

              <input
                type="text"
                v-model="coordinate_system"
                class="form-control"
                placeholder="ឧ. UTM"
              />

            </div>

            <div class="col-md-4 mb-3">

              <label class="form-label">
                UTM X
              </label>

              <input
                type="number"
                step="any"
                v-model.number="utm_x"
                class="form-control"
              />

            </div>

            <div class="col-md-4 mb-3">

              <label class="form-label">
                UTM Y
              </label>

              <input
                type="number"
                step="any"
                v-model.number="utm_y"
                class="form-control"
              />

            </div>

          </div>


          <!-- =========================
               HISTORICAL INFORMATION
          ========================== -->

          <h5 class="mt-3 mb-3">
            ប្រវត្តិបុរាណស្ថាន
          </h5>

          <div class="row">

            <!-- Period -->
            <div class="col-md-6 mb-3">

              <label class="form-label">
                កាលបរិច្ឆេទ/សម័យ
              </label>

              <select v-model="period" class="form-control">
                <option value="">សូមជ្រើសរើសសម័យ</option>

                <option
                  v-if="period && !reference_periods.some(item => item.code === period)"
                  :value="period"
                >
                  {{ period }} (ទិន្នន័យចាស់)
                </option>

                <option
                  v-for="item in reference_periods"
                  :key="item._id"
                  :value="item.code"
                >
                  {{ item.name_kh }}
                </option>
              </select>

            </div>

            <!-- Style -->
            <div class="col-md-6 mb-3">

              <label class="form-label">
                រចនាបថ
              </label>

              <select v-model="style" class="form-control">
                <option value="">សូមជ្រើសរើសរចនាបថ</option>

                <option
                  v-if="style && !reference_styles.some(item => item.code === style)"
                  :value="style"
                >
                  {{ style }} (ទិន្នន័យចាស់)
                </option>

                <option
                  v-for="item in reference_styles"
                  :key="item._id"
                  :value="item.code"
                >
                  {{ item.name_kh }}
                </option>
              </select>

            </div>

            <!-- Original Access period/style reference fields -->

            <!-- Property Code -->

            <!-- Inscription Number -->
            <div class="col-md-6 mb-3">

              <label class="form-label">
                លេខសិលាចារឹក
              </label>

              <input
                type="text"
                v-model="inscription_number"
                class="form-control"
              />

            </div>
            <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">ព័ត៌មានទូទៅអំពីវត្ថុបុរាណនៅបុរាណស្ថាន</label>
              <textarea v-model="Artifact_Description" class="form-control" rows="4"></textarea>
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">ពិពណ៌នាបន្ថែមអំពីសម័យកាល និងរចនាបថ</label>
              <textarea v-model="Period_Style_Description" class="form-control" rows="4"></textarea>
            </div>
            <!-- Reference -->
            <div class="col-md-12 mb-3">

              <label class="form-label">
                ឯកសារយោង
              </label>

              <input
                type="text"
                v-model="refernce"
                class="form-control"
              />

            </div>
            <div class="col-md-12 mb-3">
              <label class="form-label">Name of Team Work / ឈ្មោះក្រុមការងារ</label>
              <input type="text" v-model="Name_of_Team_work" class="form-control" />
            </div>
          </div>
           
        </div>


          <h5 class="mt-3 mb-3">ការចុះពិនិត្យ និងឯកសារគាំទ្រ</h5>
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Check Date / កាលបរិច្ឆេទចុះពិនិត្យ</label>
              <input type="date" v-model="Check_Date" class="form-control" />
            </div>
            <div class="col-md-3 mb-3">
              <label class="form-label d-block">Measurement / មានឯកសារវាស់វែង</label>
              <div class="form-check form-switch mt-2">
                <input class="form-check-input" type="checkbox" v-model="Measurement" />
              </div>
            </div>
            <div class="col-md-3 mb-3">
              <label class="form-label d-block">Certificate / មានវិញ្ញាបនបត្រ</label>
              <div class="form-check form-switch mt-2">
                <input class="form-check-input" type="checkbox" v-model="Certificate" />
              </div>
            </div>
          </div>

          <!-- =========================
               DESCRIPTION
          ========================== -->

          <h5 class="mt-3 mb-3">
            ការពិពណ៌នា
          </h5>

          <div class="row">

            <div class="col-md-6 mb-3">

              <label class="form-label">
                ការពិពណ៌នា (Khmer) *
              </label>

              <textarea
                class="form-control"
                v-model="desc_kh"
                rows="10"
              ></textarea>

            </div>

            <div class="col-md-6 mb-3">

              <label class="form-label">
                ការពិពណ៌នា (English)
              </label>

              <textarea
                class="form-control"
                v-model="desc_en"
                rows="10"
              ></textarea>

            </div>

          </div>

          <!-- =========================
               ENABLE
          ========================== -->

          <div class="row mt-3">

            <div class="col-md-12">

              <label class="form-label">
                បើកដំណើរការ
              </label>

              <div class="form-check form-switch">

                <input
                  class="form-check-input"
                  type="checkbox"
                  role="switch"
                  v-model="is_enable"
                  style="padding: 10px 20px"
                />

              </div>

            </div>

          </div>

          <!-- =========================
               PHOTOGRAPHS (kept at bottom)
          ========================== -->
          <hr class="my-4" />
          <h5 class="mb-3">រូបភាព និងឯកសារភ្ជាប់</h5>
          <div class="row">
            <div class="col-6 col-md-3 col-xl-2 mb-3" v-for="(item, index) in images" :key="index">
              <button
                v-if="item.preview"
                type="button"
                class="site-image-open p-0 border-0 bg-transparent w-100 mb-2"
                @click="openImageViewer(item.preview, index)"
                title="View full-size photo"
                aria-label="View full-size photo"
              >
                <img :src="item.preview" class="site-image-preview rounded" alt="Site photo" />
              </button>
              <div v-else class="site-image-placeholder mb-2">
                <i class="fa-regular fa-image"></i>
                <small>មិនទាន់មានរូបភាព</small>
              </div>
              <input type="file" accept="image/*" @change="handleFileUpload($event, index)" class="form-control form-control-sm mb-2" />
              <button type="button" @click="removeImage(index)" class="btn btn-outline-danger btn-sm w-100">លុបរូប</button>
            </div>
          </div>
          <button type="button" @click="addMoreImage" class="btn btn-outline-primary btn-sm">+ បន្ថែមរូបភាព</button>

        </div>


        <!-- FOOTER -->
        <div class="modal-footer">

          <button
            type="button"
            class="btn btn-secondary"
            data-bs-dismiss="modal"
            id="btnCloseModal"
            @click="clearForm()"
          >
            បិទ
          </button>

          <button
            type="button"
            class="btn btn-primary"
            @click="submitForm"
          >
            {{ isEditing ? "កែប្រែ" : "បង្កើត" }}
          </button>

        </div>

      </div>
    </div>
  </div>

  <!-- FULL-SIZE PHOTO VIEWER -->
  <div
    v-if="imageViewerSrc"
    class="site-image-viewer"
    @click.self="closeImageViewer"
    @keydown.esc="closeImageViewer"
    @keydown.left.prevent="showPreviousImage"
    @keydown.right.prevent="showNextImage"
    tabindex="0"
    ref="imageViewer"
  >
    <button
      type="button"
      class="site-image-viewer-close"
      @click="closeImageViewer"
      aria-label="Close photo viewer"
      title="Close"
    >
      &times;
    </button>

    <button
      type="button"
      class="site-image-viewer-nav site-image-viewer-prev"
      @click.stop="showPreviousImage"
      :disabled="availableViewerImages.length < 2"
      aria-label="Previous photo"
      title="Previous photo (Left arrow)"
    >
      &#10094;
    </button>

    <img :src="imageViewerSrc" class="site-image-viewer-img" alt="Full-size site photo" />

    <button
      type="button"
      class="site-image-viewer-nav site-image-viewer-next"
      @click.stop="showNextImage"
      :disabled="availableViewerImages.length < 2"
      aria-label="Next photo"
      title="Next photo (Right arrow)"
    >
      &#10095;
    </button>

    <div class="site-image-viewer-counter">
      {{ availableViewerImages.length ? imageViewerIndex + 1 : 0 }} / {{ availableViewerImages.length }}
    </div>
  </div>
  </div>
</template>


<script>
import { HistoricalSiteService } from "@/services/historical_site.service";
import apiClient from "@/services/apiClient";
import * as XLSX from "xlsx";
import environment from "../../environments/environment";
import { ReferenceDataService } from "@/services/reference_data.service";

export default {
  watch: {
    "$i18n.locale"(newLocale) {
      this.current_lang = newLocale;
    },
  },

  data() {
    return {
      // =========================
      // DATA
      // =========================

      historical_site_data: [],
      showAdvancedSearch: false,
      searchFilters: {
        keyword: "",
        province: "",
        category: "",
        type: "",
        period: "",
        style: "",
        status: "",
        workflowStatus: "",
      },
      reference_categories: [],
      reference_types: [],
      reference_periods: [],
      reference_styles: [],
      provinceOptions: [],
      districtOptions: [],
      communeOptions: [],
      villageOptions: [],
      districtCode: "",
      communeCode: "",
      villageCode: "",
      loadingDistricts: false,
      loadingCommunes: false,
      loadingVillages: false,
      siteMediumOptions: [
        { value: "Sandstone", label: "Sandstone / ថ្មភក់" },
        { value: "Laterite", label: "Laterite / ថ្មបាយក្រៀម" },
        { value: "Brick", label: "Brick / ឥដ្ឋ" },
        { value: "Wood", label: "Wood / ឈើ" },
        { value: "Metal", label: "Metal / លោហៈ" },
        { value: "Ceramic", label: "Ceramic / សេរ៉ាមិច" },
        { value: "Mixed Materials", label: "Mixed Materials / វត្ថុធាតុចម្រុះ" },
        { value: "Other", label: "Other / ផ្សេងៗ" },
        { value: "Unknown", label: "Unknown / មិនស្គាល់" },
      ],

      current_lang: this.$i18n.locale,

      isEditing: false,

      historicalSiteId: null,

      // Required
      site_number: "",
      title_kh: "",
      title_en: "",
      desc_kh: "",

      // Basic information
      ik_number: "",
      registered_date: "",

      // Original Access identification and location fields
      Site_Remark: "",
      Religion: "",
      Religion_Description: "",
      site_medium: [],
      showSiteMediumDropdown: false,
      site_medium_Description: "",
      Artifact_Description: "",
      Period_Style_Description: "",
      Name_of_Team_work: "",
      Check_Date: "",
      Measurement: false,
      Certificate: false,

      // Classification
      category_site_kh: "",
      type_of_site_kh: "",

      // Location
      village_kh: "",
      commune_kh: "",
      district_kh: "",
      province: "",
      province_kh: "",

      // Coordinates
      coordinate_system: "",
      utm_x: null,
      utm_y: null,

      // Historical information
      period: "",
      style: "",
      inscription_number: "",
      refernce: "",

      // Description
      desc_en: "",

      // Status
      is_enable: true,

      // Images
      images: [
        {
          file: null,
          preview: null,
        },
      ],
      imageViewerSrc: null,
      imageViewerIndex: -1,
    };
  },

  computed: {
    siteMediumOptionsForDisplay() {
      const knownValues = this.siteMediumOptions.map(option => option.value);
      const legacyValues = this.site_medium
        .filter(value => !knownValues.includes(value))
        .map(value => ({ value, label: value }));
      return [...this.siteMediumOptions, ...legacyValues];
    },

    availableViewerImages() {
      return this.images.filter(item => item && item.preview);
    },

    currentWorkflowItem() {
      return this.historical_site_data.find(item => item._id === this.historicalSiteId) || null;
    },

    availableProvinces() {
      const provinces = this.historical_site_data
        .map(item => (item.province_kh || "").trim())
        .filter(Boolean);
      return [...new Set(provinces)].sort((a, b) => a.localeCompare(b, "km"));
    },

    filteredHistoricalSites() {
      const filters = this.searchFilters;
      const keyword = (filters.keyword || "").toLocaleLowerCase().trim();

      return this.historical_site_data.filter(item => {
        const searchableValues = [
          item.site_number,
          item.ik_number,
          item.title_kh,
          item.title_en,
          item.village_kh,
          item.commune_kh,
          item.district_kh,
          item.province_kh,
          item.inscription_number,
          item.Site_Remark,
          item.Religion,
          item.period,
          item.style,
        ];

        const matchesKeyword = !keyword || searchableValues.some(value =>
          String(value ?? "").toLocaleLowerCase().includes(keyword)
        );

        const matchesProvince =
          !filters.province || (item.province_kh || "").trim() === filters.province;

        const itemCategory = this.normalizeLegacyCategoryCode(item.category_site_kh);
        const matchesCategory =
          !filters.category || itemCategory === filters.category;

        const itemType = this.normalizeLegacyTypeCode(item.type_of_site_kh);
        const matchesType =
          !filters.type || itemType === filters.type;

        const matchesPeriod =
          !filters.period || item.period === filters.period;

        const matchesStyle =
          !filters.style || item.style === filters.style;

        const matchesStatus =
          !filters.status ||
          (filters.status === "enabled" && item.is_enable === true) ||
          (filters.status === "disabled" && item.is_enable === false);

        const matchesWorkflowStatus =
          !filters.workflowStatus ||
          this.getWorkflowStatus(item) === filters.workflowStatus;

        return (
          matchesKeyword &&
          matchesProvince &&
          matchesCategory &&
          matchesType &&
          matchesPeriod &&
          matchesStyle &&
          matchesStatus &&
          matchesWorkflowStatus
        );
      });
    },
  },

  methods: {
    // Read-only UI mapping. Supports future backend field names without
    // changing or writing any workflow data at this stage.
    getWorkflowStatus(item) {
      if (!item) return "not_set";

      const rawStatus = (
        item.workflow_status ||
        item.workflowStatus ||
        item.review_status ||
        item.approval_status ||
        ""
      ).toString().trim().toLowerCase();

      const normalized = rawStatus.replace(/[\s-]+/g, "_");

      if (["submitted", "submit", "pending_review"].includes(normalized)) return "submitted";
      if (["reviewed", "review", "pending_approval"].includes(normalized)) return "reviewed";
      if (["approved", "approve", "finalized"].includes(normalized)) return "approved";
      if (["returned", "returned_for_correction", "needs_correction", "rejected"].includes(normalized)) return "returned";

      return "not_set";
    },

    workflowStatusLabel(item) {
      const labels = {
        not_set: "មិនទាន់កំណត់",
        submitted: "បានដាក់ស្នើ",
        reviewed: "បានពិនិត្យ",
        approved: "បានអនុម័ត",
        returned: "ត្រឡប់ឱ្យកែសម្រួល",
      };
      return labels[this.getWorkflowStatus(item)] || labels.not_set;
    },

    workflowStatusClass(item) {
      const classes = {
        not_set: "workflow-not-set",
        submitted: "workflow-submitted",
        reviewed: "workflow-reviewed",
        approved: "workflow-approved",
        returned: "workflow-returned",
      };
      return classes[this.getWorkflowStatus(item)] || classes.not_set;
    },

    workflowStatusIcon(item) {
      const icons = {
        not_set: "fa-solid fa-minus-circle",
        submitted: "fa-solid fa-paper-plane",
        reviewed: "fa-solid fa-clipboard-check",
        approved: "fa-solid fa-circle-check",
        returned: "fa-solid fa-rotate-left",
      };
      return icons[this.getWorkflowStatus(item)] || icons.not_set;
    },

    workflowStepReached(item, targetStep) {
      const order = ["submitted", "reviewed", "approved"];
      const current = this.getWorkflowStatus(item);
      if (current === "returned") return targetStep === "submitted";
      const currentIndex = order.indexOf(current);
      return currentIndex >= order.indexOf(targetStep);
    },

    clearSearchFilters() {
      this.searchFilters = {
        keyword: "",
        province: "",
        category: "",
        type: "",
        period: "",
        style: "",
        status: "",
        workflowStatus: "",
      };
    },

    // Export only the records currently displayed after applying search filters.
    exportFilteredToExcel() {
      const rows = this.filteredHistoricalSites.map((item, index) => ({
        "ល.រ": index + 1,
        "លេខចុះបញ្ជី": item.site_number || "",
        "ឈ្មោះ (Khmer)": item.title_kh || "",
        "ប្រភេទស្ថានីយ": this.getCategoryName(item.category_site_kh),
        "ខេត្ត/រាជធានី": item.province_kh || "",
        "កាលបរិច្ឆេទចុះបញ្ជី": this.formatRegisteredDate(item.registered_date) === "-"
          ? ""
          : this.formatRegisteredDate(item.registered_date),
        "ស្ថានភាព": item.is_enable ? "បើកដំណើរការ" : "បិទដំណើរការ",
      }));

      if (!rows.length) {
        this.$toast?.warning?.("មិនមានទិន្នន័យសម្រាប់ Export ទេ។");
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(rows);
      worksheet["!cols"] = [
        { wch: 8 },
        { wch: 20 },
        { wch: 35 },
        { wch: 25 },
        { wch: 22 },
        { wch: 22 },
        { wch: 18 },
      ];
      worksheet["!autofilter"] = {
        ref: XLSX.utils.encode_range(XLSX.utils.decode_range(worksheet["!ref"])),
      };

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Historical Sites");

      const now = new Date();
      const dateStamp = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-");

      XLSX.writeFile(workbook, `Historical_Sites_${dateStamp}.xlsx`);
    },

    // Display the Khmer category name instead of its stored reference code.
    getCategoryName(value) {
      if (!value) return "-";

      const normalizedCode = this.normalizeLegacyCategoryCode(value);
      const category = this.reference_categories.find(
        item => item.code === normalizedCode
      );

      return category?.name_kh || value;
    },

    // Format the registered date for the table without changing the stored value.
    formatRegisteredDate(value) {
      if (!value) return "-";

      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;

      return date.toLocaleDateString("en-GB");
    },

    normalizeLegacyCategoryCode(value) {
      const legacyMap = {
        temple: "1",
        cat_hill: "2",
        cat_irrigation_system: "3",
        cat_Transportation: "4",
        cat_industrial_station: "5",
        cat_muol_village: "6",
        cat_mining_site: "7",
        cat_ancient_perung: "8",
        cat_ancient_cave: "9",
        cat_underwater_heritage: "10",
      };

      return legacyMap[value] || value || "";
    },

    normalizeLegacyTypeCode(value) {
      const legacyMap = {
        type_1_1: "1.1",
        type_1_2: "1.2",
        type_2_1: "2.1",
        type_2_2: "2.2",
        type_2_3: "2.3",
        type_2_4: "2.4",
        type_3_1: "3.1",
        type_3_2: "3.2",
        type_3_3: "3.3",
        type_3_4: "3.4",
        type_4_1: "4.1",
        type_4_2: "4.2",
        type_5_1: "5.1",
        type_5_2: "5.2",
        type_6: "6",
        type_7_1: "7.1",
        type_7_2: "7.2",
        type_7_3: "7.3",
        type_8_1: "8.1",
        type_8_2: "8.2",
        type_8_3: "8.3",
        type_8_4: "8.4",
        type_9_1: "9.1",
        type_9_2: "9.2",
        type_9_3: "9.3",
        type_10: "10",
      };

      return legacyMap[value] || value || "";
    },

    onCategoryChange() {
      const selectedType = this.reference_types.find(
        item => item.code === this.type_of_site_kh
      );

      if (
        selectedType &&
        selectedType.parent_code !== this.category_site_kh
      ) {
        this.type_of_site_kh = "";
      }
    },

    async LoadProvinces() {
      try {
        const response = await apiClient.get("/provinces");
        this.provinceOptions = Array.isArray(response.data)
          ? response.data
          : [];

        console.log("Official provinces loaded:", this.provinceOptions.length);
      } catch (error) {
        console.error("Failed to load provinces:", error);
        this.$toast.error(
          error.response?.data?.message ||
          "Unable to load province reference data."
        );
      }
    },

    async fetchLocations(level, parentCode) {
      if (!parentCode) return [];
      const response = await apiClient.get("/locations", {
        params: { level, parent_code: parentCode },
      });
      return Array.isArray(response.data) ? response.data : [];
    },

    async LoadDistricts() {
      this.loadingDistricts = true;
      try {
        this.districtOptions = await this.fetchLocations("district", this.province);
      } catch (error) {
        console.error("Failed to load districts:", error);
        this.districtOptions = [];
        this.$toast.error(error.response?.data?.message || "Unable to load districts.");
      } finally {
        this.loadingDistricts = false;
      }
    },

    async LoadCommunes() {
      this.loadingCommunes = true;
      try {
        this.communeOptions = await this.fetchLocations("commune", this.districtCode);
      } catch (error) {
        console.error("Failed to load communes:", error);
        this.communeOptions = [];
        this.$toast.error(error.response?.data?.message || "Unable to load communes.");
      } finally {
        this.loadingCommunes = false;
      }
    },

    async LoadVillages() {
      this.loadingVillages = true;
      try {
        this.villageOptions = await this.fetchLocations("village", this.communeCode);
      } catch (error) {
        console.error("Failed to load villages:", error);
        this.villageOptions = [];
        this.$toast.error(error.response?.data?.message || "Unable to load villages.");
      } finally {
        this.loadingVillages = false;
      }
    },

    async onProvinceChange() {
      const selectedProvince = this.provinceOptions.find(
        item => item.code === this.province
      );
      this.province_kh = selectedProvince ? selectedProvince.name_km : "";

      // A changed province invalidates all lower-level selections.
      this.districtCode = "";
      this.communeCode = "";
      this.villageCode = "";
      this.district_kh = "";
      this.commune_kh = "";
      this.village_kh = "";
      this.districtOptions = [];
      this.communeOptions = [];
      this.villageOptions = [];

      if (this.province) await this.LoadDistricts();
    },

    async onDistrictChange() {
      const selected = this.districtOptions.find(item => item.code === this.districtCode);
      this.district_kh = selected ? selected.name_kh : (this.districtCode === "__legacy__" ? this.district_kh : "");
      this.communeCode = "";
      this.villageCode = "";
      this.commune_kh = "";
      this.village_kh = "";
      this.communeOptions = [];
      this.villageOptions = [];
      if (selected) await this.LoadCommunes();
    },

    async onCommuneChange() {
      const selected = this.communeOptions.find(item => item.code === this.communeCode);
      this.commune_kh = selected ? selected.name_kh : (this.communeCode === "__legacy__" ? this.commune_kh : "");
      this.villageCode = "";
      this.village_kh = "";
      this.villageOptions = [];
      if (selected) await this.LoadVillages();
    },

    onVillageChange() {
      const selected = this.villageOptions.find(item => item.code === this.villageCode);
      this.village_kh = selected ? selected.name_kh : (this.villageCode === "__legacy__" ? this.village_kh : "");
    },

    async LoadReferenceData() {
      try {
        const [
          categories,
          types,
          periods,
          styles,
        ] = await Promise.all([
          ReferenceDataService.GetByGroup("Category_of_site"),
          ReferenceDataService.GetByGroup("Type_of_site"),
          ReferenceDataService.GetByGroup("Period"),
          ReferenceDataService.GetByGroup("Style"),
        ]);

        this.reference_categories = categories;
        this.reference_types = types;
        this.reference_periods = periods;
        this.reference_styles = styles;

        console.log("Reference Data loaded:", {
          categories: this.reference_categories.length,
          types: this.reference_types.length,
          periods: this.reference_periods.length,
          styles: this.reference_styles.length,
        });

      } catch (error) {
        console.error("Failed to load Reference Data:", error);
        this.$toast.error("Unable to load reference data.");
      }
    },
    // =========================
    // ADD IMAGE
    // =========================

    openImageViewer(src) {
      if (!src) return;
      const photos = this.availableViewerImages;
      this.imageViewerIndex = photos.findIndex(item => item.preview === src);
      if (this.imageViewerIndex < 0) this.imageViewerIndex = 0;
      this.imageViewerSrc = photos[this.imageViewerIndex]
        ? photos[this.imageViewerIndex].preview
        : src;
      window.addEventListener("keydown", this.handleImageViewerKeydown);
      this.$nextTick(() => {
        if (this.$refs.imageViewer) this.$refs.imageViewer.focus();
      });
    },

    handleImageViewerKeydown(event) {
      if (!this.imageViewerSrc) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        this.showPreviousImage();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        this.showNextImage();
      } else if (event.key === "Escape") {
        event.preventDefault();
        this.closeImageViewer();
      }
    },

    showPreviousImage() {
      const photos = this.availableViewerImages;
      if (photos.length < 2) return;
      this.imageViewerIndex = (this.imageViewerIndex - 1 + photos.length) % photos.length;
      this.imageViewerSrc = photos[this.imageViewerIndex].preview;
    },

    showNextImage() {
      const photos = this.availableViewerImages;
      if (photos.length < 2) return;
      this.imageViewerIndex = (this.imageViewerIndex + 1) % photos.length;
      this.imageViewerSrc = photos[this.imageViewerIndex].preview;
    },

    closeImageViewer() {
      this.imageViewerSrc = null;
      this.imageViewerIndex = -1;
      window.removeEventListener("keydown", this.handleImageViewerKeydown);
    },

    addMoreImage() {
      this.images.push({
        file: null,
        preview: null,
      });
    },


    // =========================
    // GET COVER IMAGE
    // =========================

    getCoverImage(item) {
      const photos = (item.media || []).filter(
        (media) => media.media_type === "photo"
      );

      if (photos.length === 0) {
        return null;
      }

      const cover = photos.find((media) => media.is_cover);

      const selectedPhoto = cover || photos[0];

      return (
        environment.API_BASE_URL +
        "/uploads/" +
        selectedPhoto.path
      );
    },


    // =========================
    // REMOVE IMAGE
    // =========================

    async removeImage(index) {
      const image = this.images[index];

      // Delete existing image from backend
      if (image.mediaId) {
        const confirmed = window.confirm(
          "Are you sure you want to delete this image permanently?"
        );

        if (!confirmed) return;

        try {
          await HistoricalSiteService.DeletImageById(
            this.historicalSiteId,
            image.mediaId
          );

          this.$toast.success("Image deleted successfully!");
        } catch (error) {
          console.error("Image deletion failed:", error);

          this.$toast.error(
            error.response?.data?.message || "Failed to delete image."
          );

          return;
        }
      }

      // Remove from frontend
      this.images.splice(index, 1);

      if (this.images.length === 0) {
        this.addMoreImage();
      }
    },


    // =========================
    // CLEAR IMAGES
    // =========================

    ClearImage() {
      this.images = [
        {
          file: null,
          preview: null,
        },
      ];
    },


    // =========================
    // CLEAR MODAL
    // =========================

    ClearModal() {

      this.isEditing = false;
      this.historicalSiteId = null;

      this.site_number = "";
      this.title_kh = "";
      this.title_en = "";

      this.ik_number = "";

      this.category_site_kh = "";
      this.type_of_site_kh = "";

      this.village_kh = "";
      this.commune_kh = "";
      this.district_kh = "";
      this.province = "";
      this.province_kh = "";
      this.districtCode = "";
      this.communeCode = "";
      this.villageCode = "";
      this.districtOptions = [];
      this.communeOptions = [];
      this.villageOptions = [];

      this.coordinate_system = "";
      this.utm_x = null;
      this.utm_y = null;

      this.period = "";
      this.style = "";
      this.inscription_number = "";
      this.refernce = "";

      this.registered_date = "";

      this.Site_Remark = "";
      this.Religion = "";
      this.Religion_Description = "";
      this.site_medium = [];
      this.site_medium_Description = "";
      this.Artifact_Description = "";
      this.Period_Style_Description = "";
      this.Name_of_Team_work = "";
      this.Check_Date = "";
      this.Measurement = false;
      this.Certificate = false;

      this.desc_kh = "";
      this.desc_en = "";

      this.is_enable = true;

      this.ClearImage();
    },


    // =========================
    // HANDLE FILE UPLOAD
    // =========================

    handleFileUpload(event, index) {
      const file = event.target.files[0];

      if (!file) return;

      const currentImage = this.images[index];

      // Keep existing server image unchanged.
      // Add the newly selected file as a separate image.
      if (currentImage.mediaId) {
        this.images.push({
          file,
          preview: URL.createObjectURL(file),
          mediaId: null,
          isExisting: false,
        });

        event.target.value = "";
        return;
      }

      // Update a new, not-yet-uploaded image slot.
      currentImage.file = file;
      currentImage.preview = URL.createObjectURL(file);
      currentImage.isExisting = false;
    },


    // =========================
    // GET ALL
    // =========================

    async GetAll() {

      try {

        this.historical_site_data =
          await HistoricalSiteService.GetAll();

      } catch (error) {

        console.log(error);

      }
    },


    // =========================
    // BUILD PAYLOAD
    // =========================

    buildPayload() {

      return {

        site_number: this.site_number,
        ik_number: this.ik_number,
        // Preserve original Access fields alongside standardized fields
        Site_Remark: this.Site_Remark,
        Religion: this.Religion,
        Religion_Description: this.Religion_Description,
        site_medium: Array.isArray(this.site_medium)
          ? [...this.site_medium]
          : (this.site_medium ? [this.site_medium] : []),
        site_medium_Description: this.site_medium_Description,
        Artifact_Description: this.Artifact_Description,
        Period_Style_Description: this.Period_Style_Description,
        Name_of_Team_work: this.Name_of_Team_work,
        Check_Date: this.Check_Date || null,
        Measurement: this.Measurement,
        Certificate: this.Certificate,

        title_kh: this.title_kh,
        title_en: this.title_en,

        category_site_kh:
          this.category_site_kh,
        type_of_site_kh:
          this.type_of_site_kh,

        village_kh:
          this.village_kh,

        commune_kh:
          this.commune_kh,

        district_kh:
          this.district_kh,

        province:
          this.province,

        province_kh:
          this.province_kh,

        coordinate_system:
          this.coordinate_system,

        utm_x:
          this.utm_x,

        utm_y:
          this.utm_y,

        period:
          this.period,

        style:
          this.style,


        inscription_number:
          this.inscription_number,

        refernce:
          this.refernce,

        registered_date:
          this.registered_date || null,

        desc_kh:
          this.desc_kh,

        desc_en:
          this.desc_en,

        is_enable:
          this.is_enable,
      };
    },


    // =========================
    // SUBMIT FORM
    // =========================

    async submitForm() {
      console.log("isEditing =", this.isEditing);
      console.log("historicalSiteId =", this.historicalSiteId);

      const formData = new FormData();

      // Add new images only
      this.images.forEach((item) => {
        if (item.file) {
          formData.append("files", item.file);
        }
      });

      // DEBUG: Check selected images
      console.log("Selected images:", this.images);

      for (const [key, value] of formData.entries()) {
        console.log("FormData:", key, value);
      }

  try {
    if (!this.province) {
      this.$toast.error("សូមជ្រើសរើសរាជធានី/ខេត្ត។");
      return;
    }

    const payload = this.buildPayload();

    console.log("CREATE PAYLOAD:", payload);

    console.table({
      site_number: payload.site_number,
      title_kh: payload.title_kh,
      title_en: payload.title_en,
      desc_kh: payload.desc_kh,
    });

    // =========================
    // UPDATE EXISTING SITE
    // =========================
    if (this.isEditing && this.historicalSiteId) {
      await HistoricalSiteService.Update({
        id: this.historicalSiteId,
        ...payload,
      });

      // Upload new images
      if (this.images.some((img) => img.file)) {
        await HistoricalSiteService.UploadImage(
          this.historicalSiteId,
          formData
        );
      }

      this.$toast.success("Updated successfully!");

      document.getElementById("btnCloseModal").click();

      this.ClearModal();
      await this.GetAll();
    }

    // =========================
    // CREATE NEW SITE
    // =========================
    else {
      const result = await HistoricalSiteService.Create(payload);

      const siteId = result._id || result.site?._id;

      if (!siteId) {
        throw new Error(
          "Created successfully but site ID was not returned."
        );
      }

      // Upload images
      if (this.images.some((img) => img.file)) {
        await HistoricalSiteService.UploadImage(
          siteId,
          formData
        );
      }

      this.$toast.success("Created successfully!");

      document.getElementById("btnCloseModal").click();

      this.ClearModal();
      await this.GetAll();
    }
  } catch (error) {
    console.log("Status:", error.response?.status);
    console.log("Data:", error.response?.data);
    console.log("Error:", error);

    this.$toast.error(
      error.response?.data?.message ||
      error.message ||
      "Please check required fields."
    );
  }
},


    // =========================
    // CLEAR FORM
    // =========================

    clearForm() {

      this.ClearModal();

    },


    // =========================
    // DELETE
    // =========================

    async Delete(id) {

      try {

        await HistoricalSiteService.DeletById(
          id
        );


        this.$toast.success(
          `Deleted Id: ${id}!`
        );


        await this.GetAll();

      } catch (error) {

        console.log(error);

        this.$toast.error(
          `Deleted Id: ${id} has failed!`
        );

      }

    },


    // =========================
    // EDIT
    // =========================

    async Edit(id) {

      this.ClearImage();

      const item =
        this.historical_site_data.find(
          (i) => i._id === id
        );


      if (!item) {
        return;
      }


      // =========================
      // BASIC
      // =========================

      this.site_number =
        item.site_number || "";

      this.title_kh =
        item.title_kh || "";

      this.title_en =
        item.title_en || "";

      this.ik_number =
        item.ik_number || "";

      this.Site_Remark = item.Site_Remark || "";
      this.Religion = item.Religion || "";
      this.Religion_Description = item.Religion_Description || "";
      // Support both legacy single-string values and the new multi-value array.
      this.site_medium = Array.isArray(item.site_medium)
        ? item.site_medium.filter(Boolean)
        : (item.site_medium ? [String(item.site_medium)] : []);
      this.site_medium_Description = item.site_medium_Description || "";
      this.Artifact_Description = item.Artifact_Description || "";
      this.Period_Style_Description = item.Period_Style_Description || "";
      this.Name_of_Team_work = item.Name_of_Team_work || "";
      this.Measurement = item.Measurement === true;
      this.Certificate = item.Certificate === true;

      if (item.Check_Date) {
        this.Check_Date = new Date(item.Check_Date).toISOString().split("T")[0];
      } else {
        this.Check_Date = "";
      }


      // =========================
      // CLASSIFICATION
      // =========================

      this.category_site_kh =
        this.normalizeLegacyCategoryCode(
          item.category_site_kh
        );

      this.type_of_site_kh =
        this.normalizeLegacyTypeCode(
          item.type_of_site_kh
        );


      // =========================
      // LOCATION
      // =========================

      this.village_kh =
        item.village_kh || "";

      this.commune_kh =
        item.commune_kh || "";

      this.district_kh =
        item.district_kh || "";

      // Match legacy records to the official province reference by Khmer name.
      const normalizeProvinceName = value =>
        String(value || "")
          .replace(/^(ខេត្ត|រាជធានី)\s*/, "")
          .trim();

      const savedProvinceName = normalizeProvinceName(item.province_kh);
      const provinceByName = this.provinceOptions.find(
        province =>
          normalizeProvinceName(province.name_km) === savedProvinceName
      );

      const provinceByCode = this.provinceOptions.find(
        province => province.code === item.province
      );

      const matchedProvince = provinceByName || provinceByCode;

      this.province = matchedProvince
        ? matchedProvince.code
        : (item.province || "");

      this.province_kh = matchedProvince
        ? matchedProvince.name_km
        : (item.province_kh || "");

      // Load each child level in sequence so legacy Khmer names can be
      // matched to official codes without changing the stored site fields.
      this.districtCode = "";
      this.communeCode = "";
      this.villageCode = "";
      this.districtOptions = [];
      this.communeOptions = [];
      this.villageOptions = [];

      if (this.province) {
        await this.LoadDistricts();
        const savedDistrict = this.districtOptions.find(
          location => location.name_kh === this.district_kh
        );
        this.districtCode = savedDistrict ? savedDistrict.code : (this.district_kh ? "__legacy__" : "");

        if (savedDistrict) {
          await this.LoadCommunes();
          const savedCommune = this.communeOptions.find(
            location => location.name_kh === this.commune_kh
          );
          this.communeCode = savedCommune ? savedCommune.code : (this.commune_kh ? "__legacy__" : "");

          if (savedCommune) {
            await this.LoadVillages();
            const savedVillage = this.villageOptions.find(
              location => location.name_kh === this.village_kh
            );
            this.villageCode = savedVillage ? savedVillage.code : (this.village_kh ? "__legacy__" : "");
          } else if (this.commune_kh) {
            this.communeCode = "__legacy__";
          }
        } else if (this.district_kh) {
          this.districtCode = "__legacy__";
        }
      }

      // =========================
      // COORDINATES
      // =========================

      this.coordinate_system =
        item.coordinate_system || "";

      this.utm_x =
        item.utm_x ?? null;

      this.utm_y =
        item.utm_y ?? null;


      // =========================
      // HISTORICAL INFORMATION
      // =========================

      this.period =
        item.period || "";

      this.style =
        item.style || "";


      this.inscription_number =
        item.inscription_number || "";

      this.refernce =
        item.refernce || "";


      // =========================
      // REGISTERED DATE
      // =========================

      if (item.registered_date) {

        this.registered_date =
          new Date(item.registered_date)
            .toISOString()
            .split("T")[0];

      } else {

        this.registered_date = "";

      }


      // =========================
      // DESCRIPTION
      // =========================

      this.desc_kh =
        item.desc_kh || "";

      this.desc_en =
        item.desc_en || "";


      // =========================
      // STATUS
      // =========================

      this.is_enable =
        item.is_enable !== undefined
          ? item.is_enable
          : true;


      // =========================
      // ID
      // =========================

      this.historicalSiteId =
        item._id;

      this.isEditing = true;


      // =========================
      // IMAGES
      // =========================

      const existingPhotos = (item.media || []).filter(
        (media) => media.media_type === "photo"
      );

      this.images = existingPhotos.map((media) => ({
        file: null,
        preview:
          environment.API_BASE_URL +
          "/uploads/" +
          media.path,
        mediaId: media._id,
        isExisting: true,
      }));

      if (this.images.length === 0) {
        this.images = [
          {
            file: null,
            preview: null,
            mediaId: null,
            isExisting: false,
          },
        ];
      }

    },

  },


  // =========================
  // MOUNTED
  // =========================

  beforeUnmount() {
    window.removeEventListener("keydown", this.handleImageViewerKeydown);
  },

  async mounted() {
    await Promise.all([
      this.LoadProvinces(),
      this.LoadReferenceData(),
      this.GetAll(),
    ]);
  },

};
</script>


<style>
/* Responsive Historical Sites page */
.hs-page {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  padding: clamp(12px, 2vw, 28px);
  margin: 0 auto;
  box-sizing: border-box;
  font-family: "Noto Sans Khmer", "Khmer OS Battambang", "Khmer OS Siemreap", sans-serif;
  font-size: .88rem;
  line-height: 1.5;
}

.hs-page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.hs-page-title {
  margin: 0;
  font-size: clamp(1.2rem, 1.7vw, 1.55rem);
  line-height: 1.4;
  font-weight: 700;
}

.hs-page-subtitle {
  margin: 4px 0 0;
  color: #6c757d;
  font-size: .82rem;
}

.hs-create-btn {
  white-space: nowrap;
  flex: 0 0 auto;
  font-size: .84rem;
}

.hs-search-card {
  border: 1px solid #e5e7eb !important;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 16px;
}
.hs-search-card .card-header {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  border-bottom: 1px solid #e5e7eb;
  font-size: .88rem;
}
.hs-search-card .card-header > div { min-width: 0; }
.hs-search-card .form-label {
  font-weight: 600;
  color: #495057;
  font-size: .8rem;
}
.hs-search-card .form-control,
.hs-search-card .form-select {
  min-height: 38px;
  font-family: inherit;
  font-size: .82rem;
}
.hs-search-card .btn { font-size: .8rem; }

.hs-table-wrap {
  width: 100%;
  min-width: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
}
.hs-table-wrap .table-responsive {
  width: 100%;
  margin: 0;
}
.hs-table {
  min-width: 760px;
  margin-bottom: 0;
  font-family: inherit;
  font-size: .82rem;
  line-height: 1.45;
}
.hs-table th,
.hs-table td { vertical-align: middle; }
.hs-table thead th {
  white-space: nowrap;
  background: #f8f9fa;
  font-weight: 600;
  font-size: .8rem;
}
.hs-table td:nth-child(3),
.hs-table td:nth-child(4) {
  min-width: 160px;
  overflow-wrap: anywhere;
}
.hs-table td:last-child { white-space: nowrap; }
.hs-table .btn {
  margin: 2px;
  font-size: .78rem;
}

 /* Fluid modal: grows on desktop, uses the full screen on phones */
.hs-modal-wide {
  width: min(96vw, 1500px);
  max-width: 1500px;
  margin: 2vh auto;
}
#hsModal .modal-content {
  height: min(94dvh, 1100px);
  max-height: 94dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 0;
  border-radius: 12px;
  font-family: "Noto Sans Khmer", "Khmer OS Battambang", "Khmer OS Siemreap", sans-serif;
  font-size: .84rem;
  line-height: 1.5;
}
#hsModal .modal-header,
#hsModal .modal-footer { flex: 0 0 auto; }
#hsModal .modal-title {
  font-size: .98rem;
  font-weight: 700;
}
#hsModal .modal-header .btn-close { font-size: .78rem; }
#hsModal .modal-body {
  min-height: 0;
  overflow-y: auto;
  padding: clamp(14px, 2vw, 30px);
  font-size: .84rem;
}
/* Compact form typography and controls */
#hsModal .modal-body h5 {
  font-size: .88rem;
  font-weight: 700;
  margin-top: 1rem !important;
  margin-bottom: .55rem !important;
  padding: 8px 11px;
  border: 1px solid #e7edf3;
  border-left: 3px solid #8aa8c4;
  border-radius: 6px;
  background: #f1f5f9;
}
/* Soft background behind each section's form fields */
#hsModal .modal-body > h5 + .row {
  margin-left: 0;
  margin-right: 0;
  margin-bottom: .75rem;
  padding: 10px 8px 2px;
  border: 1px solid #edf1f5;
  border-radius: 8px;
  background: #fafbfd;
}
#hsModal .form-label {
  font-weight: 600;
  font-size: .76rem;
  line-height: 1.35;
  margin-bottom: .25rem;
}
#hsModal .modal-body .row > [class*="col-"] {
  margin-bottom: .45rem !important;
}
#hsModal .form-control,
#hsModal .form-select {
  min-height: 32px;
  padding: 4px 8px;
  font-family: inherit;
  font-size: .78rem;
  line-height: 1.35;
  border-radius: 5px;
}
#hsModal textarea.form-control {
  min-height: unset;
  padding: 6px 8px;
  font-size: .78rem;
}
#hsModal .form-check-label { font-size: .76rem; }
#hsModal .form-check { margin-top: .25rem !important; }
#hsModal .btn { font-size: .78rem; padding: 5px 10px; }
#hsModal .modal-body hr { margin-top: 1rem !important; margin-bottom: .8rem !important; }

.site-image-preview,
.site-image-placeholder {
  width: 100%;
  height: 110px;
  object-fit: contain;
  background-color: #f5f5f5;
  border: 1px solid #dee2e6;
  padding: 4px;
  border-radius: 6px;
}
.site-image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #777;
  font-size: .76rem;
}
.site-image-placeholder i { font-size: 24px; }
.site-image-open { cursor: zoom-in; display: block; }
.site-image-open:focus-visible { outline: 2px solid #0d6efd; outline-offset: 3px; }
.site-image-viewer {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 24px 24px;
  background: rgba(0, 0, 0, .92);
}
.site-image-viewer-img {
  display: block;
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 4px;
}
.site-image-viewer-close {
  position: absolute;
  z-index: 2003;
  top: 12px;
  right: 20px;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  color: #fff;
  background: rgba(255, 255, 255, .16);
  font-size: 32px;
  line-height: 1;
  cursor: pointer;
}
.site-image-viewer-close:hover { background: rgba(255, 255, 255, .28); }
.site-image-viewer-nav {
  position: absolute;
  z-index: 2002;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 64px;
  border: 0;
  border-radius: 8px;
  color: #fff;
  background: rgba(255, 255, 255, .16);
  font-size: 28px;
  cursor: pointer;
  transition: background .15s ease;
}
.site-image-viewer-nav:hover:not(:disabled) { background: rgba(255, 255, 255, .30); }
.site-image-viewer-nav:disabled { opacity: .35; cursor: not-allowed; }
.site-image-viewer-prev { left: 20px; }
.site-image-viewer-next { right: 20px; }
.site-image-viewer-counter {
  position: absolute;
  z-index: 2002;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  padding: 6px 12px;
  border-radius: 20px;
  color: #fff;
  background: rgba(0, 0, 0, .55);
  font-size: 14px;
}

@media (min-width: 1600px) {
  .hs-page { max-width: 1900px; }
}

@media (max-width: 767.98px) {
  .hs-page { padding: 12px; }
  .hs-page-heading { align-items: stretch; }
  .hs-create-btn { width: 100%; }
  .hs-search-card .card-header {
    align-items: flex-start !important;
  }
  .hs-search-card .card-header button { flex: 0 0 auto; }
  .hs-search-card .card-body { padding: 12px; }
  .hs-table { min-width: 900px; }

  .hs-modal-wide {
    width: 100%;
    max-width: none;
    height: 100%;
    margin: 0;
  }
  #hsModal .modal-dialog { min-height: 100%; }
  #hsModal .modal-content {
    width: 100%;
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
  }
  #hsModal .modal-body { padding: 14px; }
  #hsModal .modal-header,
  #hsModal .modal-footer { padding: 12px 14px; }
  .site-image-preview,
  .site-image-placeholder { height: 90px; }
}

@media (max-width: 420px) {
  .hs-page { padding: 8px; }
  .hs-page-subtitle { font-size: .78rem; }
  .hs-search-card .card-header { padding: 10px; }
  .hs-search-card .card-header strong { font-size: .86rem; }
  .hs-search-card .card-header small { display: block; margin: 3px 0 0 !important; }
}

/* Review workflow UI preview */
.workflow-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 6px 9px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: .72rem;
  font-weight: 650;
  white-space: nowrap;
}
.workflow-not-set {
  color: #64748b;
  background: #f1f5f9;
  border-color: #e2e8f0;
}
.workflow-submitted {
  color: #1d4ed8;
  background: #eff6ff;
  border-color: #bfdbfe;
}
.workflow-reviewed {
  color: #92400e;
  background: #fffbeb;
  border-color: #fde68a;
}
.workflow-approved {
  color: #166534;
  background: #f0fdf4;
  border-color: #bbf7d0;
}
.workflow-returned {
  color: #b91c1c;
  background: #fef2f2;
  border-color: #fecaca;
}
.workflow-detail-panel {
  padding: 14px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fbfdff;
}
.workflow-steps {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 8px 4px 12px;
}
.workflow-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  min-width: 76px;
  color: #94a3b8;
}
.workflow-step-dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 2px solid #cbd5e1;
  border-radius: 50%;
  background: #fff;
  font-size: 13px;
}
.workflow-step.is-complete { color: #166534; }
.workflow-step.is-complete .workflow-step-dot {
  color: #fff;
  border-color: #16a34a;
  background: #16a34a;
}
.workflow-step-label {
  font-size: .72rem;
  font-weight: 600;
  text-align: center;
}
.workflow-step-line {
  height: 2px;
  flex: 1 1 auto;
  min-width: 20px;
  margin: 0 4px 22px;
  background: #cbd5e1;
}
.workflow-step-line.is-complete { background: #16a34a; }
.workflow-detail-hint {
  padding-top: 9px;
  border-top: 1px solid #e9eef4;
  color: #64748b;
  font-size: .74rem;
}
@media (max-width: 480px) {
  .workflow-detail-panel { padding: 11px; }
  .workflow-step { min-width: 62px; }
  .workflow-step-label { font-size: .65rem; }
  .workflow-step-line { min-width: 10px; margin-left: 1px; margin-right: 1px; }
}

</style>