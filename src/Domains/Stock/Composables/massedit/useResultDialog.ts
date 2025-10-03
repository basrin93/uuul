import { ref, nextTick } from 'vue';

interface ResultReport {
  uid: string;
  vin: string;
  message: string;
  rows: Array<{
    code: string;
    message: string;
  }>;
}

interface EditResult {
  all: number;
  successed: number;
  failed: number;
  report: ResultReport[];
}

export function useResultDialog() {
  const showResultDialog = ref(false);
  const editResult = ref<EditResult>({
    all: 0,
    successed: 0,
    failed: 0,
    report: [],
  });

  const showSuccessResult = (result: EditResult) => {
    editResult.value = result;
    showResultDialog.value = true;
  };

  const showErrorResult = (itemsCount: number, error: unknown, operation = 'операции') => {
    const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка';

    editResult.value = {
      all: itemsCount,
      successed: 0,
      failed: itemsCount,
      report: [
        {
          uid: '',
          vin: '',
          message: `Произошла ошибка при ${operation}`,
          rows: [
            {
              code: 'ERROR',
              message: errorMessage,
            },
          ],
        },
      ],
    };
    showResultDialog.value = true;
  };

  const closeResultDialog = async (onSuccess?: () => void) => {
    showResultDialog.value = false;
    await nextTick();

    if (editResult.value.successed > 0 && onSuccess) {
      onSuccess();
    }
  };

  const resetResult = () => {
    editResult.value = {
      all: 0,
      successed: 0,
      failed: 0,
      report: [],
    };
  };

  return {
    showResultDialog,
    editResult,
    showSuccessResult,
    showErrorResult,
    closeResultDialog,
    resetResult,
  };
}
