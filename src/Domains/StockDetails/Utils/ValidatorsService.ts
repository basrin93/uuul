class ValidatorsService {
  getIsUrlValid(value: string) {
    const URL_REGEX = /^https?:\/\/.+/i;

    return !value || URL_REGEX.test(value);
  }

  getIsUrlValidAndRetutnError(value: string) {
    const URL_REGEX = /^https?:\/\/.+/i;

    return this.getIsUrlValid(value) || 'Ссылка должна начинаться с https:// или http://';
  }
}

export default new ValidatorsService();
