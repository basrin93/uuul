import { ref } from 'vue';

type NotificationType = 'success' | 'error' | 'warning' | 'info';

export function useNotifications() {
  const showNotification = ref(false);
  const notificationMessage = ref('');
  const notificationColor = ref<NotificationType>('success');

  const showSuccessNotification = (message: string) => {
    notificationMessage.value = message;
    notificationColor.value = 'success';
    showNotification.value = true;
  };

  const showErrorNotification = (message: string) => {
    notificationMessage.value = message;
    notificationColor.value = 'error';
    showNotification.value = true;
  };

  const showWarningNotification = (message: string) => {
    notificationMessage.value = message;
    notificationColor.value = 'warning';
    showNotification.value = true;
  };

  const showInfoNotification = (message: string) => {
    notificationMessage.value = message;
    notificationColor.value = 'info';
    showNotification.value = true;
  };

  const hideNotification = () => {
    showNotification.value = false;
  };

  return {
    showNotification,
    notificationMessage,
    notificationColor,
    showSuccessNotification,
    showErrorNotification,
    showWarningNotification,
    showInfoNotification,
    hideNotification,
  };
}
