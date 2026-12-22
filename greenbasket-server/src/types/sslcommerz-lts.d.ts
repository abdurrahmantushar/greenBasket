declare module "sslcommerz-lts" {
  class SSLCommerzPayment {
    constructor(storeId: string, storePassword: string, isLive?: boolean);
  }

  export default SSLCommerzPayment;
}
