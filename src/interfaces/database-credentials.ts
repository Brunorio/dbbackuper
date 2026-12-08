export type DatabaseType = 'mysql' | 'mariadb' | 'postgresql' | 'postgres';

export default interface DatabaseConnection {
  name: string;
  user: string;
  password: string;
  host: string;
  port: number;
  database: string;
  type: DatabaseType;
}

export type StorageType = 'local' | 'gcloud';

export interface StorageProvider {
  name: StorageType;
  metadata?: Object;
};

export interface DbTask {
  storageProviders: StorageProvider[];
  name: string;
  user: string;
  password: string;
  host: string;
  port: number;
  database?: string;
  type?: DatabaseType;
}