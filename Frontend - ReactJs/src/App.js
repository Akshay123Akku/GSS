// App.js
import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  Paper,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Collapse,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
} from "@mui/material";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import DataTable from "./components/DataTable";
import ProgramForm from "./components/ProgramForm";
import EngineerForm from "./components/EngineerForm";
import InitiativeForm from "./components/InitiativeForm";
import GenericForm from "./components/GenericForm";
import DemandForm from "./components/DemandForm";
import AllocationForm from "./components/AllocationForm";

import {
  dataService,
  programsService,
  initiativesService,
  engineersService,
  competenciesService,
  demandsService,
  allocationsService,
  rolesService,
} from "./services/apiService";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

// --- LoginPage component ---
function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("https://gss-initiative-api-bsgscaf2a0c9cbcq.eastus-01.azurewebsites.net/api/Authentication", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Login failed");
      }
      const data = await response.json();
      onLoginSuccess(data);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      sx={{ height: "100vh", backgroundColor: "#f5f5f5" }}
    >
      <Grid item xs={10} sm={6} md={4}>
        <Paper elevation={3} sx={{ p: 4 }}>
          {/* Header similar to Dashboard */}
          <Typography variant="h6" sx={{ mb: 3, fontWeight: "bold", color: "primary.main", textAlign: "center" }}>
          GSS Resource Management Dashboard
          </Typography>

          <Typography variant="h5" gutterBottom align="center">
            Login
          </Typography>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <form onSubmit={handleSubmit}>
            <TextField
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              fullWidth
              margin="normal"
              required
              autoComplete="username"
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              margin="normal"
              required
              autoComplete="current-password"
            />
            <Box sx={{ mt: 3, position: "relative" }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                disabled={loading}
              >
                Login
              </Button>
              {loading && (
                <CircularProgress
                  size={24}
                  sx={{
                    color: "primary.main",
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    marginTop: "-12px",
                    marginLeft: "-12px",
                  }}
                />
              )}
            </Box>
          </form>
          {/* Footer with orange color */}
          <Box sx={{ mt: 4, textAlign: "center", color: "orange", fontWeight: "bold" }}>
          © 2025 Allegion PLC
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
}

