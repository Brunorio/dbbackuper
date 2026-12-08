import BackupGenerator from '.';
import DatabaseConnection from '../interfaces/database-credentials';
import MydumperProviderBackupGenerator from './providers/Mydumper';
import PgDumpProviderBackupGenerator from './providers/PgDump';

export default class BackupGeneratorFactory {
  static create(connection: DatabaseConnection): BackupGenerator {
    switch (connection.type) {
      case 'mysql':
      case 'mariadb':
        return new MydumperProviderBackupGenerator(connection);
      case 'postgresql':
      case 'postgres':
        return new PgDumpProviderBackupGenerator(connection);
      default:
        throw new Error(
          `Unsupported database type "${connection.type}". Supported types are: mysql, mariadb, postgresql.`
        );
    }
  }
}
