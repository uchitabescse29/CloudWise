
const CONFIG = require("./config");

function calculateCosts({
  users,
  peakRps,
  storageGB,
  dataOutGB,
  trafficCurve = []
}) {
  const rates = CONFIG.RATES;
  const hours = CONFIG.HOURS_PER_MONTH;

  const storageCost = storageGB * rates.STORAGE_PER_GB;
  const transferCost = dataOutGB * rates.DATA_TRANSFER_PER_GB;
  const commonCost = storageCost + transferCost;

  // IaaS
  const vmOptions = [
    rates.SMALL_VM,
    rates.MEDIUM_VM,
    rates.LARGE_VM
  ];

  const iaasOptions = vmOptions.map((vm) => {
    const instances = Math.max(
      CONFIG.MIN_INSTANCES,
      Math.ceil(peakRps / (vm.capacity * CONFIG.TARGET_UTILISATION))
    );

    return {
      name: vm.name,
      instances,
      compute: instances * vm.hourly * hours
    };
  });

  iaasOptions.sort((a, b) => a.compute - b.compute);
  const bestIaas = iaasOptions[0];

  // Reserved IaaS
  const reservedCompute =
    bestIaas.compute * (1 - rates.RESERVED_DISCOUNT);

  // PaaS
  const paasInstances = Math.max(
    CONFIG.MIN_INSTANCES,
    Math.ceil(peakRps / (rates.PAAS.capacity * CONFIG.TARGET_UTILISATION))
  );

  const paasCompute = paasInstances * rates.PAAS.hourly * hours;

  // SaaS
  const saasCompute = users * rates.SAAS_PER_USER;

  // On-premise
  const onPremiseCompute =
    rates.ON_PREMISE.purchasePrice / rates.ON_PREMISE.lifetimeMonths +
    rates.ON_PREMISE.monthlyMaintenance;

  const onPremiseCapacity =
    rates.ON_PREMISE.capacity * CONFIG.TARGET_UTILISATION;

  const options = [
    {
      name: "On-demand IaaS",
      compute: bestIaas.compute,
      storage: storageCost,
      transfer: transferCost,
      total: bestIaas.compute + commonCost,
      details: `${bestIaas.name}, ${bestIaas.instances} instance(s)`
    },
    {
      name: "Reserved IaaS",
      compute: reservedCompute,
      storage: storageCost,
      transfer: transferCost,
      total: reservedCompute + commonCost,
      details: `${bestIaas.name}, ${bestIaas.instances} reserved instance(s)`
    },
    {
      name: "PaaS",
      compute: paasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: paasCompute + commonCost,
      details: `${paasInstances} PaaS instance(s)`
    },
    {
      name: "SaaS",
      compute: saasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: saasCompute + commonCost,
      details: `₹${rates.SAAS_PER_USER} per user`
    },
    {
      name: "On-premise",
      compute: onPremiseCompute,
      storage: storageCost,
      transfer: transferCost,
      total: onPremiseCompute + commonCost,
      details: "One-time server cost amortised over 36 months",
      capacityExceeded: peakRps > onPremiseCapacity
    }
  ];

  // 24-hour Elasticity Simulator
  const curve = trafficCurve.length === 24
    ? trafficCurve.map(Number)
    : Array(24).fill(peakRps);

  const hourlyRequired = curve.map((rps) =>
    Math.max(
      CONFIG.MIN_INSTANCES,
      Math.ceil(rps / (
        rates.PAAS.capacity * CONFIG.TARGET_UTILISATION
      ))
    )
  );

  const fixedInstances = Math.max(...hourlyRequired);
  let totalScaledInstanceHours = 0;

  const hourlySimulation = curve.map((rps, hour) => {
    const requiredInstances = hourlyRequired[hour];

    const availableInstances = hour === 0
      ? CONFIG.MIN_INSTANCES
      : hourlyRequired[hour - 1];

    const slaBreached = requiredInstances > availableInstances;

    totalScaledInstanceHours += availableInstances;

    return {
      hour,
      rps,
      requiredInstances,
      availableInstances,
      fixedInstances,
      slaBreached
    };
  });

  const fixedDailyCost =
    fixedInstances * 24 * rates.PAAS.hourly;

  const scaledDailyCost =
    totalScaledInstanceHours * rates.PAAS.hourly;

  const dailySavings = fixedDailyCost - scaledDailyCost;

  const requiredInstanceHours = hourlyRequired.reduce(
    (sum, count) => sum + count, 0
  );

  const overProvisioningWaste =
    fixedInstances * 24 > 0
      ? ((fixedInstances * 24 - requiredInstanceHours) /
          (fixedInstances * 24)) * 100
      : 0;

  const slaBreachHours = hourlySimulation
    .filter((item) => item.slaBreached)
    .map((item) => item.hour);

  return {
    billingPeriod: "30 days (720 hours)",
    peakRps,
    storageGB,
    dataOutGB,

    options,
    elasticity: {
      hourlySimulation,
      fixedInstances,
      overProvisioningWaste: Number(overProvisioningWaste.toFixed(2)),
      fixedDailyCost: Number(fixedDailyCost.toFixed(2)),
      scaledDailyCost: Number(scaledDailyCost.toFixed(2)),
      dailySavings: Number(dailySavings.toFixed(2)),
      slaBreachHours,
      slaBreachCount: slaBreachHours.length
    }
  };
}

module.exports = calculateCosts;
