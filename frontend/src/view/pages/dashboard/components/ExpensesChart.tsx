import { Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis } from 'recharts';
import { useTranslation } from 'react-i18next';

import type { MonthlySummary } from '../../../../app/services/transactionsService/metrics';
import { formatCurrency, formatChartMonthLabel } from '../../../../app/utils';

import {
    ChartContainer,
    ChartLegendContent,
    ChartTooltipContent,
    type ChartConfig,
} from '../../../components/ui/chart';
import Typography from '../../../components/Typography';

type TProps = {
    data: MonthlySummary[];
};

export default function ExpensesChart({ data }: TProps) {
    const { t } = useTranslation();

    const chartConfig = {
        income: { label: t('transactionTypes.INCOME'), color: 'var(--color-teal-500)' },
        expense: { label: t('transactionTypes.EXPENSE'), color: 'var(--color-red-500)' },
        balance: { label: t('dashboard.totals.netIncome'), color: 'var(--color-warning-l)' },
    } satisfies ChartConfig;

    return (
        <div className="h-fit w-full bg-white border rounded-md p-4">
            <Typography variant="body-lg" color="gray-800" className="font-medium mb-4">
                {t('dashboard.charts.monthlyMetrics')}
            </Typography>
            <ChartContainer config={chartConfig}>
                <BarChart accessibilityLayer data={data}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={10}
                        tickFormatter={formatChartMonthLabel}
                    />
                    <Tooltip
                        content={
                            <ChartTooltipContent
                                valueFormatter={formatCurrency}
                                labelFormatter={label => formatChartMonthLabel(String(label))}
                            />
                        }
                    />
                    <Legend content={<ChartLegendContent />} />
                    <Bar dataKey="income" fill="var(--color-income)" radius={4} />
                    <Bar dataKey="expense" fill="var(--color-expense)" radius={4} />
                    <Bar dataKey="balance" fill="var(--color-balance)" radius={4} />
                </BarChart>
            </ChartContainer>
        </div>
    );
}
