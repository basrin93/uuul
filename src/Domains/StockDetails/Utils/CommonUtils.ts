import VueRouter from 'vue-router';

var router: VueRouter;

class CommonUtils {
  static setRouter(routerInstance: VueRouter) {
    router = routerInstance;
  }

  getPropertyUid(propsUid: string | null) {
    if (propsUid) return propsUid;
    try {
      return router.currentRoute.query.uid as string;
    } catch (error) {
      console.error('Ошибка при получении property-uid из URL:', error);
      return '';
    }
  }

  getStatusCode() {
    try {
      return router.currentRoute.query.statusCode as string;
    } catch (error) {
      console.error('Ошибка при получении statusCode из URL:', error);
      return '';
    }
  }
}

export default new CommonUtils();

function getCurrentInstance(): { proxy: any } {
  throw new Error('Function not implemented.');
}