// --- DashboardPage component ---
const DashboardPage = ({
  programs,
  initiatives,
  demand,
  allocations,
  engineers,
  competencies,
  roles,
  userRole,
}) => {
  const [openProgramIds, setOpenProgramIds] = useState({});
  const [filterProgramID, setFilterProgramID] = useState("");
  const [filterInitiativeID, setFilterInitiativeID] = useState("");
  //const [filterCompetencyID, setFilterCompetencyID] = useState('');
  const [selectedFilterType, setSelectedFilterType] = useState("");

  // New filters for Competency chart
  const [filterCompetencyIDForChart, setFilterCompetencyIDForChart] = useState("");
  const [filterYearForChart, setFilterYearForChart] = useState("");
  const [filterMonthForChart, setFilterMonthForChart] = useState("");

  const toggleProgram = (programID) => {
    setOpenProgramIds((prev) => ({
      ...prev,
      [programID]: !prev[programID],
    }));
  };

  const [filterLocation, setFilterLocation] = useState("");
  const [filterEngineerCompetencyID, setFilterEngineerCompetencyID] = useState("");

  // --- New: Calculate HeadCount of Engineer Allocations ---
  const filteredAllocationsForHeadCount = allocations.filter((a) => {
    if (filterProgramID && a.programID !== filterProgramID) return false;
    if (filterInitiativeID && a.initiativeID !== filterInitiativeID) return false;
    return true;
  });
  const uniqueEngineerIds = new Set(filteredAllocationsForHeadCount.map((a) => a.engineerID));
  const headCount = uniqueEngineerIds.size;

  const uniquePillars = Array.from(new Set(competencies.map((c) => c.pillar).filter(Boolean)));

  // Get unique locations from engineers for the Location dropdown
  const uniqueLocations = Array.from(new Set(engineers.map((e) => e.location).filter(Boolean)));

  const [filterPillar, setFilterPillar] = useState("");

  // Filter engineers based on location and competency filters
  const filteredEngineers = engineers.filter((e) => {
    if (filterLocation && e.location !== filterLocation) return false;
    if (filterEngineerCompetencyID && e.competency?.competencyID !== filterEngineerCompetencyID) return false;
    if (filterPillar && e.competency?.pillar !== filterPillar) return false;
    return true;
  });

  const initiativesByProgram = useMemo(() => {
    const map = {};
    initiatives.forEach((init) => {
      if (!map[init.programID]) map[init.programID] = [];
      map[init.programID].push(init);
    });
    return map;
  }, [initiatives]);

  const filteredInitiatives = filterProgramID
    ? initiatives.filter((i) => i.programID === filterProgramID)
    : initiatives;

  const filteredCompetencies = filterInitiativeID
    ? demand
        .filter((d) => d.initiativeID === filterInitiativeID)
        .map((d) => competencies.find((c) => c.competencyID === d.competencyID))
        .filter(Boolean)
    : competencies;

  const uniqueCompetencies = Array.from(new Set(filteredCompetencies.map((c) => c.competencyID)))
    .map((id) => competencies.find((c) => c.competencyID === id))
    .filter(Boolean);

  const getMonthYear = (year, month) => `${year}-${month.toString().padStart(2, "0")}`;

  const filteredDemand = demand.filter((d) => {
    if (filterProgramID && d.programID !== filterProgramID) return false;
    if (filterInitiativeID && d.initiativeID !== filterInitiativeID) return false;
    // if (filterCompetencyID && d.competencyID !== filterCompetencyID) return false;
    return true;
  });

  const filteredAllocations = allocations.filter((a) => {
    if (filterProgramID && a.programID !== filterProgramID) return false;
    if (filterInitiativeID && a.initiativeID !== filterInitiativeID) return false;
    // if (filterCompetencyID && a.engineerCompetency?.competencyID !== filterCompetencyID) return false;
    return true;
  });

  const allMonthYearsSet = new Set();
  filteredDemand.forEach((d) => allMonthYearsSet.add(getMonthYear(d.year, d.month)));
  filteredAllocations.forEach((a) => allMonthYearsSet.add(getMonthYear(a.year, a.month)));
  const allMonthYears = Array.from(allMonthYearsSet).sort();

  const demandByMonthYear = {};
  filteredDemand.forEach((d) => {
    const key = getMonthYear(d.year, d.month);
    demandByMonthYear[key] = (demandByMonthYear[key] || 0) + (d.requiredCount || 0);
  });

  const allocationByMonthYear = {};
  filteredAllocations.forEach((a) => {
    const key = getMonthYear(a.year, a.month);
    allocationByMonthYear[key] = (allocationByMonthYear[key] || 0) + (a.allocationData || 0);
  });

  const demandVsAllocationsData = {
    labels: allMonthYears.map((ym) => {
      const [year, month] = ym.split("-");
      const date = new Date(year, Number(month) - 1);
      return date.toLocaleString("default", { month: "short", year: "numeric" });
    }),
    datasets: [
      {
        label: "Demand (Required Count)",
        data: allMonthYears.map((ym) => demandByMonthYear[ym] || 0),
        backgroundColor: "#1976d2",
      },
      {
        label: "Allocations (Sum of Allocation Data)",
        data: allMonthYears.map((ym) => allocationByMonthYear[ym] || 0),
        backgroundColor: "#ff9800",
      },
    ],
  };

  // Unique years and months for competency chart filters
  const uniqueYears = Array.from(new Set(demand.map((d) => d.year))).sort();
  const uniqueMonths = Array.from(new Set(demand.map((d) => d.month))).sort((a, b) => a - b);

  // Filter demand and allocations for competency chart based on filters
  const filteredDemandForCompetencyChart = demand.filter((d) => {
    if (filterCompetencyIDForChart && d.competencyID !== filterCompetencyIDForChart) return false;
    if (filterYearForChart && d.year !== filterYearForChart) return false;
    if (filterMonthForChart && d.month !== filterMonthForChart) return false;
    return true;
  });

  const filteredAllocationsForCompetencyChart = allocations.filter((a) => {
    if (filterCompetencyIDForChart && a.engineerCompetency?.competencyID !== filterCompetencyIDForChart) return false;
    if (filterYearForChart && a.year !== filterYearForChart) return false;
    if (filterMonthForChart && a.month !== filterMonthForChart) return false;
    return true;
  });

  // --- NEW: Demand vs Allocations by Competency over Time (Month-Year X axis) ---

  // Helper function to format "MMM YYYY"
  const formatMonthYear = (year, month) => {
    const d = new Date(year, month - 1);
    return d.toLocaleString("default", { month: "short", year: "numeric" });
  };

  // Collect all month-year labels from filtered data
  const monthYearSet = new Set();
  filteredDemandForCompetencyChart.forEach((d) =>
    monthYearSet.add(formatMonthYear(d.year, d.month))
  );
  filteredAllocationsForCompetencyChart.forEach((a) =>
    monthYearSet.add(formatMonthYear(a.year, a.month))
  );
  const allMonthYearsForComp = Array.from(monthYearSet).sort((a, b) => {
    const da = new Date(a);
    const db = new Date(b);
    return da - db;
  });

  // Aggregate demand and allocation sums by month-year
  const demandByMonthYearForComp = {};
  filteredDemandForCompetencyChart.forEach((d) => {
    const key = formatMonthYear(d.year, d.month);
    demandByMonthYearForComp[key] = (demandByMonthYearForComp[key] || 0) + (d.requiredCount || 0);
  });

  const allocationByMonthYearForComp = {};
  filteredAllocationsForCompetencyChart.forEach((a) => {
    const key = formatMonthYear(a.year, a.month);
    allocationByMonthYearForComp[key] = (allocationByMonthYearForComp[key] || 0) + (a.allocationData || 0);
  });

  const demandVsAllocationByCompetencyTimeData = {
    labels: allMonthYearsForComp,
    datasets: [
      {
        label: "Demand (Required Count)",
        data: allMonthYearsForComp.map((my) => demandByMonthYearForComp[my] || 0),
        backgroundColor: "#1976d2",
      },
      {
        label: "Allocations (Sum of Allocation Data)",
        data: allMonthYearsForComp.map((my) => allocationByMonthYearForComp[my] || 0),
        backgroundColor: "#ff9800",
      },
    ],
  };

  let selectedFilterValue = "";
  if (selectedFilterType === "programID") selectedFilterValue = filterProgramID;
  else if (selectedFilterType === "initiativeID") selectedFilterValue = filterInitiativeID;
  // else if (selectedFilterType === 'competencyID') selectedFilterValue = filterCompetencyID;

  const lineDemand =
    selectedFilterType && selectedFilterValue
      ? demand.filter((d) => d[selectedFilterType] === selectedFilterValue)
      : demand;

  const lineMonthYearsSet = new Set();
  lineDemand.forEach((d) => lineMonthYearsSet.add(getMonthYear(d.year, d.month)));
  const lineMonthYears = Array.from(lineMonthYearsSet).sort();

  const requiredByMonthYear = {};
  const forecastedByMonthYear = {};
  lineDemand.forEach((d) => {
    const key = getMonthYear(d.year, d.month);
    requiredByMonthYear[key] = (requiredByMonthYear[key] || 0) + (d.requiredCount || 0);
    forecastedByMonthYear[key] = (forecastedByMonthYear[key] || 0) + (d.forecastedCount || 0);
  });

  const historicalForecastedData = {
    labels: lineMonthYears.map((ym) => {
      const [year, month] = ym.split("-");
      const date = new Date(year, Number(month) - 1);
      return date.toLocaleString("default", { month: "short", year: "numeric" });
    }),
    datasets: [
      {
        label: "Historical Demand Over Time",
        data: lineMonthYears.map((ym) => requiredByMonthYear[ym] || 0),
        borderColor: "#1976d2",
        backgroundColor: "#1976d2",
        fill: false,
        tension: 0.1,
      },
    ],
  };

  const rolesMap = roles.reduce((acc, r) => {
    acc[r.roleID] = r.name;
    return acc;
  }, {});

  // Determine button disabled states based on userRole:
  // Role- ReadOnlyUser: disable Add, Edit, Delete buttons everywhere
  // Role Admin: everything enabled
  // Role Manager: Add/Edit/Delete disabled for Program and Initiative only

  const isReadOnlyUser = userRole === "ReadOnlyUser";
  const isAdmin = userRole === "Admin";
  const isManager = userRole === "Manager";

  // For Programs and Initiatives:
  const programInitiativeButtonsDisabled = isReadOnlyUser || isManager;
  // For others:
  const otherEntitiesButtonsDisabled = isReadOnlyUser;

  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={4}>
        {/* Programs & Initiatives */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold", color: "blue" }}>
              Programs & Initiatives
            </Typography>
            <TableContainer>
              <Table size="small" aria-label="programs table">
                <TableHead>
                  <TableRow>
                    <TableCell />
                    <TableCell>Program Name</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>End Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {programs.map((program) => (
                    <React.Fragment key={program.programID}>
                      <TableRow hover>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => toggleProgram(program.programID)}
                            aria-label="expand row"
                          >
                            {openProgramIds[program.programID] ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                          </IconButton>
                        </TableCell>
                        <TableCell>{program.name}</TableCell>
                        <TableCell>{program.description}</TableCell>
                        <TableCell>
                          <Chip
                            label={program.status}
                            color={program.status === "Active" ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{new Date(program.startDate).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(program.endDate).toLocaleDateString()}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                          <Collapse in={openProgramIds[program.programID]} timeout="auto" unmountOnExit>
                            <Box sx={{ margin: 1 }}>
                              <Typography variant="subtitle1" gutterBottom component="div">
                                Initiatives
                              </Typography>
                              <Table size="small" aria-label="initiatives">
                                <TableHead>
                                  <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Priority</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Start Date</TableCell>
                                    <TableCell>End Date</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {(initiativesByProgram[program.programID] || []).map((init) => (
                                    <TableRow key={init.initiativeID} hover>
                                      <TableCell>{init.name}</TableCell>
                                      <TableCell>{init.priority}</TableCell>
                                      <TableCell>
                                        <Chip
                                          label={init.status}
                                          color={
                                            {
                                              "In Progress": "primary",
                                              Completed: "success",
                                              Roadmap: "warning",
                                              Archived: "default",
                                              Active: "success",
                                            }[init.status] || "default"
                                          }
                                          size="small"
                                        />
                                      </TableCell>
                                      <TableCell>{new Date(init.startDate).toLocaleDateString()}</TableCell>
                                      <TableCell>{new Date(init.endDate).toLocaleDateString()}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Demand vs Allocations Chart with dropdown filters */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold", color: "purple" }}>
              Demand vs Allocations Over Time
            </Typography>

            <Box sx={{ mb: 2, display: "flex", gap: 2, flexWrap: "wrap" }}>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Program</InputLabel>
                <Select
                  value={filterProgramID}
                  label="Program"
                  onChange={(e) => {
                    setFilterProgramID(e.target.value);
                    setFilterInitiativeID("");
                    //  setFilterCompetencyID('');
                  }}
                >
                  <MenuItem value="">All</MenuItem>
                  {programs.map((p) => (
                    <MenuItem key={p.programID} value={p.programID}>
                      {p.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Initiative</InputLabel>
                <Select
                  value={filterInitiativeID}
                  label="Initiative"
                  onChange={(e) => {
                    setFilterInitiativeID(e.target.value);
                    //  setFilterCompetencyID('');
                  }}
                  disabled={!filterProgramID}
                >
                  <MenuItem value="">All</MenuItem>
                  {filteredInitiatives.map((i) => (
                    <MenuItem key={i.initiativeID} value={i.initiativeID}>
                      {i.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Bar data={demandVsAllocationsData} options={{ responsive: true }} />
          </Paper>
        </Grid>

        {/* Demand vs Allocations by Competency Chart with filters */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold", color: "brown" }}>
              Demand vs Allocations by Competency Over Time
            </Typography>

            <Box sx={{ mb: 2, display: "flex", gap: 2, flexWrap: "wrap" }}>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>Competency</InputLabel>
                <Select
                  value={filterCompetencyIDForChart}
                  label="Competency"
                  onChange={(e) => setFilterCompetencyIDForChart(e.target.value)}
                >
                  <MenuItem value="">All Competencies</MenuItem>
                  {competencies.map((c) => (
                    <MenuItem key={c.competencyID} value={c.competencyID}>
                      {c.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Year</InputLabel>
                <Select
                  value={filterYearForChart}
                  label="Year"
                  onChange={(e) => setFilterYearForChart(e.target.value)}
                >
                  <MenuItem value="">All Years</MenuItem>
                  {uniqueYears.map((year) => (
                    <MenuItem key={year} value={year}>
                      {year}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Month</InputLabel>
                <Select
                  value={filterMonthForChart}
                  label="Month"
                  onChange={(e) => setFilterMonthForChart(e.target.value)}
                >
                  <MenuItem value="">All Months</MenuItem>
                  {uniqueMonths.map((month) => {
                    const monthName = new Date(2000, month - 1).toLocaleString("default", {
                      month: "short",
                    });
                    return (
                      <MenuItem key={month} value={month}>
                        {monthName}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            </Box>

            <Bar
              data={demandVsAllocationByCompetencyTimeData}
              options={{
                responsive: true,
                scales: {
                  x: {
                    title: { display: true, text: "Month - Year" },
                  },
                  y: {
                    beginAtZero: true,
                    title: { display: true, text: "Count" },
                  },
                },
                plugins: {
                  legend: { position: "bottom" },
                },
              }}
            />
          </Paper>
        </Grid>

        {/* Engineer Allocations with Program/Initiative filters */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold", color: "green" }}>
              Engineer Allocations to Initiatives
            </Typography>

            {/* Filters */}
            <Box sx={{ mb: 2, display: "flex", gap: 2, flexWrap: "wrap" }}>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Program</InputLabel>
                <Select
                  value={filterProgramID}
                  label="Program"
                  onChange={(e) => {
                    setFilterProgramID(e.target.value);
                    setFilterInitiativeID(""); // reset initiative when program changes
                  }}
                >
                  <MenuItem value="">All Programs</MenuItem>
                  {programs.map((p) => (
                    <MenuItem key={p.programID} value={p.programID}>
                      {p.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Initiative</InputLabel>
                <Select
                  value={filterInitiativeID}
                  label="Initiative"
                  disabled={!filterProgramID}
                  onChange={(e) => setFilterInitiativeID(e.target.value)}
                >
                  <MenuItem value="">All Initiatives</MenuItem>
                  {initiatives
                    .filter((i) => !filterProgramID || i.programID === filterProgramID)
                    .map((i) => (
                      <MenuItem key={i.initiativeID} value={i.initiativeID}>
                        {i.name}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Box>

            {/* Filtered Table */}
            <TableContainer>
              <Table size="small" aria-label="allocations table">
                <TableHead>
                  <TableRow>
                    <TableCell>Engineer</TableCell>
                    <TableCell>Roles</TableCell>
                    <TableCell>Competency</TableCell> {/* Added Competency column */}
                    <TableCell>Initiative</TableCell>
                    <TableCell>Year</TableCell>
                    <TableCell>Month</TableCell>
                    <TableCell>Allocation %</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {allocations
                    .filter((a) => {
                      if (filterProgramID && a.programID !== filterProgramID) return false;
                      if (filterInitiativeID && a.initiativeID !== filterInitiativeID) return false;
                      return true;
                    })
                    .map((a) => {
                      // lookup engineer and roles
                      const eng = engineers.find((e) => e.engineerID === a.engineerID) || {};
                      const rolesMap = roles.reduce((acc, r) => {
                        acc[r.roleID] = r.name;
                        return acc;
                      }, {});
                      const rolesList = eng.roles?.map((r) => rolesMap[r.roleID]).join(", ") || "N/A";

                      // convert numeric month to short name:
                      const monthNum = Number(a.month);
                      const monthName =
                        monthNum >= 1 && monthNum <= 12
                          ? new Date(2000, monthNum - 1).toLocaleString("default", { month: "short" })
                          : a.month;

                      return (
                        <TableRow key={a.allocationID} hover>
                          <TableCell>{a.engineerName || eng.name || "Unknown"}</TableCell>
                          <TableCell>{rolesList}</TableCell>
                          <TableCell>{eng.competency?.name || "N/A"}</TableCell> {/* Competency cell */}
                          <TableCell>{a.initiativeName}</TableCell>
                          <TableCell>{a.year}</TableCell>
                          <TableCell>{monthName}</TableCell>
                          <TableCell>{(a.allocationData * 100).toFixed(0)}%</TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* HeadCount of Engineer Allocations */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, textAlign: "center" }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold", color: "teal" }}>
              HeadCount of Engineer Allocations
            </Typography>
            <Typography variant="h3" color="textPrimary">
              {headCount}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {filterProgramID
                ? `Program: ${programs.find((p) => p.programID === filterProgramID)?.name || ""}`
                : "All Programs"}
              {filterInitiativeID
                ? `, Initiative: ${initiatives.find((i) => i.initiativeID === filterInitiativeID)?.name || ""}`
                : ""}
            </Typography>
          </Paper>
        </Grid>

        {/* Engineers Summary */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold", color: "orange" }}>
              Engineers, Roles & Competencies
            </Typography>

            {/* Filters */}
            <Box sx={{ mb: 2, display: "flex", gap: 2, flexWrap: "wrap" }}>
              {/* Location Filter */}
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Location</InputLabel>
                <Select value={filterLocation} label="Location" onChange={(e) => setFilterLocation(e.target.value)}>
                  <MenuItem value="">All Locations</MenuItem>
                  {uniqueLocations.map((loc) => (
                    <MenuItem key={loc} value={loc}>
                      {loc}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Pillar</InputLabel>
                <Select value={filterPillar} label="Pillar" onChange={(e) => setFilterPillar(e.target.value)}>
                  <MenuItem value="">All Pillars</MenuItem>
                  {uniquePillars.map((pillar) => (
                    <MenuItem key={pillar} value={pillar}>
                      {pillar}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Competency Filter */}
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>Competency</InputLabel>
                <Select
                  value={filterEngineerCompetencyID}
                  label="Competency"
                  onChange={(e) => setFilterEngineerCompetencyID(e.target.value)}
                >
                  <MenuItem value="">All Competencies</MenuItem>
                  {competencies.map((c) => (
                    <MenuItem key={c.competencyID} value={c.competencyID}>
                      {c.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Filtered Engineers Table */}
            <TableContainer>
              <Table size="small" aria-label="engineers table">
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Pillar</TableCell>
                    <TableCell>Competency</TableCell>
                    <TableCell>Roles</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredEngineers.map((eng) => {
                    const engRoles = eng.roles?.map((r) => rolesMap[r.roleID])?.join(", ") || "N/A";
                    return (
                      <TableRow key={eng.engineerID} hover>
                        <TableCell>{eng.name}</TableCell>
                        <TableCell>{eng.location}</TableCell>
                        <TableCell>{eng.competency?.pillar || "N/A"}</TableCell>
                        <TableCell>{eng.competency?.name || "N/A"}</TableCell>
                        <TableCell>{engRoles}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Historical & Forecasted Demand Over Time */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold", color: "red" }}>
              Historical Demand Over Time
            </Typography>

            <Box sx={{ mb: 2, display: "flex", gap: 2, flexWrap: "wrap" }}>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>Filter by</InputLabel>
                <Select
                  value={selectedFilterType}
                  label="Filter by"
                  onChange={(e) => {
                    setSelectedFilterType(e.target.value);
                    setFilterProgramID("");
                    setFilterInitiativeID("");
                    // setFilterCompetencyID('');
                  }}
                >
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="programID">Program</MenuItem>
                  <MenuItem value="initiativeID">Initiative</MenuItem>
                </Select>
              </FormControl>

              {selectedFilterType === "programID" && (
                <FormControl size="small" sx={{ minWidth: 180 }}>
                  <InputLabel>Program</InputLabel>
                  <Select value={filterProgramID} label="Program" onChange={(e) => setFilterProgramID(e.target.value)}>
                    <MenuItem value="">Select Program</MenuItem>
                    {programs.map((p) => (
                      <MenuItem key={p.programID} value={p.programID}>
                        {p.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              {selectedFilterType === "initiativeID" && (
                <FormControl size="small" sx={{ minWidth: 180 }}>
                  <InputLabel>Initiative</InputLabel>
                  <Select value={filterInitiativeID} label="Initiative" onChange={(e) => setFilterInitiativeID(e.target.value)}>
                    <MenuItem value="">Select Initiative</MenuItem>
                    {initiatives.map((i) => (
                      <MenuItem key={i.initiativeID} value={i.initiativeID}>
                        {i.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </Box>

            <Line
              data={historicalForecastedData}
              options={{
                responsive: true,
                interaction: { mode: "nearest", intersect: false },
                stacked: false,
                plugins: { legend: { position: "bottom" } },
                scales: {
                  y: { beginAtZero: true, title: { display: true, text: "Count" } },
                  x: { title: { display: true, text: "Time" } },
                },
              }}
            />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
// --- End DashboardPage component ---

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userData, setUserData] = useState(null); // store user info or token if needed
  const [userRole, setUserRole] = useState(null);

// continuation of App.js from where it was cut off...

const [data, setData] = useState({
  programs: [],
  initiatives: [],
  engineers: [],
  competencies: [],
  demand: [],
  allocations: [],
  roles: [],
  engineerRoles: [],
});
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
const [activeTab, setActiveTab] = useState(0);
const [formState, setFormState] = useState({
  type: null,
  mode: null,
  open: false,
  data: null,
});
const [deleteDialog, setDeleteDialog] = useState({
  open: false,
  type: null,
  item: null,
});

const { programs, initiatives, engineers, competencies, demand, allocations, roles } = data;

useEffect(() => {
  if (isAuthenticated) {
    loadData();
  }
}, [isAuthenticated]);

const loadData = async () => {
  try {
    setLoading(true);
    setError(null);
    const apiData = await dataService.getAllData();
    setData(apiData);
  } catch (err) {
    setError("Failed to load data from API. Please ensure the API is running.");
    console.error("Error loading data:", err);
  } finally {
    setLoading(false);
  }
};

const getServiceForEntity = (entityType) => {
  const serviceMap = {
    programs: programsService,
    initiatives: initiativesService,
    engineers: engineersService,
    competencies: competenciesService,
    demand: demandsService,
    allocations: allocationsService,
    roles: rolesService,
  };
  return serviceMap[entityType];
};

const getIdField = (entityType) => {
  const idFields = {
    programs: "programID",
    initiatives: "initiativeID",
    engineers: "engineerID",
    competencies: "competencyID",
    demand: "demandID",
    allocations: "allocationID",
    roles: "roleID",
  };
  return idFields[entityType];
};

const handleAdd = (entityType) => {
  // Disable Add based on role and entityType
  if (userRole === "ReadOnlyUser") return;
  if (userRole === "Manager" && (entityType === "programs" || entityType === "initiatives")) return;

  setFormState({ type: entityType, mode: "add", open: true, data: null });
};

const handleEdit = (entityType, item) => {
  // Disable Edit based on role and entityType
  if (userRole === "ReadOnlyUser") return;
  if (userRole === "Manager" && (entityType === "programs" || entityType === "initiatives")) return;

  setFormState({ type: entityType, mode: "edit", open: true, data: item });
};

const handleDelete = (entityType, item) => {
  // Disable Delete based on role and entityType
  if (userRole === "ReadOnlyUser") return;
  if (userRole === "Manager" && (entityType === "programs" || entityType === "initiatives")) return;

  setDeleteDialog({ open: true, type: entityType, item });
};

const confirmDelete = async () => {
  try {
    const { type, item } = deleteDialog;
    const service = getServiceForEntity(type);
    const idField = getIdField(type);
    await service.delete(item[idField]);
    await loadData();
    setDeleteDialog({ open: false, type: null, item: null });
  } catch (err) {
    setError("Failed to delete item");
    console.error("Delete error:", err);
  }
};

const handleSave = async (entityType, formData) => {
  try {
    const service = getServiceForEntity(entityType);
    const idField = getIdField(entityType);
    if (formState.mode === "add") {
      await service.create(formData);
    } else {
      await service.update(formData[idField], formData);
    }
    await loadData();
    setFormState({ type: null, mode: null, open: false, data: null });
  } catch (err) {
    setError("Failed to save item");
    console.error("Save error:", err);
  }
};

const closeForm = () => {
  setFormState({ type: null, mode: null, open: false, data: null });
};

// Handle login success - set user role from API response roles array (assuming first role)
const onLoginSuccess = (user) => {
  setIsAuthenticated(true);
  setUserData(user);
  if (user.roles && user.roles.length > 0) {
    setUserRole(user.roles[0]);
  } else {
    setUserRole(null);
  }
};

if (!isAuthenticated) {
  return <LoginPage onLoginSuccess={onLoginSuccess} />;
}

// Determine button disabled states based on userRole:
// Role- ReadOnlyUser: disable Add, Edit, Delete buttons everywhere
// Role Admin: everything enabled
// Role Manager: Add/Edit/Delete disabled for Program and Initiative only

const isReadOnlyUser = userRole === "ReadOnlyUser";
const isAdmin = userRole === "Admin";
const isManager = userRole === "Manager";

// For Programs and Initiatives:
const programInitiativeButtonsDisabled = isReadOnlyUser || isManager;
// For others:
const otherEntitiesButtonsDisabled = isReadOnlyUser;

return (
  <Box>
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          GSS Resource Management Dashboard
        </Typography>
        {loading && <CircularProgress color="inherit" size={24} />}
        <Button
          color="inherit"
          onClick={() => {
            setIsAuthenticated(false);
            setUserData(null);
            setUserRole(null);
          }}
          sx={{ ml: 2 }}
        >
          Logout
        </Button>
      </Toolbar>
    </AppBar>

    <Box sx={{ p: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
          <CircularProgress size={60} />
        </Box>
      ) : (
        <>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
            <Tab label="Dashboard" />
            <Tab label="Programs" />
            <Tab label="Initiatives" />
            <Tab label="Engineers" />
            <Tab label="Competencies" />
            <Tab label="Demand" />
            <Tab label="Allocations" />
            <Tab label="Roles" />
          </Tabs>

          <TabPanel value={activeTab} index={0}>
            <DashboardPage
              programs={programs}
              initiatives={initiatives}
              demand={demand}
              allocations={allocations}
              engineers={engineers}
              competencies={competencies}
              roles={roles}
              userRole={userRole}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            <DataTable
              title="Programs"
              data={programs}
              columns={[
                { key: "programID", label: "ID" },
                { key: "name", label: "Name" },
                { key: "description", label: "Description" },
                { key: "startDate", label: "Start Date" },
                { key: "endDate", label: "End Date" },
                { key: "status", label: "Status" },
              ]}
              onAdd={() => !programInitiativeButtonsDisabled && handleAdd("programs")}
              onEdit={(item) => !programInitiativeButtonsDisabled && handleEdit("programs", item)}
              onDelete={(item) => !programInitiativeButtonsDisabled && handleDelete("programs", item)}
              renderCell={(row, key) => {
                if (key === "status") {
                  return (
                    <Chip label={row[key]} color={row[key] === "Active" ? "success" : "default"} size="small" />
                  );
                }
                if (key === "startDate" || key === "endDate") {
                  return new Date(row[key]).toLocaleDateString();
                }
                return row[key];
              }}
              disableActions={programInitiativeButtonsDisabled}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            <DataTable
              title="Initiatives"
              data={initiatives}
              columns={[
                { key: "initiativeID", label: "ID" },
                { key: "name", label: "Name" },
                { key: "programID", label: "Program" },
                { key: "priority", label: "Priority" },
                { key: "status", label: "Status" },
                { key: "startDate", label: "Start Date" },
                { key: "endDate", label: "End Date" },
              ]}
              onAdd={() => !programInitiativeButtonsDisabled && handleAdd("initiatives")}
              onEdit={(item) => !programInitiativeButtonsDisabled && handleEdit("initiatives", item)}
              onDelete={(item) => !programInitiativeButtonsDisabled && handleDelete("initiatives", item)}
              renderCell={(row, key) => {
                if (key === "programID") {
                  const program = programs.find((p) => p.programID === row.programID);
                  return program ? program.name : "Unknown";
                }
                if (key === "priority") {
                  const priorityMap = { 1: "P1", 2: "P2", 3: "P3", 4: "P4", 5: "P5" };
                  const label = priorityMap[row.priority] || "Unknown";
                  const colors = { High: "error", Medium: "warning", Low: "success", "Very Low": "default" };
                  return <Chip label={label} color={colors[label]} size="small" />;
                }
                if (key === "status") {
                  const colors = {
                    "In Progress": "primary",
                    Completed: "success",
                    Roadmap: "warning",
                    Archived: "default",
                    Active: "success",
                  };
                  return <Chip label={row.status} color={colors[row.status] || "default"} size="small" />;
                }
                if (key === "startDate" || key === "endDate") {
                  const date = new Date(row[key]);
                  return isNaN(date) ? "" : date.toLocaleDateString();
                }
                return row[key];
              }}
              disableActions={programInitiativeButtonsDisabled}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            <DataTable
              title="Engineers"
              data={engineers}
              columns={[
                { key: "engineerID", label: "ID" },
                { key: "name", label: "Name" },
                { key: "location", label: "Location" },
                { key: "competency", label: "Competency" },
                { key: "pillar", label: "Pillar" },
              ]}
              onAdd={() => !otherEntitiesButtonsDisabled && handleAdd("engineers")}
              onEdit={(item) => !otherEntitiesButtonsDisabled && handleEdit("engineers", item)}
              onDelete={(item) => !otherEntitiesButtonsDisabled && handleDelete("engineers", item)}
              renderCell={(row, key) => {
                if (key === "competency") {
                  return row.competency ? row.competency.name : "Unknown";
                }
                if (key === "pillar") {
                  return row.competency?.pillar || "N/A";
                }
                return row[key];
              }}
              disableActions={otherEntitiesButtonsDisabled}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={4}>
            <DataTable
              title="Competencies"
              data={competencies}
              columns={[
                { key: "competencyID", label: "ID" },
                { key: "name", label: "Name" },
              ]}
              onAdd={() => !otherEntitiesButtonsDisabled && handleAdd("competencies")}
              onEdit={(item) => !otherEntitiesButtonsDisabled && handleEdit("competencies", item)}
              onDelete={(item) => !otherEntitiesButtonsDisabled && handleDelete("competencies", item)}
              disableActions={otherEntitiesButtonsDisabled}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={5}>
            <DataTable
              title="Demand"
              data={demand}
              columns={[
                { key: "demandID", label: "ID" },
                { key: "initiativeName", label: "Initiative" },
                { key: "competencyName", label: "Competency" },
                { key: "year", label: "Year" },
                { key: "month", label: "Month" },
                { key: "requiredCount", label: "Required" },
              ]}
              onAdd={() => !otherEntitiesButtonsDisabled && handleAdd("demand")}
              onEdit={(item) => !otherEntitiesButtonsDisabled && handleEdit("demand", item)}
              onDelete={(item) => !otherEntitiesButtonsDisabled && handleDelete("demand", item)}
              renderCell={(row, key) => {
                if (key === "initiativeName") return row.initiativeName;
                if (key === "competencyName") return row.competencyName;
                if (key === "year") return row.year;
                if (key === "month") {
                  const monthNumber = Number(row.month);
                  if (monthNumber >= 1 && monthNumber <= 12) {
                    const date = new Date(2000, monthNumber - 1);
                    return date.toLocaleString("default", { month: "short" });
                  }
                  return row.month;
                }
                if (key === "demandID" || key === "requiredCount") return row[key];
                return row[key];
              }}
              disableActions={otherEntitiesButtonsDisabled}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={6}>
            <DataTable
              title="Allocations"
              data={allocations}
              columns={[
                { key: "allocationID", label: "ID" },
                { key: "engineerName", label: "Engineer" },
                { key: "competencyName", label: "Competency" },
                { key: "initiativeName", label: "Initiative" },
                { key: "year", label: "Year" },
                { key: "month", label: "Month" },
                { key: "allocationData", label: "Allocation" },
              ]}
              onAdd={() => !otherEntitiesButtonsDisabled && handleAdd("allocations")}
              onEdit={(item) => !otherEntitiesButtonsDisabled && handleEdit("allocations", item)}
              onDelete={(item) => !otherEntitiesButtonsDisabled && handleDelete("allocations", item)}
              renderCell={(row, key) => {
                if (key === "allocationData") {
                  return `${(row[key] * 100).toFixed(0)}%`;
                }
                if (key === "engineerName") return row.engineerName;
                if (key === "competencyName") return row.engineerCompetency?.name || "N/A";
                if (key === "initiativeName") return row.initiativeName;
                if (key === "year") return row.year;
                if (key === "month") {
                  const monthNum = Number(row.month);
                  if (monthNum >= 1 && monthNum <= 12) {
                    const date = new Date(2000, monthNum - 1);
                    return date.toLocaleString("default", { month: "short" });
                  }
                  return row.month;
                }
                return row[key];
              }}
              disableActions={otherEntitiesButtonsDisabled}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={7}>
            <DataTable
              title="Roles"
              data={roles}
              columns={[
                { key: "roleID", label: "ID" },
                { key: "name", label: "Name" },
              ]}
              onAdd={() => !otherEntitiesButtonsDisabled && handleAdd("roles")}
              onEdit={(item) => !otherEntitiesButtonsDisabled && handleEdit("roles", item)}
              onDelete={(item) => !otherEntitiesButtonsDisabled && handleDelete("roles", item)}
              disableActions={otherEntitiesButtonsDisabled}
            />
          </TabPanel>
        </>
      )}
    </Box>

    {/* Forms */}
    <ProgramForm
      open={formState.open && formState.type === "programs"}
      onClose={closeForm}
      program={formState.data}
      onSave={(formData) => handleSave("programs", formData)}
      mode={formState.mode}
    />

    <EngineerForm
      open={formState.open && formState.type === "engineers"}
      onClose={closeForm}
      engineer={formState.data}
      onSave={(formData) => handleSave("engineers", formData)}
      mode={formState.mode}
      competencies={competencies}
    />

    <InitiativeForm
      open={formState.open && formState.type === "initiatives"}
      onClose={closeForm}
      initiative={formState.data}
      onSave={(formData) => handleSave("initiatives", formData)}
      mode={formState.mode}
      programs={programs}
    />

    <GenericForm
      open={formState.open && formState.type === "competencies"}
      onClose={closeForm}
      item={formState.data}
      onSave={(formData) => handleSave("competencies", formData)}
      mode={formState.mode}
      title="Competency"
      fields={[{ key: "name", label: "Competency Name" }]}
    />

    <GenericForm
      open={formState.open && formState.type === "roles"}
      onClose={closeForm}
      item={formState.data}
      onSave={(formData) => handleSave("roles", formData)}
      mode={formState.mode}
      title="Role"
      fields={[{ key: "name", label: "Role Name" }]}
    />

    <DemandForm
      open={formState.open && formState.type === "demand"}
      onClose={closeForm}
      item={formState.data}
      onSave={(formData) => handleSave("demand", formData)}
      mode={formState.mode}
      title="Demand"
      fields={[
        { key: "initiativeID", label: "Initiative ID", type: "number" },
        { key: "competencyID", label: "Competency ID", type: "number" },
        { key: "year", label: "Year", type: "number" },
        { key: "month", label: "Month", type: "number" },
        { key: "requiredCount", label: "Required Count", type: "number" },
      ]}
    />

    <AllocationForm
      open={formState.open && formState.type === "allocations"}
      onClose={closeForm}
      item={formState.data}
      onSave={(formData) => handleSave("allocations", formData)}
      mode={formState.mode}
      title="Allocation"
      fields={[
        { key: "engineerID", label: "Engineer ID", type: "number" },
        { key: "initiativeID", label: "Initiative ID", type: "number" },
        { key: "year", label: "Year", type: "number" },
        { key: "month", label: "Month", type: "number" },
        { key: "allocationData", label: "Allocation", type: "number" },
      ]}
    />

    {/* Delete Confirmation Dialog */}
    <Dialog
      open={deleteDialog.open}
      onClose={() => setDeleteDialog({ open: false, type: null, item: null })}
    >
      <DialogTitle>Confirm Delete</DialogTitle>
      <DialogContent>
        Are you sure you want to delete this {deleteDialog.type?.slice(0, -1)}?
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setDeleteDialog({ open: false, type: null, item: null })}>
          Cancel
        </Button>
        <Button onClick={confirmDelete} color="error" variant="contained">
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  </Box>
);
}

// TabPanel helper component
const TabPanel = ({ children, value, index }) => (
<div hidden={value !== index} style={{ padding: "20px 0" }}>
  {value === index && children}
</div>
);

export default App;