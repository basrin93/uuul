import { defineStore } from 'pinia';
import SeizedPropertyStatusService, {
  SeizedPropertyStatus,
} from '@/Domains/StockDetails/API/Status/SeizedPropertyStatusService';
import { StatusGroup } from '@/stores/Shared/statusGroup';
import { useOptionsStore } from '@/Domains/StockDetails/Stores/options';
import UsersService from '@/services/Stock/api/Shared/UsersService';
import SeizedPropertyStateService from '@/Domains/StockDetails/API/Main/SeizedPropertyShortState';
import {
  CharacteristicGroup,
  CharacteristicItem,
  CharacteristicsState,
  ProfileInfo,
  QuickInfoItem,
  QuickInfoStructureItem,
  User,
} from '@/types/characteristics';
import CommonUtils from '@/Domains/StockDetails/Utils/CommonUtils';
import { statusNameToCode } from '../Enums/SeizedPropertyStatus';

const QUICK_INFO_STRUCTURE: QuickInfoStructureItem[] = [
  { label: 'Допуск к реализации', field: 'approved_for_sale' },
  { label: 'Статус', field: 'status' },
  { label: 'Теги', field: 'tags' },
  { label: 'Юридическое лицо', field: 'lessor' },
  { label: 'Договор лизинга', field: 'contract_number' },
  { label: 'Ответственный', field: 'responsible.employee_display' },
  { label: 'Актуальная стоимость', field: 'price' },
];

const getValueByPath = (obj: any, path: string): string => {
  return path.split('.').reduce((acc, part) => (acc ? acc[part] : ''), obj) || '';
};

const formatPrice = (value: any): string => {
  return value !== null && value !== undefined ? `${value.toLocaleString()} ₽` : '-';
};

const getInitialProfileInfo = (): ProfileInfo => ({
  image: '',
  title: '',
  lot: '',
  price: '',
  realization_price: '',
  vin: '',
  gos_number: '',
  location: '',
  state: '',
  stateCode: 0,
  stateMessage: null,
});

const getInitialState = (): CharacteristicsState => ({
  isEditing: false,
  isSaving: false,
  availableStatuses: [],
  users: [],
  statusCodesMap: {},
  availableStatusesWithAction: [],
  isLoading: true,
  activeTab: 0,
  currentUid: null,
  currentResponsibleUid: null,
  currentResponsibleBlocked: false,
  quickInfo: QUICK_INFO_STRUCTURE.map(item => ({
    label: item.label,
    value: '',
  })),
  characteristics: [],
  originalData: null,
  propertyState: null,
  profileInfo: getInitialProfileInfo(),
});

