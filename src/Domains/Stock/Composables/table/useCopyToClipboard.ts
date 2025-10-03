import { ref } from 'vue';

export function useCopyToClipboard() {
  const showSnackbar = ref(false);
  const snackbarText = ref('');

  async function copyToClipboard(text: string, fieldName: string) {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      snackbarText.value = `${fieldName} скопирован`;
      showSnackbar.value = true;
    } catch (err) {
      console.error('Ошибка при копировании:', err);
      snackbarText.value = 'Ошибка при копировании';
      showSnackbar.value = true;
    }
  }

  return {
    showSnackbar,
    snackbarText,
    copyToClipboard,
  };
}
