import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, Badge } from '../../../components/ui';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-border-subtle bg-surface-card px-3 py-2 shadow-elevated">
      <p className="text-xs font-semibold text-text-primary">{label}</p>
      <p className="text-xs text-primary-700">
        {payload[0].value} {payload[0].value === 1 ? 'item' : 'items'} (demo)
      </p>
    </div>
  );
}

export function CategoryOverviewChart({ data }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Inventory by Category</CardTitle>
          <CardDescription>
            Illustrative item distribution across pantry and fridge categories.
          </CardDescription>
        </div>
        <Badge variant="neutral" size="sm">
          Demo Data
        </Badge>
      </CardHeader>

      <div
        className="mt-2 h-64 w-full min-w-0 sm:h-72"
        role="img"
        aria-label="Bar chart showing illustrative inventory item counts across six grocery categories"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="category"
              tick={{ fill: '#475569', fontSize: 12 }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
            <Bar
              dataKey="items"
              name="Items"
              fill="#047857"
              radius={[6, 6, 0, 0]}
              maxBarSize={42}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export default CategoryOverviewChart;