export const useCharacteristicsStore = defineStore('characteristics', {
  state: (): CharacteristicsState => getInitialState(),

  getters: {
    transformedTabs: state => {
      useOptionsStore();
      let tabs = [];
      if (state.characteristics && state.characteristics.length > 0) {
        tabs = tabs.concat(state.characteristics.map(group => ({ title: group.title })));
      } else {
        tabs.push({ title: 'Основные характеристики' });
      }
      tabs.push({ title: 'Эксплуатационные характеристики' });
      tabs.push({ title: 'Договоры лизинга' });

      tabs.push({ title: 'Комментарий' });

      return tabs;
    },

    getCurrentResponsibleUid: state => state.currentResponsibleUid,
    getCurrentResponsibleBlocked: state => state.currentResponsibleBlocked,
    getStatusByName: state => (statusName: string) => {
      return state.availableStatusesWithAction.find(status => status.name === statusName);
    },
    getStatusAction: state => (statusName: string) => {
      const status = state.availableStatusesWithAction.find(status => status.name === statusName);
      return status?.action?.code || null;
    },
  },

  actions: {
    resetState() {
      Object.assign(this, getInitialState());
    },

    setLoading(value: boolean) {
      this.isLoading = value;
    },

    setCurrentUid(uid: string) {
      this.currentUid = uid;
    },

    async refreshPropertyState() {
      if (!this.currentUid) {
        console.error('Нет currentUid для обновления состояния');
        return;
      }

      try {
        console.log('🔄 Обновление состояния объекта:', this.currentUid);
        await this.loadPropertyState(this.currentUid);
      } catch (error) {
        console.error('❌ Ошибка обновления состояния:', error);
        throw error;
      }
    },

    async loadPropertyState(uid: string, statusCode?: string) {
      try {
        console.log('🔄 Загрузка данных состояния объекта:', uid);
        this.setCurrentUid(uid);

        const stateData = await SeizedPropertyStateService.fetchPropertyState(uid);
        console.log('📦 Получены данные от API:', stateData);

        if (statusCode && !stateData.stateCode) {
          stateData.stateCode = statusCode;
        }

        await this.setPropertyState(stateData);
        console.log('✅ Данные обработаны и сохранены в стор');
      } catch (error) {
        console.error('❌ Ошибка загрузки данных:', error);
        throw error;
      }
    },

    processQuickInfoItem(item: QuickInfoStructureItem, data: any): QuickInfoItem {
      if (item.field === 'price' || item.field === 'realization_cost') {
        return {
          label: item.label,
          value: formatPrice(data[item.field]),
        };
      }

      if (item.field === 'approved_for_sale') {
        const approved = data[item.field];
        return {
          label: item.label,
          value: approved === true ? 'Да' : approved === false ? 'Нет' : '-',
        };
      }

      if (item.field === 'tags') {
        return {
          label: item.label,
          value: data[item.field] || [],
        };
      }

      if (item.field === 'responsible.employee_display') {
        return {
          label: item.label,
          value: data.responsible?.employee_display || '',
        };
      }

      return {
        label: item.label,
        value: getValueByPath(data, item.field) || '',
      };
    },

    updateProfileInfo(data: Partial<ProfileInfo>) {
      this.profileInfo = {
        ...this.profileInfo,
        ...data,
      };
    },

    updateActualPrice(newPrice: number) {
      const priceInfo = this.quickInfo.find(item => item.label === 'Актуальная стоимость');
      if (priceInfo) {
        priceInfo.value = formatPrice(newPrice);
      }
    },

    async setPropertyState(stateData: any) {
      if (!stateData) return;

      console.log('🔍 Обработка данных состояния:', stateData);

      const locationString = [stateData.city, stateData.parking_name].filter(Boolean).join(', ');

      const statusCode = stateData.statusCode || stateData.status_code || '';

      this.currentResponsibleUid = stateData.responsible?.uid || null;
      this.currentResponsibleBlocked = stateData.responsible?.is_blocked || false;

      // Обработка изображения - проверяем разные возможные поля
      const imageUrl = stateData.main_photo;

      const profileData = {
        image: imageUrl,
        title: `${stateData.brand} ${stateData.model}`,
        lot: stateData.contract_number || '',
        vin: stateData.vin || '',
        gos_number: stateData.state_number || '',
        location: locationString,
        state: stateData.status || '',
        stateCode: statusCode,
        stateMessage: stateData.message || null,
        realization_price: formatPrice(stateData.price).replace(' ₽', ''),
      };

      console.log('📋 Данные для профиля:', profileData);

      this.updateProfileInfo(profileData);

      console.log('✅ ProfileInfo обновлен:', this.profileInfo);

      this.quickInfo = QUICK_INFO_STRUCTURE.map(item => this.processQuickInfoItem(item, stateData));

      await this.loadAvailableStatuses();
    },

    async loadUsers() {
      try {
        const users = await UsersService.fetchUsers();
        this.users = users.filter(u => u.employee_display);
      } catch (error) {
        console.error('❌ Ошибка при загрузке пользователей:', error);
      }
    },

    async updateResponsible(user: User, propertyUid?: string) {
      try {
        const targetPropertyUid = CommonUtils.getPropertyUid(null);

        if (!targetPropertyUid || !user.uid) {
          console.error('Отсутствует propertyUid или uid пользователя');
          return;
        }

        await UsersService.updateResponsible([
          {
            seized_property_uid: targetPropertyUid,
            user_uid: user.uid,
          },
        ]);

        this.currentResponsibleUid = user.uid;
        this.currentResponsibleBlocked = user.is_active === false;

        const responsibleInfo = this.quickInfo.find(item => item.label === 'Ответственный');
        if (responsibleInfo) {
          responsibleInfo.value = user.employee_display || '';
        }

        console.log('✅ Ответственный успешно обновлен:', {
          propertyUid: targetPropertyUid,
          newUid: user.uid,
          newDisplay: user.employee_display,
        });
      } catch (error) {
        console.error('❌ Ошибка при обновлении ответственного:', error);
        throw error;
      }
    },

    async loadAvailableStatuses() {
      try {
        const currentStatus = this.quickInfo.find(item => item.label === 'Статус')?.value;

        if (!currentStatus) {
          return;
        }

        let statusCode = '';

        if (currentStatus && statusNameToCode[currentStatus]) {
          statusCode = statusNameToCode[currentStatus];
        } else if (currentStatus && this.statusCodesMap[currentStatus]) {
          statusCode = this.statusCodesMap[currentStatus];
        } else if (this.profileInfo?.stateCode) {
          statusCode = String(this.profileInfo.stateCode);
        } else {
          statusCode = CommonUtils.getStatusCode();

          if (!statusCode) {
            statusCode =
              currentStatus && currentStatus.includes('Расторгнут')
                ? SeizedPropertyStatus.TerminatedNotSeized
                : SeizedPropertyStatus.Valuated;
          }
        }

        const group = statusCode.includes('Terminated') ? StatusGroup.Archive : StatusGroup.Active;

        const availableStatuses = await SeizedPropertyStatusService.getAvailableStatuses(
          { code: statusCode as SeizedPropertyStatus, name: currentStatus || '' },
          group
        );

        this.availableStatusesWithAction = availableStatuses;

        this.statusCodesMap = {};
        availableStatuses.forEach(status => {
          this.statusCodesMap[status.name] = status.code;
        });

        if (currentStatus && !this.statusCodesMap[currentStatus]) {
          this.statusCodesMap[currentStatus] = statusCode;
        }

        if (currentStatus && !availableStatuses.map(s => s.name).includes(currentStatus)) {
          this.availableStatuses = [currentStatus, ...availableStatuses.map(s => s.name)];
        } else {
          this.availableStatuses = availableStatuses.map(s => s.name);
        }
      } catch (error) {
        console.error('Ошибка загрузки статусов:', error);
        this.availableStatuses = [];
        this.statusCodesMap = {};
        this.availableStatusesWithAction = [];
      }
    },

    async updateStatusCode(newValue: string, propertyUid?: string) {
      try {
        const code = this.statusCodesMap[newValue];
        const targetPropertyUid = CommonUtils.getPropertyUid(null);

        if (!code || !targetPropertyUid) {
          console.error('Отсутствует код статуса или propertyUid');
          return;
        }

        await SeizedPropertyStatusService.updateStatus(
          targetPropertyUid,
          code as SeizedPropertyStatus
        );

        const statusInfo = this.quickInfo.find(item => item.label === 'Статус');
        if (statusInfo) {
          statusInfo.value = newValue;
        }
        this.updateCharacteristicsStatus(newValue);

        await this.loadAvailableStatuses();
      } catch (error) {
        console.error('Ошибка при обновлении статуса:', error);
        throw error;
      }
    },

    updateCharacteristicsStatus(newStatus: string) {
      if (!this.characteristics || this.characteristics.length === 0) return;

      for (const group of this.characteristics) {
        for (const section of group.items) {
          if (section.title === 'Состояние и статус') {
            const statusItem = section.items.find(item => item.title === 'Статус');
            if (statusItem) {
              statusItem.value = newStatus;
            }
            break;
          }
        }
      }
    },

    setCharacteristics(data: CharacteristicGroup[], rowData: any) {
      if (!data) return;

      this.characteristics = data;
      this.originalData = JSON.parse(JSON.stringify(data));
      this.isLoading = false;
    },

    startEditing() {
      this.originalData = JSON.parse(JSON.stringify(this.characteristics));
      this.isEditing = true;
    },

    cancelEditing() {
      if (this.originalData) {
        this.characteristics = JSON.parse(JSON.stringify(this.originalData));
      }
      this.isEditing = false;
      this.originalData = null;
    },

    validateField(item: CharacteristicItem) {
      if (!item.value.trim() && this.originalData) {
        const originalItem = this.findOriginalItem(item);
        if (originalItem) {
          item.value = originalItem.value;
        }
      }
    },

    findOriginalItem(item: CharacteristicItem) {
      if (!this.originalData) return null;

      for (const group of this.originalData) {
        for (const section of group.items) {
          const found = section.items.find(i => i.value === item.value);
          if (found) return found;
        }
      }

      return null;
    },
  },
});
