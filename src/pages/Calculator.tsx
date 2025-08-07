import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { Box, Typography, Button, Card, CardContent, CircularProgress, TextField, MenuItem, Paper } from '@mui/material';
import Analytics from '@mui/icons-material/Analytics';
import { GET_LAUNCHES } from '../graphql/queries';
import { useUser } from '../contexts/UserContext';
import LaunchList from '../components/LaunchList';
import EnergyCalculator from '../components/EnergyCalculator';
import LaunchChart from '../components/LaunchChart';

const Calculator: React.FC = () => {
  const { loading, error, data } = useQuery(GET_LAUNCHES);
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [filterMission, setFilterMission] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterRocket, setFilterRocket] = useState('');
  const pageSize = 10;
  const { currentUser } = useUser();

  if (loading) return <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>;
  if (error) return <Typography color="error">Error loading launches.</Typography>;

  const launches = data?.launchesPast || [];
  
  const permissionFiltered = currentUser.permission === 'admin' 
    ? launches 
    : currentUser.permission === 'analyst'
    ? launches.slice(0, 15)
    : launches.slice(0, 10);

  const getLaunchYear = (l: any) => {
    if (!l.launch_date_utc) return '';
    return String(new Date(l.launch_date_utc).getFullYear());
  };

  const filteredLaunches = permissionFiltered.filter((l: any) => {
    const missionMatch = filterMission ? l.mission_name.toLowerCase().includes(filterMission.toLowerCase()) : true;
    const yearMatch = filterYear ? getLaunchYear(l) === filterYear : true;
    const rocketMatch = filterRocket ? l.rocket.rocket_name === filterRocket : true;
    return missionMatch && yearMatch && rocketMatch;
  });

  const uniqueYears = Array.from(new Set(permissionFiltered.map((l: any) => getLaunchYear(l)))).filter(Boolean).sort();
  const uniqueRockets = Array.from(new Set(permissionFiltered.map((l: any) => l.rocket.rocket_name))).sort() as string[];

  const handleSelect = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const handleClearSelection = () => {
    setSelected([]);
  };

  const handleNextPage = () => {
    if ((page + 1) * pageSize < filteredLaunches.length) {
      setPage(page + 1);
    }
  };

  const handlePrevPage = () => {
    if (page > 0) {
      setPage(page - 1);
    }
  };

  const paginatedLaunches = filteredLaunches.slice(page * pageSize, (page + 1) * pageSize);
  const selectedLaunches = filteredLaunches.filter((l: any) => selected.includes(l.id));

  return (
    <Box sx={{ p: 3 }}>
      <Paper 
        elevation={0}
        sx={{ 
          p: 3, 
          mb: 3, 
          background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
          color: 'white',
          borderRadius: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Box sx={{ 
            p: 1.5, 
            borderRadius: 2, 
            background: 'rgba(255,255,255,0.2)',
            backdropFilter: 'blur(10px)',
          }}>
            <Analytics sx={{ fontSize: 32 }} />
          </Box>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
              SpaceX Energy Calculator
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 300 }}>
              Instantly visualize and calculate energy stats for SpaceX missions
            </Typography>
          </Box>
        </Box>
      </Paper>

      <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
        {/* Left: Launch List with Pagination */}
        <Box sx={{ flex: 1, minWidth: 320 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Available Launches
                </Typography>
                <Button 
                  variant="outlined" 
                  onClick={handleClearSelection}
                  disabled={selected.length === 0}
                  size="small"
                >
                  Clear Selection
                </Button>
              </Box>
              {/* Advanced Filters */}
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  label="Mission Name"
                  value={filterMission}
                  onChange={e => { setFilterMission(e.target.value); setPage(0); }}
                  size="small"
                  variant="outlined"
                  sx={{ flex: 1 }}
                />
                <TextField
                  select
                  label="Year"
                  value={filterYear}
                  onChange={e => { setFilterYear(e.target.value); setPage(0); }}
                  size="small"
                  variant="outlined"
                  sx={{ minWidth: 90 }}
                >
                  <MenuItem value="">All</MenuItem>
                  {(uniqueYears as string[]).map((year) => (
                    <MenuItem key={year} value={year}>{year}</MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  label="Rocket"
                  value={filterRocket}
                  onChange={e => { setFilterRocket(e.target.value); setPage(0); }}
                  size="small"
                  variant="outlined"
                  sx={{ minWidth: 120 }}
                >
                  <MenuItem value="">All</MenuItem>
                  {uniqueRockets.map((rocket: string) => (
                    <MenuItem key={rocket} value={rocket}>{rocket}</MenuItem>
                  ))}
                </TextField>
              </Box>
              <LaunchList
                launches={paginatedLaunches}
                selected={selected}
                onSelect={handleSelect}
                userPermission={currentUser.permission}
              />
              {/* Pagination Controls */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                <Button onClick={handlePrevPage} disabled={page === 0} size="small">Previous</Button>
                <Typography variant="body2">
                  {page * pageSize + 1} - {Math.min((page + 1) * pageSize, filteredLaunches.length)} of {filteredLaunches.length}
                </Typography>
                <Button onClick={handleNextPage} disabled={(page + 1) * pageSize >= filteredLaunches.length} size="small">Next</Button>
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Right: Live Calculation & Chart */}
        <Box sx={{ flex: 2, minWidth: 380 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Selection Summary
              </Typography>
              <Typography variant="body2" sx={{ mb: 2 }}>
                Selected: {selected.length} launches
              </Typography>
              <EnergyCalculator selectedLaunches={selectedLaunches} />
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Visual Comparison
              </Typography>
              <LaunchChart launches={selectedLaunches} />
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Permission Notice */}
      <Box sx={{ mt: 3, p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
        <Typography variant="body2">
          <strong>Access Level:</strong> {currentUser.permission.toUpperCase()} - 
          You can view and select from {filteredLaunches.length} of {launches.length} available launches.
        </Typography>
      </Box>
    </Box>
  );
};

export default Calculator;
