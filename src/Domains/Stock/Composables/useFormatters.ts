import CurrencyService from '@/services/Stock/CurrencyService';
import type { Item } from '@/types';

export function useFormatters() {
    const roundNumber = (value: any, decimals: number = 2) => {
        if (value === null || value === undefined || value === '') return null;
        const numValue = parseFloat(value);
        return isNaN(numValue) ? null : parseFloat(numValue.toFixed(decimals));
    };

    const formatBasicField = (value: any, defaultValue = '-') => {
        return value ?? defaultValue;
    };

    const formatDate = (date: string) => {
        if (!date) return '-';
        try {
            return new Date(date).toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
            });
        } catch (error) {
            return '-';
        }
    };

    const formatNamedObject = (obj: any) => {
        return obj?.name || '-';
    };

    const formatValue = (value: any, unit: string) => {
        const rounded = roundNumber(value);
        return rounded !== null ? `${rounded} ${unit}` : '-';
    };

    const formatPrice = (value: any) => {
        const rounded = roundNumber(value);
        if (rounded === null) return '-';
        return rounded >= 0 ? CurrencyService.formatToRubles(rounded) : '0 ₽';
    };

    const formatDelta = (value: any) => {
        const rounded = roundNumber(value);
        if (rounded === null) return '-';
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0,
        }).format(rounded);
    };

    const formatMileage = (value: any) => {
        if (value === null || value === undefined || value === '') {
            return 'Не указан';
        }
        return `${value} км`;
    };

    const formatBoolean = (value: boolean | null) => {
        if (value === null || value === undefined) return '-';
        return value ? 'Да' : 'Нет';
    };

    const formatClassifiedAds = (classifiedAds: any[]) => {
        const adsMap = {
            alfa: null as any,
            avito: null as any,
            autoru: null as any,
            tg: null as any,
            drom: null as any,
        };

        if (!classifiedAds || !Array.isArray(classifiedAds)) {
            return adsMap;
        }

        classifiedAds.forEach(ad => {
            // Приводим к нижнему регистру для надежного сравнения
            const code = ad?.classified?.code?.toLowerCase();

            const adData = {
                link: ad?.link || null,
                status: ad?.status || null,
            };

            // Используем .value для сопоставления, так как .code может быть разным
            const value = ad?.classified?.value?.toLowerCase();

            switch (value) {
                case 'альфа-лизинг':
                    adsMap.alfa = adData;
                    break;
                case 'авито':
                    adsMap.avito = adData;
                    break;
                case 'auto.ru':
                    adsMap.autoru = adData;
                    break;
                case 'тг':
                    adsMap.tg = adData;
                    break;
                case 'дром':
                    adsMap.drom = adData;
                    break;
            }
        });

        return adsMap;
    };

    const formatItems = (items: Item[]) => {
        return items.map(item => {
            const classifiedsData = formatClassifiedAds(item.classified_ads);

            return {
                uid: item.uid,
                vin: item.vin,
                lot_number: item.lot_number,
                state_number: item.state_number,
                year: item.year,
                comment: item.comment,
                price: formatPrice(item.price),
                approved_for_sale: formatBoolean(item.approved_for_sale),
                exposure_period: item.exposure_period,
                tags: item.tags || [],
                taxi: formatBoolean(item.taxi),
                is_leasing: formatBoolean(item.is_leasing),
                owners_count: item.owners_count,
                mileage: item.mileage,
                engine_hours: item.engine_hours,
                restrictions: formatBoolean(item.restrictions),
                is_dtp: formatBoolean(item.is_dtp),

                status: item.status,

                leasing_agreement: item.leasing_agreement ? {
                    ...item.leasing_agreement,
                    termination_date: formatDate(item.leasing_agreement.termination_date),
                    seizure_date: formatDate(item.leasing_agreement.seizure_date),
                    return_date: formatDate(item.leasing_agreement.return_date),
                    purchase_price: formatPrice(item.leasing_agreement.purchase_price),
                } : null,

                equipment: item.equipment ? {
                    ...item.equipment,
                    engine_volume: formatValue(item.equipment.engine_volume, 'см³'),
                    engine_power_hp: formatValue(item.equipment.engine_power_hp, 'л.с.'),
                    engine_power_kw: formatValue(item.equipment.engine_power_kw, 'кВт'),
                    curb_weight: formatValue(item.equipment.curb_weight, 'кг'),
                    weight: formatValue(item.equipment.weight, 'кг'),
                    seats_number: formatValue(item.equipment.seats_number, 'мест'),
                    dimensions: formatBasicField(item.equipment.dimensions),
                } : null,
                pts: item.pts,
                color: item.color,
                condition_status: item.condition_status,
                keys_count: item.keys_count,
                registration_status: item.registration_status,
                parking: item.parking,
                city_for_publication: item.city_for_publication,

                valuation: item.valuation ? {
                    ...item.valuation,
                    valuation_date: formatDate(item.valuation.valuation_date),
                    valuation_cost: formatPrice(item.valuation.valuation_cost),
                    liquidation_cost: formatPrice(item.valuation.liquidation_cost),
                } : null,

                responsible: item.responsible ? {
                    display: item.responsible.employee_display || 'Не указан',
                    isBlocked: item.responsible.is_blocked || false,
                    uid: item.responsible.uid,
                    firstName: item.responsible.first_name,
                    lastName: item.responsible.last_name,
                } : {
                    display: 'Не указан',
                    isBlocked: false,
                    uid: null,
                    firstName: null,
                    lastName: null,
                },

                active_reserve: item.active_reserve ? {
                    ...item.active_reserve,
                    end_date: formatDate(item.active_reserve.end_date),
                } : null,

                sale: item.sale ? {
                    ...item.sale,
                    realization_date: formatDate(item.sale.realization_date),
                    realization_cost: formatPrice(item.sale.realization_cost),
                    delta_rub: formatDelta(item.sale.delta_rub),
                } : null,

                classified_ads: {
                    alfa: classifiedsData.alfa,
                    avito: classifiedsData.avito,
                    autoru: classifiedsData.autoru,
                    tg: classifiedsData.tg,
                    drom: classifiedsData.drom,
                },
            };
        });
    };

    return {
        formatItems,
        formatBasicField,
        formatDate,
        formatNamedObject,
        formatValue,
        formatPrice,
        formatMileage,
        formatBoolean
    };
}