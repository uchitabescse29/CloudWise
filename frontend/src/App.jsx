
import { useState } from "react";
import "./App.css";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [workload, setWorkload] = useState("web");
  const [users, setUsers] = useState(1000);
  const [peakRps, setPeakRps] = useState(50);
  const [trafficTemplate, setTrafficTemplate] = useState("college");
  const [storageGB, setStorageGB] = useState(50);
  const [dataOutGB, setDataOutGB] = useState(100);

  const [osControl, setOsControl] = useState(false);
  const [campusData, setCampusData] = useState(false);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  // Compare scenarios states
  const [scenarioA, setScenarioA] = useState("");
  const [scenarioB, setScenarioB] = useState("");
  const [comparison, setComparison] = useState(null);
  const [comparing, setComparing] = useState(false);

  const trafficTemplates = {
    college: [
      5, 3, 2, 2, 2, 5, 15, 35,
      50, 45, 40, 35, 30, 25, 20, 15,
      10, 8, 6, 5, 5, 5, 5, 5
    ],
    food: [
      5, 3, 2, 2, 3, 5, 10, 15,
      20, 25, 30, 35, 40, 35, 30, 25,
      30, 45, 60, 70, 65, 40, 20, 10
    ]
  };

  const getTrafficCurve = () =>
    trafficTemplates[trafficTemplate].map(
      percentage => Math.ceil(Number(peakRps) * percentage / 100)
    );

  const analyseWorkload = async () => {
    setLoading(true);
    setResult(null);
    setShareUrl("");

    try {
      const response = await fetch(`${API}/api/estimate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workload,
          users: Number(users),
          peakRps: Number(peakRps),
          storageGB: Number(storageGB),
          dataOutGB: Number(dataOutGB),
          trafficCurve: getTrafficCurve(),
          trafficTemplate,
          osControl,
          campusData
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setResult(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveScenario = async () => {
    if (!result) {
      alert("Please analyse workload first.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API}/api/scenarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${workload.toUpperCase()} Cloud Scenario`,
          workload,
          users: Number(users),
          peakRps: Number(peakRps),
          storageGB: Number(storageGB),
          dataOutGB: Number(dataOutGB),
          trafficCurve: getTrafficCurve(),
          trafficTemplate,
          osControl,
          campusData,
          result
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save scenario");
      }

      const url = `${window.location.origin}${data.shareUrl}`;
      setShareUrl(url);
      alert("Scenario saved successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Accept either complete share URL or MongoDB scenario ID
  const extractScenarioId = (value) => {
    const cleaned = value.trim().replace(/\/+$/, "");
    return cleaned.split("/").pop();
  };

  // Compare two saved scenarios
  const compareScenarios = async () => {
    if (!scenarioA.trim() || !scenarioB.trim()) {
      alert("Please enter both scenario links or IDs.");
      return;
    }

    const idA = extractScenarioId(scenarioA);
    const idB = extractScenarioId(scenarioB);

    if (idA === idB) {
      alert("Please enter two different scenarios.");
      return;
    }

    setComparing(true);
    setComparison(null);

    try {
      const [responseA, responseB] = await Promise.all([
        fetch(`${API}/api/scenarios/${idA}`),
        fetch(`${API}/api/scenarios/${idB}`)
      ]);

      const dataA = await responseA.json();
      const dataB = await responseB.json();

      if (!responseA.ok) {
        throw new Error(dataA.error || "Could not load Scenario 1");
      }

      if (!responseB.ok) {
        throw new Error(dataB.error || "Could not load Scenario 2");
      }

      setComparison({
        first: dataA.scenario,
        second: dataB.scenario
      });
    } catch (error) {
      alert(error.message);
    } finally {
      setComparing(false);
    }
  };

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toFixed(2)}`;

  return (
    <div className="app">
      <header className="navbar">
        <h2>☁ CloudWise</h2>
        <span>Cloud Cost & Architecture Advisor</span>
      </header>

      <main className="container">
        <section className="hero">
          <p className="tag">SMART CLOUD PLANNING</p>
          <h1>Build smarter. Scale better.</h1>
          <p>Plan your cloud architecture and estimate your monthly costs.</p>
        </section>

        <section className="panel">
          <h2>Workload Details</h2>

          <label>Application Type</label>
          <select value={workload} onChange={e => setWorkload(e.target.value)}>
            <option value="web">Web Application</option>
            <option value="mobile">Mobile Backend</option>
            <option value="api">API Service</option>
            <option value="ecommerce">E-commerce</option>
          </select>

          <label>Expected Monthly Users</label>
          <input
            type="number"
            min="1"
            value={users}
            onChange={e => setUsers(e.target.value)}
          />

          <label>24-Hour Traffic Template</label>
          <select
            value={trafficTemplate}
            onChange={e => setTrafficTemplate(e.target.value)}
          >
            <option value="college">College ERP</option>
            <option value="food">Food Delivery</option>
          </select>

          <label>Peak Requests Per Second (RPS)</label>
          <input
            type="number"
            min="1"
            value={peakRps}
            onChange={e => setPeakRps(e.target.value)}
          />

          <label>Storage Required (GB)</label>
          <input
            type="number"
            min="0"
            value={storageGB}
            onChange={e => setStorageGB(e.target.value)}
          />

          <label>Monthly Data Transfer Out (GB)</label>
          <input
            type="number"
            min="0"
            value={dataOutGB}
            onChange={e => setDataOutGB(e.target.value)}
          />

          <div style={{ marginTop: "15px" }}>
            <label>
              <input
                type="checkbox"
                checked={osControl}
                onChange={e => setOsControl(e.target.checked)}
              />
              {" "}OS-level control required
            </label>

            <label>
              <input
                type="checkbox"
                checked={campusData}
                onChange={e => setCampusData(e.target.checked)}
              />
              {" "}Data must stay on campus
            </label>
          </div>

          <button onClick={analyseWorkload} disabled={loading}>
            {loading ? "Analysing..." : "Analyse Workload →"}
          </button>

          {result && (
            <div className="result">
              <h3>Cloud Cost Comparison</h3>

              <p><b>Application:</b> {result.workload}</p>
              <p><b>Monthly Users:</b> {result.users}</p>
              <p><b>Billing Period:</b> {result.billingPeriod}</p>

              <div style={{ overflowX: "auto", marginTop: "20px" }}>
                <table className="cost-table">
                  <thead>
                    <tr>
                      <th>Cloud Option</th>
                      <th>Compute</th>
                      <th>Storage</th>
                      <th>Transfer</th>
                      <th>Total / Month</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.options.map(option => (
                      <tr key={option.name}>
                        <td>{option.name}</td>
                        <td>{formatMoney(option.compute)}</td>
                        <td>{formatMoney(option.storage)}</td>
                        <td>{formatMoney(option.transfer)}</td>
                        <td><b>{formatMoney(option.total)}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 style={{ marginTop: "30px" }}>
                24-Hour Elasticity Simulator
              </h3>

              <div className="result">
                <p><b>Fixed Instances:</b> {result.elasticity.fixedInstances}</p>
                <p><b>Over-provisioning Waste:</b> {result.elasticity.overProvisioningWaste}%</p>
                <p><b>Fixed Daily Cost:</b> {formatMoney(result.elasticity.fixedDailyCost)}</p>
                <p><b>Auto-scaled Daily Cost:</b> {formatMoney(result.elasticity.scaledDailyCost)}</p>
                <p><b>Daily Money Saved:</b> {formatMoney(result.elasticity.dailySavings)}</p>

                <p>
                  <b>SLA Breach Hours:</b>{" "}
                  {result.elasticity.slaBreachHours.length > 0
                    ? result.elasticity.slaBreachHours.map(hour => `${hour}:00`).join(", ")
                    : "None"}
                </p>

                <h3>Hourly Scaling Details</h3>

                <div style={{ overflowX: "auto" }}>
                  <table className="cost-table">
                    <thead>
                      <tr>
                        <th>Hour</th>
                        <th>Traffic (RPS)</th>
                        <th>Required</th>
                        <th>Available</th>
                        <th>SLA Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.elasticity.hourlySimulation.map(item => (
                        <tr key={item.hour}>
                          <td>{item.hour}:00</td>
                          <td>{item.rps}</td>
                          <td>{item.requiredInstances}</td>
                          <td>{item.availableInstances}</td>
                          <td>{item.slaBreached ? "BREACH" : "OK"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <h3 style={{ marginTop: "30px" }}>
                Cloud Architecture Recommendation
              </h3>

              <p><b>Service Model:</b> {result.serviceModel}</p>
              <p>{result.serviceReason}</p>
              <p><b>Deployment Model:</b> {result.deploymentModel}</p>
              <p>{result.deploymentReason}</p>

              <h3 style={{ marginTop: "25px" }}>
                Recommended Budget Option
              </h3>

              <p>
                {result.options.reduce((best, option) =>
                  option.total < best.total ? option : best
                ).name}
              </p>

              <hr />

              <h3>Save & Share Scenario</h3>

              <button onClick={saveScenario} disabled={saving}>
                {saving ? "Saving..." : "Save Scenario & Generate Link"}
              </button>

              {shareUrl && (
                <div style={{ marginTop: "15px" }}>
                  <p><b>Scenario saved! Share this link:</b></p>
                  <input readOnly value={shareUrl} />

                  <button onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    alert("Link copied!");
                  }}>
                    Copy Share Link
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Compare Two Scenarios */}
        <section className="panel" style={{ marginTop: "25px" }}>
          <h2>⚖ Compare Two Scenarios</h2>

          <p>
            Compare the cost and architecture of two previously saved scenarios.
          </p>

          <label>Scenario 1 - Share Link or Scenario ID</label>
          <input
            type="text"
            placeholder="Paste first scenario link or ID"
            value={scenarioA}
            onChange={e => setScenarioA(e.target.value)}
          />

          <label>Scenario 2 - Share Link or Scenario ID</label>
          <input
            type="text"
            placeholder="Paste second scenario link or ID"
            value={scenarioB}
            onChange={e => setScenarioB(e.target.value)}
          />

          <button onClick={compareScenarios} disabled={comparing}>
            {comparing ? "Comparing..." : "Compare Scenarios →"}
          </button>

          {comparison && (
            <div className="result">
              <h3>Scenario Comparison Result</h3>

              <div style={{ overflowX: "auto" }}>
                <table className="cost-table">
                  <thead>
                    <tr>
                      <th>Details</th>
                      <th>Scenario 1</th>
                      <th>Scenario 2</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Application</td>
                      <td>{comparison.first.workload}</td>
                      <td>{comparison.second.workload}</td>
                    </tr>
                    <tr>
                      <td>Monthly Users</td>
                      <td>{comparison.first.users}</td>
                      <td>{comparison.second.users}</td>
                    </tr>
                    <tr>
                      <td>Peak RPS</td>
                      <td>{comparison.first.peakRps}</td>
                      <td>{comparison.second.peakRps}</td>
                    </tr>
                    <tr>
                      <td>Storage</td>
                      <td>{comparison.first.storageGB} GB</td>
                      <td>{comparison.second.storageGB} GB</td>
                    </tr>
                    <tr>
                      <td>Service Model</td>
                      <td>{comparison.first.result.serviceModel}</td>
                      <td>{comparison.second.result.serviceModel}</td>
                    </tr>
                    <tr>
                      <td>Deployment Model</td>
                      <td>{comparison.first.result.deploymentModel}</td>
                      <td>{comparison.second.result.deploymentModel}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3 style={{ marginTop: "25px" }}>
                Monthly Cost Comparison
              </h3>

              <div style={{ overflowX: "auto" }}>
                <table className="cost-table">
                  <thead>
                    <tr>
                      <th>Cloud Option</th>
                      <th>Scenario 1</th>
                      <th>Scenario 2</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.first.result.options.map(optionA => {
                      const optionB = comparison.second.result.options.find(
                        option => option.name === optionA.name
                      );

                      return (
                        <tr key={optionA.name}>
                          <td>{optionA.name}</td>
                          <td>{formatMoney(optionA.total)}</td>
                          <td>
                            {optionB
                              ? formatMoney(optionB.total)
                              : "Not available"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <h3 style={{ marginTop: "25px" }}>Budget Recommendation</h3>

              <p>
                <b>Scenario 1:</b>{" "}
                {comparison.first.result.options.reduce((best, option) =>
                  option.total < best.total ? option : best
                ).name}
              </p>

              <p>
                <b>Scenario 2:</b>{" "}
                {comparison.second.result.options.reduce((best, option) =>
                  option.total < best.total ? option : best
                ).name}
              </p>

              <button onClick={() => setComparison(null)}>
                Clear Comparison
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
