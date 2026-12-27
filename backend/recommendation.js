
function getRecommendations({
  peakRps,
  osControl,
  campusData
}) {
  let serviceModel;
  let serviceReason;

  if (osControl) {
    serviceModel = "IaaS";
    serviceReason = "OS-level control is required, so IaaS provides control over virtual machines and operating systems.";
  } else if (peakRps > 150 * 0.7) {
    serviceModel = "PaaS";
    serviceReason = "The workload needs scalable application instances without managing operating systems.";
  } else {
    serviceModel = "PaaS";
    serviceReason = "PaaS reduces infrastructure management while providing application hosting and scaling.";
  }

  let deploymentModel;
  let deploymentReason;

  if (campusData) {
    deploymentModel = "Private Cloud";
    deploymentReason = "Data must remain on campus, so a private cloud deployment is recommended.";
  } else {
    deploymentModel = "Public Cloud";
    deploymentReason = "No campus-only data restriction was specified, so public cloud offers flexible and scalable resources.";
  }

  return {
    serviceModel,
    serviceReason,
    deploymentModel,
    deploymentReason
  };
}

module.exports = getRecommendations;
