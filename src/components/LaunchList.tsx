import React, { useMemo, useCallback } from 'react';
import { Checkbox, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { Permission } from '../types/User';

interface Launch {
  id: string;
  mission_name: string;
  launch_date_utc: string;
  launch_success?: boolean;
  rocket: {
    rocket_name: string;
    rocket_type?: string;
    rocket: {
      id?: string;
      name?: string;
      mass?: {
        kg: number;
      };
      payload_weights?: {
        kg: number;
      }[];
    };
  };
  launch_site?: {
    site_name_long: string;
  };
}

interface LaunchListProps {
  launches: Launch[];
  selected: string[];
  onSelect: (id: string) => void;
  userPermission: Permission;
}

const LaunchList: React.FC<LaunchListProps> = React.memo(({ launches, selected, onSelect, userPermission }) => {
  const filteredLaunches = useMemo(() => userPermission === 'admin'
    ? launches
    : userPermission === 'analyst'
    ? launches.slice(0, 15)
    : launches.slice(0, 10), [launches, userPermission]); // viewer permission

  const handleSelect = useCallback((id: string) => {
    onSelect(id);
  }, [onSelect]);
  
  const getPayloadWeight = useCallback((payloadWeights?: { kg: number }[]) => {
    if (!payloadWeights || payloadWeights.length === 0) return '-';
    return payloadWeights.reduce((total, payload) => total + (payload.kg || 0), 0).toLocaleString();
  }, []);

  return (
    <TableContainer component={Paper}>
      <Table aria-label="SpaceX launches table">
        <TableHead>
          <TableRow>
            <TableCell>Select</TableCell>
            <TableCell>Mission</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Rocket</TableCell>
            <TableCell>Mass (kg)</TableCell>
            <TableCell>Payload Weight (kg)</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredLaunches.map(launch => (
            <TableRow key={launch.id} hover>
              <TableCell>
                <Checkbox
                  checked={selected.includes(launch.id)}
                  onChange={() => handleSelect(launch.id)}
                  aria-label={`Select ${launch.mission_name}`}
                />
              </TableCell>
              <TableCell>{launch.mission_name}</TableCell>
              <TableCell>{new Date(launch.launch_date_utc).toLocaleDateString()}</TableCell>
              <TableCell>{launch.rocket.rocket_name}</TableCell>
              <TableCell>{launch.rocket.rocket.mass?.kg?.toLocaleString() ?? '-'}</TableCell>
              <TableCell>
                {getPayloadWeight(launch.rocket.rocket.payload_weights)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
});

export default LaunchList;
