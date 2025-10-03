import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import EquipmentService from '@/Domains/StockDetails/API/Equipment/EquipmentService';
import type {
  Equipment,
  EquipmentBrand,
  EquipmentModel,
  EquipmentType,
  LoadingFlags,
} from '@/Domains/StockDetails/Types/equipments';

export const useEquipmentStore = defineStore('equipment', () => {
  const selectedType = ref<string | null>(null);
  const selectedKind = ref<string | null>(null);
  const selectedSubKind = ref<string | null>(null);
  const selectedBrand = ref<string | null>(null);
  const selectedModel = ref<string | null>(null);
  const selectedEquipment = ref<string | null>(null);

  const types = ref<EquipmentType[]>([]);
  const kinds = ref<EquipmentType[]>([]);
  const subKinds = ref<EquipmentType[]>([]);
  const brands = ref<EquipmentBrand[]>([]);
  const models = ref<EquipmentModel[]>([]);
  const equipments = ref<Equipment[]>([]);

  const loadingState = ref<Record<string, LoadingFlags>>({
    types: { isLoading: false, hasData: false },
    kinds: { isLoading: false, hasData: false },
    subKinds: { isLoading: false, hasData: false },
    brands: { isLoading: false, hasData: false },
    models: { isLoading: false, hasData: false },
    equipments: { isLoading: false, hasData: false },
  });

  const isSaving = ref(false);
  const kindClickable = ref(false);
  const subKindClickable = ref(false);

  const kindAvailable = computed(() => selectedType.value && kindClickable.value);
  const subKindAvailable = computed(() => selectedKind.value && subKindClickable.value);

  const brandAvailable = computed(() => {
    if (!selectedType.value) return false;

    const bothSelected = selectedKind.value && selectedSubKind.value;
    const kindNotClickable = !kindClickable.value;
    const subKindNotClickable = selectedKind.value && !subKindClickable.value;

    return bothSelected || kindNotClickable || subKindNotClickable;
  });

  const modelAvailable = computed(() => !!selectedBrand.value);
  const equipmentAvailable = computed(() => !!selectedModel.value);

  const isLoadingTypes = computed(() => loadingState.value.types.isLoading);
  const isLoadingKinds = computed(() => loadingState.value.kinds.isLoading);
  const isLoadingSubKinds = computed(() => loadingState.value.subKinds.isLoading);
  const isLoadingBrands = computed(() => loadingState.value.brands.isLoading);
  const isLoadingModels = computed(() => loadingState.value.models.isLoading);
  const isLoadingEquipments = computed(() => loadingState.value.equipments.isLoading);

  const isFormValid = computed(() => {
    return (
      selectedType.value && selectedBrand.value && selectedModel.value && selectedEquipment.value
    );
  });

  const typeItems = computed(() => types.value);
  const kindItems = computed(() => kinds.value);
  const subKindItems = computed(() => subKinds.value);
  const brandItems = computed(() => brands.value);
  const modelItems = computed(() => models.value);
  const equipmentItems = computed(() =>
    equipments.value.map(item => ({
      ...item,
      name: item.equipment_name || item.name,
    }))
  );

  async function loadTypes() {
    const key = 'types';

    if (loadingState.value[key].isLoading) {
      return;
    }

    try {
      loadingState.value[key].isLoading = true;
      const response = await EquipmentService.getTypes({
        parent: null,
        is_virtual: false,
      });

      const filteredTypes = response.filter(type => !type.is_virtual);
      types.value = filteredTypes;
      loadingState.value[key].hasData = true;
    } catch (error) {
      console.error('Ошибка загрузки типов ТС:', error);
      types.value = [];
      loadingState.value[key].hasData = false;
    } finally {
      loadingState.value[key].isLoading = false;
    }
  }

  async function loadKinds(parentUid: string) {
    const key = 'kinds';

    try {
      loadingState.value[key].isLoading = true;
      const response = await EquipmentService.getTypes({ parent: parentUid });
      kinds.value = response;
      loadingState.value[key].hasData = response.length > 0;
      kindClickable.value = response.length > 0;
    } catch (error) {
      console.error('Ошибка загрузки видов ТС:', error);
      kinds.value = [];
      loadingState.value[key].hasData = false;
      kindClickable.value = false;
    } finally {
      loadingState.value[key].isLoading = false;
    }
  }

  async function loadSubKinds(parentUid: string) {
    const key = 'subKinds';

    try {
      loadingState.value[key].isLoading = true;
      const response = await EquipmentService.getTypes({ parent: parentUid });
      subKinds.value = response;
      loadingState.value[key].hasData = response.length > 0;
      subKindClickable.value = response.length > 0;
    } catch (error) {
      console.error('Ошибка загрузки подвидов ТС:', error);
      subKinds.value = [];
      loadingState.value[key].hasData = false;
      subKindClickable.value = false;
    } finally {
      loadingState.value[key].isLoading = false;
    }
  }

  async function loadBrands() {
    if (!selectedType.value || !brandAvailable.value) {
      return;
    }

    const key = 'brands';

    try {
      loadingState.value[key].isLoading = true;
      const params = {
        type: selectedType.value,
        ...(selectedKind.value && { subtype1: selectedKind.value }),
        ...(selectedSubKind.value && { subtype2: selectedSubKind.value }),
      };

      const response = await EquipmentService.getBrands(params);
      brands.value = response;
      loadingState.value[key].hasData = response.length > 0;
    } catch (error) {
      console.error('Ошибка загрузки марок:', error);
      brands.value = [];
      loadingState.value[key].hasData = false;
    } finally {
      loadingState.value[key].isLoading = false;
    }
  }

  async function loadModels() {
    if (!selectedBrand.value || !selectedType.value) return;

    const key = 'models';

    try {
      loadingState.value[key].isLoading = true;
      const params = {
        brand: selectedBrand.value,
        type: selectedType.value,
        ...(selectedKind.value && { subtype1: selectedKind.value }),
        ...(selectedSubKind.value && { subtype2: selectedSubKind.value }),
      };

      const response = await EquipmentService.getModels(params);
      models.value = response;
      loadingState.value[key].hasData = response.length > 0;
    } catch (error) {
      console.error('Ошибка загрузки моделей:', error);
      models.value = [];
      loadingState.value[key].hasData = false;
    } finally {
      loadingState.value[key].isLoading = false;
    }
  }

  async function loadEquipments() {
    if (!selectedModel.value || !selectedBrand.value || !selectedType.value) return;

    const key = 'equipments';

    try {
      loadingState.value[key].isLoading = true;
      const params = {
        model: selectedModel.value,
        brand: selectedBrand.value,
        type: selectedType.value,
        ...(selectedKind.value && { subtype1: selectedKind.value }),
        ...(selectedSubKind.value && { subtype2: selectedSubKind.value }),
      };

      const response = await EquipmentService.getEquipment(params);
      equipments.value = response;
      loadingState.value[key].hasData = response.length > 0;
    } catch (error) {
      console.error('Ошибка загрузки комплектаций:', error);
      equipments.value = [];
      loadingState.value[key].hasData = false;
    } finally {
      loadingState.value[key].isLoading = false;
    }
  }

  async function handleTypeChange(typeUid: string | null) {
    selectedType.value = typeUid;
    clearDependentFields(['kind', 'subKind', 'brand', 'model', 'equipment']);

    if (typeUid) {
      await loadKinds(typeUid);
      if (!kindClickable.value) {
        await loadBrands();
      }
    } else {
      kindClickable.value = false;
    }
  }

  async function handleKindChange(kindUid: string | null) {
    selectedKind.value = kindUid;
    clearDependentFields(['subKind', 'brand', 'model', 'equipment']);

    if (kindUid) {
      await loadSubKinds(kindUid);
      if (!subKindClickable.value) {
        await loadBrands();
      }
    } else {
      subKindClickable.value = false;
    }
  }

  async function handleSubKindChange(subKindUid: string | null) {
    selectedSubKind.value = subKindUid;
    clearDependentFields(['brand', 'model', 'equipment']);

    if (subKindUid) {
      await loadBrands();
    }
  }

  async function handleBrandChange(brandUid: string | null) {
    selectedBrand.value = brandUid;
    clearDependentFields(['model', 'equipment']);

    if (brandUid) {
      await loadModels();
    }
  }

  async function handleModelChange(modelUid: string | null) {
    selectedModel.value = modelUid;
    clearDependentFields(['equipment']);

    if (modelUid) {
      await loadEquipments();
    }
  }

  function handleEquipmentChange(equipmentUid: string | null) {
    selectedEquipment.value = equipmentUid;
  }

  function clearDependentFields(fields: string[]) {
    const fieldMap = {
      kind: () => {
        selectedKind.value = null;
        kinds.value = [];
        kindClickable.value = false;
        loadingState.value.kinds = { isLoading: false, hasData: false };
      },
      subKind: () => {
        selectedSubKind.value = null;
        subKinds.value = [];
        subKindClickable.value = false;
        loadingState.value.subKinds = { isLoading: false, hasData: false };
      },
      brand: () => {
        selectedBrand.value = null;
        brands.value = [];
        loadingState.value.brands = { isLoading: false, hasData: false };
      },
      model: () => {
        selectedModel.value = null;
        models.value = [];
        loadingState.value.models = { isLoading: false, hasData: false };
      },
      equipment: () => {
        selectedEquipment.value = null;
        equipments.value = [];
        loadingState.value.equipments = { isLoading: false, hasData: false };
      },
    };

    fields.forEach(field => {
      if (fieldMap[field]) {
        fieldMap[field]();
      }
    });
  }

  async function saveEquipment(itemUid: string): Promise<boolean> {
    if (!selectedEquipment.value) return false;

    try {
      isSaving.value = true;
      await EquipmentService.updateEquipment(itemUid, selectedEquipment.value);
      return true;
    } catch (error) {
      console.error('Ошибка сохранения комплектации:', error);
      return false;
    } finally {
      isSaving.value = false;
    }
  }

  function resetStore() {
    selectedType.value = null;
    selectedKind.value = null;
    selectedSubKind.value = null;
    selectedBrand.value = null;
    selectedModel.value = null;
    selectedEquipment.value = null;

    types.value = [];
    kinds.value = [];
    subKinds.value = [];
    brands.value = [];
    models.value = [];
    equipments.value = [];

    kindClickable.value = false;
    subKindClickable.value = false;

    Object.keys(loadingState.value).forEach(key => {
      loadingState.value[key] = { isLoading: false, hasData: false };
    });
  }

  return {
    selectedType,
    selectedKind,
    selectedSubKind,
    selectedBrand,
    selectedModel,
    selectedEquipment,
    isSaving,

    typeItems,
    kindItems,
    subKindItems,
    brandItems,
    modelItems,
    equipmentItems,
    kindAvailable,
    subKindAvailable,
    brandAvailable,
    modelAvailable,
    equipmentAvailable,
    isLoadingTypes,
    isLoadingKinds,
    isLoadingSubKinds,
    isLoadingBrands,
    isLoadingModels,
    isLoadingEquipments,
    isFormValid,

    loadTypes,
    handleTypeChange,
    handleKindChange,
    handleSubKindChange,
    handleBrandChange,
    handleModelChange,
    handleEquipmentChange,
    saveEquipment,
    resetStore,
  };
});
