export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface AnalysisRecord {
  _id: string;
  imageName: string;
  imageUrl: string;
  imageMimeType: string;
  imageSize: number;
  detected: boolean;
  confidence: number;
  stoneSize: string;
  stoneLocation: string;
  stoneType: string;
  recommendation: string;
  createdAt: string;
}
