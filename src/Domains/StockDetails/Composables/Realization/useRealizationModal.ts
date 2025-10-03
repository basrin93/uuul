import { reactive, readonly } from 'vue';

interface ModalState {
  isCreateDialogOpen: boolean;
  isEditDialogOpen: boolean;
  createSaleType: any | null;
  editSaleData: any | null;
  createPromiseResolve: ((result: boolean) => void) | null;
  editPromiseResolve: ((result: boolean) => void) | null;
}

const modalState = reactive<ModalState>({
  isCreateDialogOpen: false,
  isEditDialogOpen: false,
  createSaleType: null,
  editSaleData: null,
  createPromiseResolve: null,
  editPromiseResolve: null,
});

export function useRealizationModal() {
  const openCreateSale = (type: any): Promise<boolean> => {
    return new Promise(resolve => {
      modalState.createSaleType = type;
      modalState.createPromiseResolve = resolve;
      modalState.isCreateDialogOpen = true;
    });
  };

  const openEditSale = (data?: any): Promise<boolean> => {
    return new Promise(resolve => {
      modalState.editSaleData = data;
      modalState.editPromiseResolve = resolve;
      modalState.isEditDialogOpen = true;
    });
  };

  const closeCreateDialog = (result: boolean = false) => {
    modalState.isCreateDialogOpen = false;
    if (modalState.createPromiseResolve) {
      modalState.createPromiseResolve(result);
      modalState.createPromiseResolve = null;
    }
    modalState.createSaleType = null;
  };

  const closeEditDialog = (result: boolean = false) => {
    modalState.isEditDialogOpen = false;
    if (modalState.editPromiseResolve) {
      modalState.editPromiseResolve(result);
      modalState.editPromiseResolve = null;
    }
    modalState.editSaleData = null;
  };

  return {
    openCreateSale,
    openEditSale,

    modalState: readonly(modalState),
    closeCreateDialog,
    closeEditDialog,
  };
}
