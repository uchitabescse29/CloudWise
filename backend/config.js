
const CONFIG = {
  HOURS_PER_MONTH: 720,
  TARGET_UTILISATION: 0.70,
  MIN_INSTANCES: 1,
  SCALE_UP_DELAY: 1,

  RATES: {
    SMALL_VM: {
      name: "IaaS VM Small",
      hourly: 4,
      capacity: 100
    },

    MEDIUM_VM: {
      name: "IaaS VM Medium",
      hourly: 8,
      capacity: 200
    },

    LARGE_VM: {
      name: "IaaS VM Large",
      hourly: 16,
      capacity: 400
    },

    RESERVED_DISCOUNT: 0.40,

    PAAS: {
      name: "PaaS App Instance",
      hourly: 6,
      capacity: 150
    },

    SAAS_PER_USER: 150,

    ON_PREMISE: {
      purchasePrice: 240000,
      lifetimeMonths: 36,
      monthlyMaintenance: 3000,
      capacity: 400
    },

    STORAGE_PER_GB: 2,
    DATA_TRANSFER_PER_GB: 5
  }
};

module.exports = CONFIG;
