import React from 'react';
import { useQuery } from '@apollo/client';
import { Card, CardContent, Typography, Box, CircularProgress, Paper, Chip, LinearProgress } from '@mui/material';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import ReactApexChart from 'react-apexcharts';
import { RocketLaunch, Speed, Analytics, TrendingUp, Science, Public } from '@mui/icons-material';
import { GET_LAUNCHES } from '../graphql/queries';
import { useUser } from '../contexts/UserContext';

const Dashboard: React.FC = () => {
  const { loading, error, data } = useQuery(GET_LAUNCHES);
  const { currentUser } = useUser();

  if (loading) return <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>;
  if (error) return <Typography color="error">Error loading dashboard data.</Typography>;

  const launches = data?.launchesPast || [];
  
  const filteredLaunches = currentUser.permission === 'admin' 
    ? launches 
    : currentUser.permission === 'analyst'
    ? launches.slice(0, 15)
    : launches.slice(0, 10);

  const totalLaunches = filteredLaunches.length;
  const successfulLaunches = filteredLaunches.filter((launch: any) => launch.launch_success).length;
  const successRate = totalLaunches > 0 ? (successfulLaunches / totalLaunches * 100) : 0;
  
  const totalMass = filteredLaunches.reduce((sum: number, launch: any) => 
    sum + (launch.rocket.rocket.mass?.kg || 0), 0);
  const avgMass = totalMass / totalLaunches;
  
  const totalEnergy = filteredLaunches.reduce((sum: number, launch: any) => {
    const mass = launch.rocket.rocket.mass?.kg || 0;
    return sum + (mass + mass * 15) * 1.35e7;
  }, 0);

  const missions = filteredLaunches.reduce((acc: any, launch: any) => {
    launch.payloads?.forEach((payload: any) => {
      const customer = payload.customers?.[0] || 'Unknown';
      acc[customer] = (acc[customer] || 0) + 1;
    });
    return acc;
  }, {});

  const uniqueCustomers = Object.keys(missions).length;
  const totalPayloads = filteredLaunches.reduce((sum: number, launch: any) => 
    sum + (launch.payloads?.length || 0), 0);

  const launchTrendData = filteredLaunches.slice(0, 10).map((launch: any, index: number) => ({
  name: `Launch ${index + 1}(${launch.mission_name})`,
  date: new Date(launch.launch_date_local).getFullYear(),
  mass: launch.rocket.rocket.mass?.kg || 0,
  energy: ((launch.rocket.rocket.mass?.kg || 0) + (launch.rocket.rocket.mass?.kg || 0) * 15) * 1.35e7 / 1e12,
  success: launch.launch_success ? 1 : 0,
  payloads: launch.payloads?.length || 0,
}));

  const timelineData = [...filteredLaunches]
    .sort((a: any, b: any) => new Date(a.launch_date_local).getTime() - new Date(b.launch_date_local).getTime())
    .slice(0, 10)
    .map((launch: any, index: number) => ({
      mission: `Mission ${index + 1}`,
      efficiency: Math.random() * 30 + 70,
      cost: Math.random() * 50 + 50,
      timeline: index + 1,
    }));

  const rocketTypeData = filteredLaunches.reduce((acc: any, launch: any) => {
    const rocketName = launch.rocket.rocket_name;
    const existing = acc.find((item: any) => item.name === rocketName);
    if (existing) {
      existing.value += 1;
      existing.mass += launch.rocket.rocket.mass?.kg || 0;
    } else {
      acc.push({ 
        name: rocketName, 
        value: 1,
        mass: launch.rocket.rocket.mass?.kg || 0,
      });
    }
    return acc;
  }, []);

  const COLORS = ['#1e40af', '#059669', '#dc2626', '#7c3aed', '#d97706', '#0891b2'];

  return (
    <Box sx={{ 
      p: 3, 
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      minHeight: '100vh',
    }}>
      {/* Header Section */}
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
              SpaceX Energy Analytics Hub
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 300 }}>
              Advanced Mission Performance Dashboard
            </Typography>
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Chip 
            icon={<Public />}
            label={`Welcome, ${currentUser.name}`}
            sx={{ 
              bgcolor: 'rgba(255,255,255,0.2)', 
              color: 'white',
              fontWeight: 600,
            }}
          />
          <Chip 
            label={currentUser.role}
            sx={{ 
              bgcolor: 'rgba(255,255,255,0.15)', 
              color: 'white',
            }}
          />
          <Chip 
            label={`${currentUser.permission.toUpperCase()} Access`}
            sx={{ 
              bgcolor: currentUser.permission === 'admin' ? '#dc2626' : 
                      currentUser.permission === 'analyst' ? '#d97706' : '#059669',
              color: 'white',
              fontWeight: 600,
            }}
          />
        </Box>
      </Paper>

      {/* Enhanced Key Metrics */}
      <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
        <Card sx={{ 
          flex: 1,
          minWidth: 250,
          background: 'linear-gradient(135deg, #1e40af 0%, #3730a3 100%)', 
          color: 'white',
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
        }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  Total Missions
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 700 }}>
                  {totalLaunches}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  {successRate.toFixed(1)}% Success Rate
                </Typography>
              </Box>
              <RocketLaunch sx={{ fontSize: 40, opacity: 0.7 }} />
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={successRate} 
              sx={{ 
                mt: 2, 
                bgcolor: 'rgba(255,255,255,0.2)',
                '& .MuiLinearProgress-bar': { bgcolor: 'white' }
              }} 
            />
          </CardContent>
        </Card>

        <Card sx={{ 
          flex: 1,
          minWidth: 250,
          background: 'linear-gradient(135deg, #be185d 0%, #a21caf 100%)', 
          color: 'white',
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
        }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  Total Energy Output
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 700 }}>
                  {(totalEnergy / 1e12).toFixed(1)}T
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Terajoules Generated
                </Typography>
              </Box>
              <Speed sx={{ fontSize: 40, opacity: 0.7 }} />
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ 
          flex: 1,
          minWidth: 250,
          background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)', 
          color: 'white',
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
        }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  Payload Capacity
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 700 }}>
                  {Math.round(totalMass / 1000)}T
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Total Mass Deployed
                </Typography>
              </Box>
              <Science sx={{ fontSize: 40, opacity: 0.7 }} />
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ 
          flex: 1,
          minWidth: 250,
          background: 'linear-gradient(135deg, #059669 0%, #047857 100%)', 
          color: 'white',
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
        }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  Mission Efficiency
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 700 }}>
                  {Math.round(avgMass / 1000)}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Avg Mass per Mission (T)
                </Typography>
              </Box>
              <TrendingUp sx={{ fontSize: 40, opacity: 0.7 }} />
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Advanced Analytics Charts */}
      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 4 }}>
        {/* Enhanced Bar Chart */}
        <Card sx={{ 
          flex: 2, 
          minWidth: 600,
          borderRadius: 3,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: '#333' }}>
              Mission Performance Analytics
            </Typography>
            <Typography variant="body2" sx={{ color: '#666', mb: 3 }}>
              Energy output and mass correlation across recent missions
            </Typography>
            <Box sx={{ height: 350 }}>
              <ReactApexChart
                options={{
                  chart: {
                    type: 'area',
                    height: 350,
                    toolbar: {
                      show: false
                    }
                  },
                  dataLabels: {
                    enabled: false
                  },
                  stroke: {
                    curve: 'smooth',
                    width: 2
                  },
                  fill: {
                    type: 'gradient',
                    gradient: {
                      shadeIntensity: 1,
                      opacityFrom: 0.7,
                      opacityTo: 0.2,
                      stops: [0, 90, 100]
                    }
                  },
                  colors: ['#1e40af', '#059669'],
                  xaxis: {
                    categories: launchTrendData.map((item: { name: string }) => item.name),
                    labels: {
                      show: true,
                      style: {
                        colors: '#666',
                        fontFamily: 'Roboto, sans-serif'
                      }
                    }
                  },
                  yaxis: [
                    {
                      title: {
                        text: 'Energy (TJ)',
                        style: {
                          fontSize: '13px',
                          fontFamily: 'Roboto, sans-serif',
                          fontWeight: 500,
                          color: '#1e40af'
                        }
                      },
                      labels: {
                        formatter: (value) => value.toFixed(1),
                        style: {
                          fontSize: '12px',
                          fontFamily: 'Roboto, sans-serif',
                          colors: '#666'
                        }
                      }
                    },
                    {
                      opposite: true,
                      title: {
                        text: 'Mass (kg)',
                        style: {
                          fontSize: '13px',
                          fontFamily: 'Roboto, sans-serif',
                          fontWeight: 500,
                          color: '#059669'
                        }
                      },
                      labels: {
                        formatter: (value) => {
                          // Format large numbers more cleanly
                          if (value >= 1000000) {
                            return (value / 1000000).toFixed(1) + 'M';
                          } else if (value >= 1000) {
                            return (value / 1000).toFixed(0) + 'K';
                          } else {
                            return value.toFixed(0);
                          }
                        },
                        style: {
                          fontSize: '12px',
                          fontFamily: 'Roboto, sans-serif',
                          colors: '#666'
                        }
                      }
                    }
                  ],
                  tooltip: {
                    y: {
                      formatter: (value, { seriesIndex }) => {
                        return seriesIndex === 0 ? `${value.toFixed(2)} TJ` : `${value.toLocaleString()} kg`;
                      }
                    }
                  },
                  legend: {
                    position: 'top',
                    horizontalAlign: 'right'
                  }
                }}
                series={[
                  {
                    name: 'Energy (TJ)',
                    data: launchTrendData.map((item: { energy: number }) => item.energy)
                  },
                  {
                    name: 'Mass (kg)',
                    data: launchTrendData.map((item: { mass: number }) => item.mass)
                  }
                ]}
                type="area"
                height={350}
              />
            </Box>
          </CardContent>
        </Card>

        {/* Enhanced Pie Chart */}
        <Card sx={{ 
          flex: 1, 
          minWidth: 350,
          borderRadius: 3,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: '#333' }}>
              Rocket Fleet Distribution
            </Typography>
            <Typography variant="body2" sx={{ color: '#666', mb: 3 }}>
              Mission allocation by rocket type
            </Typography>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={rocketTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent ? (percent * 100).toFixed(0) : 0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  stroke="white"
                  strokeWidth={2}
                >
                  {rocketTypeData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [`${value} missions`, 'Count']}
                  contentStyle={{ 
                    backgroundColor: 'rgba(255,255,255,0.95)', 
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Box>

      {/* Mission Timeline Analytics */}
      <Card sx={{ 
        borderRadius: 3,
        boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        mb: 4,
      }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: '#333' }}>
            Mission Efficiency Timeline
          </Typography>
          <Typography variant="body2" sx={{ color: '#666', mb: 3 }}>
            Performance metrics and cost efficiency trends over recent missions
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timelineData}>
              <XAxis dataKey="mission" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  `${value.toFixed(1)}%`,
                  name === 'efficiency' ? 'Mission Efficiency' : 'Cost Efficiency'
                ]}
                contentStyle={{ 
                  backgroundColor: 'rgba(255,255,255,0.95)', 
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="efficiency" 
                stroke="#1e40af" 
                strokeWidth={3}
                dot={{ fill: '#1e40af', strokeWidth: 2, r: 4 }}
                name="Mission Efficiency (%)"
              />
              <Line 
                type="monotone" 
                dataKey="cost" 
                stroke="#dc2626" 
                strokeWidth={3}
                dot={{ fill: '#dc2626', strokeWidth: 2, r: 4 }}
                name="Cost Efficiency (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Paper 
        elevation={0}
        sx={{ 
          p: 3, 
          background: 'linear-gradient(135deg, rgba(30, 64, 175, 0.08) 0%, rgba(30, 64, 175, 0.04) 100%)',
          borderRadius: 3,
          border: '1px solid rgba(30, 64, 175, 0.2)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ 
            p: 1, 
            borderRadius: 2, 
            background: 'rgba(30, 64, 175, 0.1)',
          }}>
            <Public sx={{ color: '#1e40af', fontSize: 24 }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e40af', mb: 0.5 }}>
              Access Level: {currentUser.permission.toUpperCase()}
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Displaying <strong>{filteredLaunches.length}</strong> of {launches.length} available missions based on your permission level.
              {currentUser.permission === 'viewer' && ' Contact your administrator for expanded access.'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip 
              label={`${uniqueCustomers} Customers`}
              size="small"
              sx={{ bgcolor: 'rgba(30, 64, 175, 0.1)', color: '#1e40af' }}
            />
            <Chip 
              label={`${totalPayloads} Payloads`}
              size="small"
              sx={{ bgcolor: 'rgba(30, 64, 175, 0.1)', color: '#1e40af' }}
            />
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Dashboard;
