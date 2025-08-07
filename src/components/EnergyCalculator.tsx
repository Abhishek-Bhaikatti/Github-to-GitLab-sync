import React, { useMemo } from 'react';
import { Box, Typography, Paper } from '@mui/material';

interface EnergyCalculatorProps {
  selectedLaunches: Array<{
    rocket: { rocket: { mass: { kg: number } } };
  }>;
}

/**
 * Calculates the total energy consumption for selected launches
 * Energy = (rocket mass + fuel mass) * 1.35e7 Joules/kg
 * Fuel mass = rocket mass * 15
 * @param launches - Array of selected launch data
 * @returns Total energy in Joules
 */
const calculateTotalEnergy = (launches: EnergyCalculatorProps['selectedLaunches']) => {
  let totalEnergy = 0;
  launches.forEach(launch => {
    const mass = launch.rocket.rocket.mass?.kg || 0;
    const fuelMass = mass * 15;
    totalEnergy += (mass + fuelMass) * 1.35e7;
  });
  return totalEnergy;
};

const EnergyCalculator: React.FC<EnergyCalculatorProps> = React.memo(({ selectedLaunches }) => {
  const totalEnergy = useMemo(() => calculateTotalEnergy(selectedLaunches), [selectedLaunches]);
  
  const formattedEnergy = useMemo(() => {
    if (totalEnergy >= 1e18) return `${(totalEnergy / 1e18).toFixed(2)} EJ`;
    if (totalEnergy >= 1e15) return `${(totalEnergy / 1e15).toFixed(2)} PJ`;
    if (totalEnergy >= 1e12) return `${(totalEnergy / 1e12).toFixed(2)} TJ`;
    if (totalEnergy >= 1e9) return `${(totalEnergy / 1e9).toFixed(2)} GJ`;
    if (totalEnergy >= 1e6) return `${(totalEnergy / 1e6).toFixed(2)} MJ`;
    if (totalEnergy >= 1e3) return `${(totalEnergy / 1e3).toFixed(2)} kJ`;
    return `${totalEnergy.toLocaleString()} J`;
  }, [totalEnergy]);

  return (
    <Paper 
      elevation={3}
      sx={{ 
        padding: 3, 
        borderRadius: 2, 
        background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
        color: 'white'
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
        Estimated Total Energy Consumption
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          {formattedEnergy}
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.8 }}>
          ({totalEnergy.toLocaleString()} Joules)
        </Typography>
      </Box>
    </Paper>
  );
});

export default EnergyCalculator;
