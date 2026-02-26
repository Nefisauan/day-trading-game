'use client';

import { useEffect, useRef } from 'react';
import {
  createChart,
  IChartApi,
  ColorType,
  LineStyle,
  CandlestickSeries,
  LineSeries,
  UTCTimestamp,
} from 'lightweight-charts';
import { OHLCBar } from '@/lib/chart-generator';

interface Props {
  data: OHLCBar[];
  decisionBarIndex?: number;
  revealData?: OHLCBar[];
  height?: number;
  markLines?: Array<{
    price: number;
    color: string;
    label: string;
    style?: 'solid' | 'dashed';
  }>;
}

export default function CandlestickChart({
  data,
  decisionBarIndex,
  revealData,
  height = 380,
  markLines = [],
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#0d0d0d' },
        textColor: '#9ca3af',
      },
      grid: {
        vertLines: { color: '#1a1a1a' },
        horzLines: { color: '#1a1a1a' },
      },
      crosshair: {
        vertLine: { color: '#374151', style: LineStyle.Dashed },
        horzLine: { color: '#374151', style: LineStyle.Dashed },
      },
      rightPriceScale: {
        borderColor: '#1f2937',
      },
      timeScale: {
        borderColor: '#1f2937',
        timeVisible: false,
        secondsVisible: false,
      },
      width: containerRef.current.clientWidth,
      height,
    });

    // v5 API: chart.addSeries(SeriesType, options)
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00ff88',
      downColor: '#ff3366',
      borderUpColor: '#00ff88',
      borderDownColor: '#ff3366',
      wickUpColor: '#00ff88',
      wickDownColor: '#ff3366',
    });

    const allData = revealData ? [...data, ...revealData] : data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    candleSeries.setData(allData.map(b => ({ ...b, time: b.time as UTCTimestamp })));

    // Decision line via a vertical marker approach
    if (decisionBarIndex !== undefined && data[decisionBarIndex]) {
      const decisionTime = data[decisionBarIndex].time;
      const prices = allData.map(b => b.close);
      const minP = Math.min(...prices);
      const maxP = Math.max(...prices);
      const padding = (maxP - minP) * 0.15;

      const lineSeries = chart.addSeries(LineSeries, {
        color: '#f59e0b',
        lineWidth: 2,
        lineStyle: LineStyle.Dashed,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      });

      lineSeries.setData([
        { time: decisionTime as UTCTimestamp, value: minP - padding },
        { time: (decisionTime as number + 1) as UTCTimestamp, value: maxP + padding },
      ]);
    }

    // Mark lines (support/resistance, OB, FVG)
    markLines.forEach(ml => {
      candleSeries.createPriceLine({
        price: ml.price,
        color: ml.color,
        lineWidth: 1,
        lineStyle: ml.style === 'dashed' ? LineStyle.Dashed : LineStyle.Solid,
        axisLabelVisible: true,
        title: ml.label,
      });
    });

    chartRef.current = chart;
    chart.timeScale().fitContent();

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data, revealData, decisionBarIndex, height, markLines]);

  return (
    <div
      ref={containerRef}
      className="w-full rounded-lg overflow-hidden border border-gray-800"
      style={{ height }}
    />
  );
}
