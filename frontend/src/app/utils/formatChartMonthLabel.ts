import i18n from '../i18n';
import { MONTHS } from '../config/constants';

export const formatChartMonthLabel = (month: string) => {
    const [year, monthIndex] = month.split('-');

    return `${i18n.t(`months.${MONTHS[Number(monthIndex) - 1]}`)}/${year}`;
};
