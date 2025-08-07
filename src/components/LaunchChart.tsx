import React, { useMemo } from 'react';
import ReactApexChart from 'react-apexcharts';

interface Launch {
  id: string;
  mission_name: string;
  rocket: {
    rocket: {
      mass: {
        kg: number;
      };
    };
  };
}

interface LaunchChartProps {
  launches: Launch[];
}

/**
 * Transforms raw launch data into chart-friendly format
 * @param launches - Array of launch data objects
 * @returns Processed data with name, mass and calculated energy values
 */
const getChartData = (launches: Launch[]) => {
  return launches.map(launch => ({
    name: launch.mission_name,
    mass: launch.rocket.rocket.mass?.kg ?? 0,
    energy: ((launch.rocket.rocket.mass?.kg ?? 0) + (launch.rocket.rocket.mass?.kg ?? 0) * 15) * 1.35e7,
  }));
};

const LaunchChart: React.FC<LaunchChartProps> = React.memo(({ launches }) => {
  const data = useMemo(() => getChartData(launches), [launches]);
  
  const series = useMemo(() => [
    {
      name: 'Rocket Mass (kg)',
      type: 'column' as const,
      data: data.map(d => ({
        x: d.name,
        y: d.mass,
      })),
    },
    {
      name: 'Energy (Joules)',
      type: 'column' as const,
      data: data.map(d => ({
        x: d.name,
        y: d.energy,
      })),
    },
  ], [data]);

  const options = useMemo(() => ({
    chart: {
      type: 'bar' as const,
      height: 400,
      stacked: false,
      toolbar: { show: true },
      zoom: { enabled: true },
      background: '#f9f9f9',
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '40%',
        endingShape: 'rounded',
        dataLabels: {
          position: 'top',
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val: number, opts: any) {
        if (val >= 1e9) return (val / 1e9).toFixed(1) + 'B';
        if (val >= 1e6) return (val / 1e6).toFixed(1) + 'M';
        if (val >= 1e3) return (val / 1e3).toFixed(1) + 'K';
        return val;
      },
      offsetY: -20,
      style: {
        fontSize: '12px',
        colors: ['#333'],
      },
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['#fff'],
    },
    xaxis: {
      categories: data.map(d => d.name),
      title: {
        text: 'Mission Name',
        style: { fontWeight: 600, fontSize: '14px' },
      },
      labels: {
        rotate: -45,
        style: { fontSize: '13px', fontWeight: 500 },
        trim: true,
      },
      tooltip: {
        enabled: false,
      },
    },
    yaxis: [
      {
        title: {
          text: 'Rocket Mass (kg)',
          style: { fontWeight: 600, fontSize: '14px' },
        },
        labels: {
          formatter: (val: number) => val.toLocaleString(),
        },
        min: 0,
      },
      {
        opposite: true,
        title: {
          text: 'Energy (Joules)',
          style: { fontWeight: 600, fontSize: '14px' },
        },
        labels: {
          formatter: (val: number) => val.toLocaleString(),
        },
        min: 0,
      },
    ],
    tooltip: {
      shared: true,
      intersect: false,
      y: {
        formatter: (val: number, opts: any) => {
          if (opts.seriesIndex === 0) {
            return val.toLocaleString() + ' kg';
          } else if (opts.seriesIndex === 1) {
            return val.toLocaleString() + ' J';
          }
          return val.toLocaleString();
        },
      },
    },
    legend: {
      position: 'top' as const,
      horizontalAlign: 'center' as const,
      fontSize: '15px',
      markers: {
        size: 16,
      },
    },
    colors: ['#1976d2', '#e57373'],
    grid: {
      borderColor: '#e0e0e0',
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
  }), [data]);

  return (
    <div style={{ width: '100%', background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: 16 }}>
      <h3 style={{ textAlign: 'center', marginBottom: 8 }}>Rocket Mass vs. Energy by Mission</h3>
      <ReactApexChart options={options} series={series} type="bar" height={400} />
    </div>
  );
});

export default LaunchChart;
