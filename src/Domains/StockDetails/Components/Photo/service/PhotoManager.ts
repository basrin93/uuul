import { computed, ComputedRef, Ref, ref } from 'vue';
import PhotosService from '@/Domains/StockDetails/API/Photos/PhotosService';
import { usePropertyDetailStore } from '@/Domains/StockDetails/Stores/PropertyDetailStore';
import { useImageUrl } from '@/composables/useImageUrl';

const propertyDetailStore = usePropertyDetailStore();

export interface PhotoSlotDefinition {
  order: number;
  description: string;
  is_required: boolean;
  url?: string | null;
}

export interface PhotoData {
  slot_number: number;
  name: string | null;
  url: string | null;
  is_main: boolean | null;
}

export interface OperationResult {
  success: boolean;
  message?: string;
  error?: string;
}

export class PhotoManager {
  private propertyUid: string;
  private imageUrlHelper: ReturnType<typeof useImageUrl>;

  public isLoading: Ref<boolean>;
  public isSaving: Ref<boolean>;
  public photoSlotDefinitions: Ref<PhotoSlotDefinition[]>;

  public uploadingSlots: Ref<Set<number>>;

  public photosMap: Ref<Map<number, Ref<PhotoData>>>;

  public requiredPhotoSlots: ComputedRef<PhotoSlotDefinition[]>;
  public additionalPhotoSlots: ComputedRef<PhotoSlotDefinition[]>;

  constructor(propertyUid: string) {
    this.propertyUid = propertyUid;
    this.imageUrlHelper = useImageUrl();

    this.isLoading = ref(false);
    this.isSaving = ref(false);
    this.uploadingSlots = ref(new Set<number>());
    this.photoSlotDefinitions = ref<PhotoSlotDefinition[]>([]);
    this.photosMap = ref(new Map<number, Ref<PhotoData>>());

    this.requiredPhotoSlots = computed(() =>
      this.photoSlotDefinitions.value.filter(slot => slot.is_required)
    );

    this.additionalPhotoSlots = computed(() =>
      this.photoSlotDefinitions.value.filter(slot => !slot.is_required)
    );
  }

  /**
   * Проверяет, загружается ли файл для конкретного слота
   */
  public isSlotUploading(slotNumber: number): boolean {
    return this.uploadingSlots.value.has(slotNumber);
  }

  /**
   * Получает реактивную ссылку на фото для слота
   */
  public getPhotoRef(slotNumber: number): Ref<PhotoData> {
    if (!this.photosMap.value.has(slotNumber)) {
      this.photosMap.value.set(
        slotNumber,
        ref({
          slot_number: slotNumber,
          name: null,
          url: null,
          is_main: null,
        })
      );
    }
    return this.photosMap.value.get(slotNumber)!;
  }

  /**
   * Обрабатывает URL изображения для корректного отображения
   */
  public getProperImageUrl(url: string | null): string | null {
    return this.imageUrlHelper.processImageUrl(url);
  }

  /**
   * Возвращает фото для конкретного слота (для обратной совместимости)
   */
  public getPhotoForSlot(slotNumber: number): PhotoData | null {
    const photoRef = this.photosMap.value.get(slotNumber);
    if (photoRef?.value?.url) {
      return photoRef.value;
    }

    const slotWithPlaceholder = this.photoSlotDefinitions.value.find(
      slot => slot.order === slotNumber && slot.url
    );

    if (slotWithPlaceholder?.url) {
      return {
        slot_number: slotNumber,
        name: slotWithPlaceholder.description,
        url: slotWithPlaceholder.url,
        is_main: false,
      };
    }

    return photoRef?.value || null;
  }

  /**
   * Инициализирует слоты для фотографий
   */
  public initializePhotoSlots(): void {
    this.photoSlotDefinitions.value.forEach(slot => {
      if (!this.photosMap.value.has(slot.order)) {
        this.photosMap.value.set(
          slot.order,
          ref({
            slot_number: slot.order,
            name: null,
            url: null,
            is_main: null,
          })
        );
      }
    });
  }

  /**
   * Инициализирует данные с использованием переданных деталей объекта
   */
  public async initializeWithDetails(propertyDetails: any): Promise<OperationResult> {
    try {
      this.isLoading.value = true;

      if (!propertyDetails) {
        throw new Error('Не переданы данные о транспортном средстве');
      }

      const vehicleType = propertyDetails?.equipment?.type_ts?.uid || null;
      const vehicleSubtype1 = propertyDetails?.equipment?.subtype1?.uid || null;
      const vehicleSubtype2 = propertyDetails?.equipment?.subtype2?.uid || null;

      let slots: PhotoSlotDefinition[] = [];
      if (vehicleType) {
        slots = await PhotosService.fetchPhotoSlots(vehicleType, vehicleSubtype1, vehicleSubtype2);
      }

      this.photoSlotDefinitions.value = slots;

      // Очищаем Map
      this.photosMap.value.clear();

      // Заполняем Map существующими фотографиями
      if (propertyDetails?.photos?.length > 0) {
        propertyDetails.photos.forEach(photo => {
          this.photosMap.value.set(
            photo.slot_number,
            ref({
              slot_number: photo.slot_number,
              name: photo.name,
              url: photo.url,
              is_main: photo.is_main,
            })
          );
        });
      }

      this.initializePhotoSlots();
      return { success: true };
    } catch (error) {
      console.error('Ошибка при инициализации фотографий:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Неизвестная ошибка',
      };
    } finally {
      this.isLoading.value = false;
    }
  }

