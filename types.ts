export interface QRCodeData {
  title: string;
  url: string;
}

export interface GenerationConfig {
  width: number;
  height: number;
  qrSize: number;
  fontSize: number;
  padding: number;
}
