import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription } from '../../../components/ui';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-border-subtle bg-surface-card px-3 py-2 shadow-elevated">
      <p className="text-xs font-semibold text-text-primary">{label}</p>
      <p className="text-xs text-primary-700">
        {payload[0].value} {payload[0].value === 1 ? 'item' : 'items'}
      </p>
    </div>
  );
}

export function CategoryOverviewChart({ data = [] }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Inventory by Category</CardTitle>
          <CardDescription>
            Live item distribution across your pantry and fridge categories.
          </CardDescription>
        </div>
      </CardHeader>

      {data.length === 0 ? (
        <div className="mt-2 flex h-64 items-center justify-center rounded-lg border border-dashed border-border-subtle bg-surface-muted/30 px-4 text-center text-sm text-text-muted sm:h-72">
          Add inventory items to visualize your category distribution.
        </div>
      ) : (
        <div
          className="mt-2 h-64 w-full min-w-0 sm:h-72"
          role="img"
          aria-label="Bar chart showing live inventory item counts across grocery categories"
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
      )}
    </Card>
  );
}

export default CategoryOverviewChart;