  /**
   * Загружает данные о фотографиях и слотах
   */
  public async loadData(): Promise<OperationResult> {
    try {
      this.isLoading.value = true;

      if (!this.propertyUid) {
        throw new Error('Не указан идентификатор транспортного средства');
      }

      const propertyDetailResponse = await propertyDetailStore.fetchPropertyDetail(
        this.propertyUid
      );

      if (!propertyDetailResponse) {
        throw new Error('Ошибка при загрузке данных ТС');
      }

      return this.initializeWithDetails(propertyDetailResponse);
    } catch (error) {
      console.error('Ошибка при загрузке данных:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Неизвестная ошибка',
      };
    } finally {
      this.isLoading.value = false;
    }
  }

  /**
   * ИСПРАВЛЕНО: Загружает новую фотографию БЕЗ глобального лоадера
   */
  public async uploadPhoto(file: File, slotNumber: number): Promise<OperationResult> {
    if (!file || !file.type.startsWith('image/')) {
      return { success: false, message: 'Пожалуйста, выберите изображение' };
    }

    try {
      // КЛЮЧЕВОЕ ИСПРАВЛЕНИЕ: используем локальный лоадинг вместо глобального
      this.uploadingSlots.value.add(slotNumber);

      const response = await PhotosService.uploadImage(file);

      if (!response) throw new Error('Ошибка при загрузке');

      const photoUrl = response.photos?.[0]?.url || response.url;
      const photoName = response.photos?.[0]?.alt || response.alt || file.name;

      if (!photoUrl) throw new Error('Отсутствует URL изображения');

      // Получаем реактивную ссылку на конкретный слот
      const photoRef = this.getPhotoRef(slotNumber);

      // Проверяем, нужно ли сделать это фото главным
      const hasMainPhoto = Array.from(this.photosMap.value.values()).some(
        ref => ref.value.is_main === true && ref.value.url !== null
      );

      // Обновляем только конкретный ref
      photoRef.value.name = photoName;
      photoRef.value.url = photoUrl;
      photoRef.value.is_main = !hasMainPhoto || photoRef.value.is_main;

      return { success: true, message: 'Фото успешно загружено' };
    } catch (error) {
      console.error('Ошибка загрузки:', error);
      return {
        success: false,
        message: 'Ошибка при загрузке изображения',
      };
    } finally {
      // Убираем локальный лоадинг
      this.uploadingSlots.value.delete(slotNumber);
    }
  }

  /**
   * Удаляет фотографию из слота - ИЗОЛИРОВАННОЕ ОБНОВЛЕНИЕ
   */
  public deletePhoto(slotNumber: number): OperationResult {
    const photoRef = this.photosMap.value.get(slotNumber);

    if (photoRef?.value.url) {
      const wasMain = photoRef.value.is_main;

      // Обновляем только конкретный ref
      photoRef.value.name = null;
      photoRef.value.url = null;
      photoRef.value.is_main = null;

      // Если удалили главное, назначаем новое
      if (wasMain) {
        const nextMainPhotoRef = Array.from(this.photosMap.value.values()).find(
          ref => ref.value.url !== null
        );
        if (nextMainPhotoRef) {
          nextMainPhotoRef.value.is_main = true;
        }
      }

      return { success: true, message: 'Фото удалено' };
    }

    return { success: false, message: 'Фото не найдено' };
  }

  /**
   * Устанавливает фото как главное - ИЗОЛИРОВАННОЕ ОБНОВЛЕНИЕ
   */
  public setMainPhoto(slotNumber: number): OperationResult {
    const targetPhotoRef = this.photosMap.value.get(slotNumber);

    if (!targetPhotoRef?.value.url) {
      return { success: false, message: 'Фото не найдено' };
    }

    // Обновляем все ref'ы
    this.photosMap.value.forEach((photoRef, slot) => {
      if (photoRef.value.url !== null) {
        photoRef.value.is_main = slot === slotNumber;
      }
    });

    return { success: true, message: 'Установлено главное фото' };
  }

  /**
   * Сохраняет изменения фотографий на сервере
   */
  public async savePhotos(): Promise<OperationResult> {
    try {
      this.isSaving.value = true;

      if (!this.propertyUid) {
        return { success: false, message: 'Ошибка: не указан идентификатор' };
      }

      // Собираем ВСЕ слоты (и с фото, и без фото)
      const allPhotos = this.photoSlotDefinitions.value.map(slot => {
        const photoRef = this.photosMap.value.get(slot.order);
        return (
          photoRef?.value || {
            slot_number: slot.order,
            name: null,
            url: null,
            is_main: null,
          }
        );
      });

      // Проверяем и корректируем главное фото среди существующих
      const existingPhotos = allPhotos.filter(p => p.url !== null);
      const mainPhotos = existingPhotos.filter(p => p.is_main === true);

      if (mainPhotos.length > 1) {
        allPhotos.forEach(photo => {
          if (photo.url !== null) {
            photo.is_main = photo === existingPhotos[0];
          }
        });
      } else if (mainPhotos.length === 0 && existingPhotos.length > 0) {
        existingPhotos[0].is_main = true;
      }

      await PhotosService.updatePhotos(this.propertyUid, allPhotos);

      return { success: true, message: 'Изменения сохранены' };
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      return {
        success: false,
        message: 'Ошибка при сохранении',
      };
    } finally {
      this.isSaving.value = false;
    }
  }
}
