import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { config } from './config.js';

export class LiquidApiClient {
  private http: AxiosInstance;

  constructor(baseUrl = config.baseUrl) {
    this.http = axios.create({
      baseURL: baseUrl,
      timeout: config.requestTimeoutMs,
      validateStatus: () => true,
    });
  }

  async getBlockHeight(height: number): Promise<AxiosResponse<string>> {
    return this.http.get(`/block-height/${height}`);
  }

  async getBlock(hash: string): Promise<AxiosResponse> {
    return this.http.get(`/block/${hash}`);
  }

  async getBlockTxids(hash: string): Promise<AxiosResponse<string[]>> {
    return this.http.get(`/block/${hash}/txids`);
  }

  async getTransaction(txid: string): Promise<AxiosResponse> {
    return this.http.get(`/tx/${txid}`);
  }

  async getTransactionStatus(txid: string): Promise<AxiosResponse> {
    return this.http.get(`/tx/${txid}/status`);
  }

  async getTipHeight(): Promise<AxiosResponse> {
    return this.http.get('/blocks/tip/height');
  }
}
